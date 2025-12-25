class CreateAppSettings < ActiveRecord::Migration[7.1]
  def change
    create_table :app_settings do |t|
      t.integer :shop_id, null: false
      t.boolean :thank_you_page_enabled, default: true
      t.boolean :order_status_page_enabled, default: true
      t.string :branding_color, default: '#5C6AC4'
      t.text :custom_css

      t.timestamps
    end

    add_index :app_settings, :shop_id, unique: true
  end
end
