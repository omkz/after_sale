# frozen_string_literal: true

class UpsellOffersController < AuthenticatedController
  before_action :set_upsell_offer, only: [:show, :update, :destroy, :toggle_active]

  def index
    offers = current_shop.upsell_offers.ordered
    render json: offers
  end

  def show
    render json: @upsell_offer
  end

  def create
    offer = current_shop.upsell_offers.build(upsell_offer_params)

    if offer.save
      render json: offer, status: :created
    else
      render json: { errors: offer.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    if @upsell_offer.update(upsell_offer_params)
      render json: @upsell_offer
    else
      render json: { errors: @upsell_offer.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    @upsell_offer.destroy
    head :no_content
  end

  def toggle_active
    @upsell_offer.update(active: !@upsell_offer.active)
    render json: @upsell_offer
  end

  private

  def set_upsell_offer
    @upsell_offer = current_shop.upsell_offers.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Offer not found' }, status: :not_found
  end

  def upsell_offer_params
    params.require(:upsell_offer).permit(
      :name,
      :discount_type,
      :discount_value,
      :headline,
      :description,
      :active,
      :display_order,
      trigger_product_ids: [],
      upsell_product_ids: []
    )
  end

  def current_shop
    @current_shop ||= Shop.find_by(id: current_shopify_session.shop_id)
  end
end
