# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[7.1].define(version: 2025_12_25_010904) do
  create_table "app_settings", force: :cascade do |t|
    t.integer "shop_id", null: false
    t.boolean "thank_you_page_enabled", default: true
    t.boolean "order_status_page_enabled", default: true
    t.string "branding_color", default: "#5C6AC4"
    t.text "custom_css"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["shop_id"], name: "index_app_settings_on_shop_id", unique: true
  end

  create_table "shops", force: :cascade do |t|
    t.string "shopify_domain", null: false
    t.string "shopify_token", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "access_scopes"
    t.datetime "expires_at"
    t.string "refresh_token"
    t.datetime "refresh_token_expires_at"
    t.index ["shopify_domain"], name: "index_shops_on_shopify_domain", unique: true
  end

  create_table "upsell_conversions", force: :cascade do |t|
    t.integer "shop_id", null: false
    t.integer "upsell_offer_id"
    t.string "original_order_id", null: false
    t.string "customer_id"
    t.datetime "shown_at"
    t.boolean "converted", default: false
    t.string "upsell_order_id"
    t.decimal "revenue", precision: 10, scale: 2, default: "0.0"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["original_order_id"], name: "index_upsell_conversions_on_original_order_id"
    t.index ["shop_id", "converted"], name: "index_upsell_conversions_on_shop_id_and_converted"
    t.index ["shop_id"], name: "index_upsell_conversions_on_shop_id"
    t.index ["shown_at"], name: "index_upsell_conversions_on_shown_at"
    t.index ["upsell_offer_id"], name: "index_upsell_conversions_on_upsell_offer_id"
  end

  create_table "upsell_offers", force: :cascade do |t|
    t.integer "shop_id", null: false
    t.string "name", null: false
    t.text "trigger_product_ids"
    t.text "upsell_product_ids"
    t.string "discount_type", default: "none"
    t.decimal "discount_value", precision: 10, scale: 2, default: "0.0"
    t.string "headline"
    t.text "description"
    t.boolean "active", default: true
    t.integer "display_order", default: 0
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["shop_id", "active"], name: "index_upsell_offers_on_shop_id_and_active"
    t.index ["shop_id"], name: "index_upsell_offers_on_shop_id"
  end

  create_table "users", force: :cascade do |t|
    t.bigint "shopify_user_id", null: false
    t.string "shopify_domain", null: false
    t.string "shopify_token", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "access_scopes", default: "", null: false
    t.datetime "expires_at"
    t.index ["shopify_user_id"], name: "index_users_on_shopify_user_id", unique: true
  end

end
