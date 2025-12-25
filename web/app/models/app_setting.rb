# frozen_string_literal: true

class AppSetting < ActiveRecord::Base
  belongs_to :shop

  validates :shop_id, presence: true, uniqueness: true

  # Get or create settings for a shop
  def self.for_shop(shop)
    find_or_create_by(shop: shop)
  end

  # Check if thank you page customization is enabled
  def thank_you_enabled?
    thank_you_page_enabled
  end

  # Check if order status page customization is enabled
  def order_status_enabled?
    order_status_page_enabled
  end

  # Get branding color with fallback
  def brand_color
    branding_color.presence || '#5C6AC4'
  end
end
