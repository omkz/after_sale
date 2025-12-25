# frozen_string_literal: true

class UpsellConversion < ActiveRecord::Base
  belongs_to :shop
  belongs_to :upsell_offer

  validates :shop_id, presence: true
  validates :original_order_id, presence: true

  # Scopes
  scope :converted, -> { where(converted: true) }
  scope :not_converted, -> { where(converted: false) }
  scope :by_date_range, ->(start_date, end_date) { where(shown_at: start_date..end_date) }
  scope :recent, -> { order(shown_at: :desc) }

  # Class methods for analytics
  class << self
    def conversion_rate
      total = count
      return 0 if total.zero?

      converted_count = converted.count
      (converted_count.to_f / total * 100).round(2)
    end

    def total_revenue
      converted.sum(:revenue)
    end

    def revenue_by_date(start_date, end_date)
      by_date_range(start_date, end_date)
        .converted
        .group_by_day(:shown_at)
        .sum(:revenue)
    end

    def conversions_by_offer
      converted
        .group(:upsell_offer_id)
        .select('upsell_offer_id, COUNT(*) as conversion_count, SUM(revenue) as total_revenue')
    end
  end

  # Instance methods
  def mark_as_converted!(order_id, revenue_amount)
    update!(
      converted: true,
      upsell_order_id: order_id,
      revenue: revenue_amount
    )
  end

  private

  def group_by_day(column)
    # SQLite-compatible date grouping
    group("DATE(#{column})")
  end
end
