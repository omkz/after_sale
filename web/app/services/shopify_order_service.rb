# frozen_string_literal: true

class ShopifyOrderService
  def initialize(session)
    @session = session
    @client = ShopifyAPI::Clients::Graphql::Admin.new(session: session)
  end

  def create_upsell_order(customer_id:, product_ids:, discount:)
    # Build line items
    line_items = product_ids.map do |product_id|
      {
        variantId: "gid://shopify/ProductVariant/#{product_id}",
        quantity: 1
      }
    end

    # Build discount if applicable
    applied_discount = build_discount(discount)

    mutation = <<~QUERY
      mutation draftOrderCreate($input: DraftOrderInput!) {
        draftOrderCreate(input: $input) {
          draftOrder {
            id
            invoiceUrl
            totalPrice
          }
          userErrors {
            field
            message
          }
        }
      }
    QUERY

    input = {
      customerId: "gid://shopify/Customer/#{customer_id}",
      lineItems: line_items,
      useCustomerDefaultAddress: true
    }

    input[:appliedDiscount] = applied_discount if applied_discount

    response = @client.query(query: mutation, variables: { input: input })
    
    if response.body.dig('data', 'draftOrderCreate', 'userErrors')&.any?
      errors = response.body.dig('data', 'draftOrderCreate', 'userErrors')
      Rails.logger.error("Draft order creation errors: #{errors}")
      return nil
    end

    draft_order = response.body.dig('data', 'draftOrderCreate', 'draftOrder')
    
    # Convert GraphQL ID to numeric ID
    if draft_order
      draft_order['id'] = extract_id(draft_order['id'])
    end

    draft_order
  rescue StandardError => e
    Rails.logger.error("Error creating draft order: #{e.message}")
    nil
  end

  def get_order_details(order_id)
    query = <<~QUERY
      query getOrder($id: ID!) {
        order(id: $id) {
          id
          name
          totalPriceSet {
            shopMoney {
              amount
              currencyCode
            }
          }
          lineItems(first: 10) {
            edges {
              node {
                id
                title
                quantity
                product {
                  id
                }
              }
            }
          }
        }
      }
    QUERY

    gid = "gid://shopify/Order/#{order_id}"
    response = @client.query(query: query, variables: { id: gid })
    response.body.dig('data', 'order')
  rescue StandardError => e
    Rails.logger.error("Error fetching order: #{e.message}")
    nil
  end

  private

  def build_discount(discount)
    return nil if discount[:type] == 'none'

    case discount[:type]
    when 'percentage'
      {
        valueType: 'PERCENTAGE',
        value: discount[:value]
      }
    when 'fixed_amount'
      {
        valueType: 'FIXED_AMOUNT',
        value: discount[:value]
      }
    end
  end

  def extract_id(gid)
    gid.split('/').last
  end
end
