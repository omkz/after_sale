# frozen_string_literal: true

class AppSettingsController < AuthenticatedController
  def show
    setting = AppSetting.for_shop(current_shop)
    render json: setting
  end

  def update
    setting = AppSetting.for_shop(current_shop)

    if setting.update(app_setting_params)
      render json: setting
    else
      render json: { errors: setting.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def current_shop
    @current_shop ||= Shop.find_by(id: current_shopify_session.shop_id)
  end

  def app_setting_params
    params.require(:app_setting).permit(
      :thank_you_page_enabled,
      :order_status_page_enabled,
      :branding_color,
      :custom_css
    )
  end
end
