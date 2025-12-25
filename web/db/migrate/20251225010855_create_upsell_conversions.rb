class CreateUpsellConversions < ActiveRecord::Migration[7.1]
  def change
    create_table :upsell_conversions do |t|
      t.integer :shop_id, null: false
      t.integer :upsell_offer_id
      t.string :original_order_id, null: false
      t.string :customer_id
      t.datetime :shown_at
      t.boolean :converted, default: false
      t.string :upsell_order_id
      t.decimal :revenue, precision: 10, scale: 2, default: 0

      t.timestamps
    end

    add_index :upsell_conversions, :shop_id
    add_index :upsell_conversions, :upsell_offer_id
    add_index :upsell_conversions, :original_order_id
    add_index :upsell_conversions, [:shop_id, :converted]
    add_index :upsell_conversions, :shown_at
  end
end
