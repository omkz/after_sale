# frozen_string_literal: true

class UpsellMatcherService
  def initialize(shop, product_ids)
    @shop = shop
    @product_ids = product_ids.map(&:to_s)
  end

  def find_applicable_offers
    return [] if @product_ids.empty?

    # Get all active offers for the shop
    active_offers = @shop.upsell_offers.active.ordered

    # Filter offers that match the product IDs
    matching_offers = active_offers.select do |offer|
      offer.matches_products?(@product_ids)
    end

    # Return top 3 offers by display order
    matching_offers.take(3)
  end
end
