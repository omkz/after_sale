class CreateUpsellOffers < ActiveRecord::Migration[7.1]
  def change
    create_table :upsell_offers do |t|
      t.integer :shop_id, null: false
      t.string :name, null: false
      t.text :trigger_product_ids
      t.text :upsell_product_ids
      t.string :discount_type, default: 'none'
      t.decimal :discount_value, precision: 10, scale: 2, default: 0
      t.string :headline
      t.text :description
      t.boolean :active, default: true
      t.integer :display_order, default: 0

      t.timestamps
    end

    add_index :upsell_offers, :shop_id
    add_index :upsell_offers, [:shop_id, :active]
  end
end
