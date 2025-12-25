# frozen_string_literal: true

Rails.application.routes.draw do
  root to: "home#index"

  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  scope path: :api, format: :json do
    # POST /api/products and GET /api/products/count
    resources :products, only: :create do
      collection do
        get :count
      end
    end

    # Upsell Offers Management
    resources :upsell_offers do
      member do
        patch :toggle_active
      end
    end

    # Analytics
    get 'analytics/dashboard', to: 'analytics#dashboard'
    get 'analytics/offer/:id', to: 'analytics#offer_performance'
    get 'analytics/timeline', to: 'analytics#timeline'

    # App Settings
    resource :app_settings, only: [:show, :update]

    # Public Checkout API (for extension)
    namespace :checkout do
      post 'get_offers'
      post 'track_view'
      post 'process_upsell'
    end

    namespace :webhooks do
      post "/app_uninstalled", to: "app_uninstalled#receive"
      post "/app_scopes_update", to: "app_scopes_update#receive"
      post "/customers_data_request", to: "customers_data_request#receive"
      post "/customers_redact", to: "customers_redact#receive"
      post "/shop_redact", to: "shop_redact#receive"
    end
  end

  mount ShopifyApp::Engine, at: "/api"
  get "/api", to: redirect(path: "/") # Needed because our engine root is /api but that breaks frontend routing

  # If you are adding routes outside of the /api path, remember to also add a proxy rule for
  # them in web/frontend/vite.config.js

  # Any other routes will just render the react app
  match "*path" => "home#index", via: [:get, :post]
end

