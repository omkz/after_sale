# frozen_string_literal: true

class UpsellOffer < ActiveRecord::Base
  belongs_to :shop
  has_many :upsell_conversions, dependent: :destroy

  validates :name, presence: true
  validates :shop_id, presence: true

  # Scopes
  scope :active, -> { where(active: true) }
  scope :ordered, -> { order(display_order: :asc, created_at: :desc) }

  # Serialize JSON fields
  serialize :trigger_product_ids, coder: JSON
  serialize :upsell_product_ids, coder: JSON

  # Discount types
  DISCOUNT_TYPES = %w[none percentage fixed_amount].freeze

  validates :discount_type, inclusion: { in: DISCOUNT_TYPES }

  # Get trigger products from Shopify
  def trigger_products(session)
    return [] if trigger_product_ids.blank?

    fetch_products(session, trigger_product_ids)
  end

  # Get upsell products from Shopify
  def upsell_products(session)
    return [] if upsell_product_ids.blank?

    fetch_products(session, upsell_product_ids)
  end

  # Check if this offer should be shown for given product IDs
  def matches_products?(product_ids)
    return false if trigger_product_ids.blank?
    return false unless active?

    # Check if any trigger product is in the order
    (trigger_product_ids & product_ids.map(&:to_s)).any?
  end

  # Calculate discounted price
  def calculate_discount(original_price)
    case discount_type
    when 'percentage'
      original_price * (1 - discount_value / 100.0)
    when 'fixed_amount'
      [original_price - discount_value, 0].max
    else
      original_price
    end
  end

  # Analytics methods
  def total_views
    upsell_conversions.count
  end

  def total_conversions
    upsell_conversions.where(converted: true).count
  end

  def conversion_rate
    return 0 if total_views.zero?

    (total_conversions.to_f / total_views * 100).round(2)
  end

  def total_revenue
    upsell_conversions.where(converted: true).sum(:revenue)
  end

  private

  def fetch_products(session, product_ids)
    return [] if product_ids.blank?

    client = ShopifyAPI::Clients::Graphql::Admin.new(session: session)
    
    query = <<~QUERY
      query getProducts($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on Product {
            id
            title
            featuredImage {
              url
              altText
            }
            priceRangeV2 {
              minVariantPrice {
                amount
                currencyCode
              }
            }
          }
        }
      }
    QUERY

    gid_ids = product_ids.map { |id| "gid://shopify/Product/#{id}" }
    
    response = client.query(query: query, variables: { ids: gid_ids })
    response.body.dig("data", "nodes") || []
  rescue StandardError => e
    Rails.logger.error("Error fetching products: #{e.message}")
    []
  end
end
