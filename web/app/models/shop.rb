# frozen_string_literal: true

class Shop < ActiveRecord::Base
  include ShopifyApp::ShopSessionStorage

  has_many :upsell_offers, dependent: :destroy
  has_many :upsell_conversions, dependent: :destroy
  has_one :app_setting, dependent: :destroy

  def api_version
    ShopifyApp.configuration.api_version
  end
end

