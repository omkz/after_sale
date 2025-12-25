# frozen_string_literal: true

class CheckoutController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :verify_shopify_request

  def get_offers
    shop = Shop.find_by(shopify_domain: params[:shop])
    return render json: { offers: [] }, status: :ok unless shop

    order_data = params[:order]
    product_ids = extract_product_ids(order_data)

    matcher = UpsellMatcherService.new(shop, product_ids)
    offers = matcher.find_applicable_offers

    render json: {
      offers: offers.map { |offer| format_offer(offer, shop) }
    }
  end

  def track_view
    shop = Shop.find_by(shopify_domain: params[:shop])
    return head :ok unless shop

    conversion = shop.upsell_conversions.create!(
      upsell_offer_id: params[:offer_id],
      original_order_id: params[:order_id],
      customer_id: params[:customer_id],
      shown_at: Time.current,
      converted: false
    )

    render json: { conversion_id: conversion.id }, status: :created
  end

  def process_upsell
    shop = Shop.find_by(shopify_domain: params[:shop])
    return render json: { error: 'Shop not found' }, status: :not_found unless shop

    conversion = shop.upsell_conversions.find_by(id: params[:conversion_id])
    return render json: { error: 'Conversion not found' }, status: :not_found unless conversion

    offer = conversion.upsell_offer
    session = ShopifyAPI::Auth::Session.new(
      shop: shop.shopify_domain,
      access_token: shop.shopify_token
    )

    # Create draft order for upsell
    order_service = ShopifyOrderService.new(session)
    draft_order = order_service.create_upsell_order(
      customer_id: params[:customer_id],
      product_ids: offer.upsell_product_ids,
      discount: {
        type: offer.discount_type,
        value: offer.discount_value
      }
    )

    if draft_order
      # Mark conversion as successful
      conversion.mark_as_converted!(
        draft_order['id'],
        draft_order['total_price'].to_f
      )

      render json: {
        success: true,
        invoice_url: draft_order['invoice_url']
      }
    else
      render json: { error: 'Failed to create order' }, status: :unprocessable_entity
    end
  rescue StandardError => e
    Rails.logger.error("Upsell processing error: #{e.message}")
    render json: { error: 'Processing failed' }, status: :internal_server_error
  end

  private

  def verify_shopify_request
    # In production, verify HMAC or use session tokens
    # For MVP, we'll do basic shop verification
    unless params[:shop].present?
      render json: { error: 'Unauthorized' }, status: :unauthorized
    end
  end

  def extract_product_ids(order_data)
    return [] unless order_data && order_data['line_items']

    order_data['line_items'].map do |item|
      item['product_id']
    end.compact
  end

  def format_offer(offer, shop)
    session = ShopifyAPI::Auth::Session.new(
      shop: shop.shopify_domain,
      access_token: shop.shopify_token
    )

    {
      id: offer.id,
      headline: offer.headline,
      description: offer.description,
      discount_type: offer.discount_type,
      discount_value: offer.discount_value,
      products: offer.upsell_products(session).map do |product|
        {
          id: product['id'],
          title: product['title'],
          image_url: product.dig('featuredImage', 'url'),
          price: product.dig('priceRangeV2', 'minVariantPrice', 'amount')
        }
      end
    }
  end
end
