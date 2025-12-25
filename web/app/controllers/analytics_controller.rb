# frozen_string_literal: true

class AnalyticsController < AuthenticatedController
  def dashboard
    shop = current_shop
    conversions = shop.upsell_conversions

    # Date ranges
    today = Date.current
    this_week_start = today.beginning_of_week
    this_month_start = today.beginning_of_month

    render json: {
      total_revenue: {
        today: conversions.by_date_range(today, today).total_revenue,
        this_week: conversions.by_date_range(this_week_start, today).total_revenue,
        this_month: conversions.by_date_range(this_month_start, today).total_revenue,
        all_time: conversions.total_revenue
      },
      conversion_rate: {
        today: conversions.by_date_range(today, today).conversion_rate,
        this_week: conversions.by_date_range(this_week_start, today).conversion_rate,
        this_month: conversions.by_date_range(this_month_start, today).conversion_rate,
        all_time: conversions.conversion_rate
      },
      total_views: conversions.count,
      total_conversions: conversions.converted.count,
      top_offers: top_performing_offers(shop),
      recent_conversions: recent_conversions(shop)
    }
  end

  def offer_performance
    offer = current_shop.upsell_offers.find(params[:id])
    conversions = offer.upsell_conversions

    render json: {
      offer: {
        id: offer.id,
        name: offer.name,
        active: offer.active
      },
      total_views: conversions.count,
      total_conversions: conversions.converted.count,
      conversion_rate: offer.conversion_rate,
      total_revenue: offer.total_revenue,
      timeline: conversions_timeline(conversions)
    }
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Offer not found' }, status: :not_found
  end

  def timeline
    shop = current_shop
    start_date = params[:start_date]&.to_date || 30.days.ago.to_date
    end_date = params[:end_date]&.to_date || Date.current

    conversions = shop.upsell_conversions.by_date_range(start_date, end_date)

    render json: {
      revenue: daily_revenue(conversions, start_date, end_date),
      conversions: daily_conversions(conversions, start_date, end_date),
      views: daily_views(conversions, start_date, end_date)
    }
  end

  private

  def current_shop
    @current_shop ||= Shop.find_by(id: current_shopify_session.shop_id)
  end

  def top_performing_offers(shop, limit = 5)
    shop.upsell_offers
        .joins(:upsell_conversions)
        .where(upsell_conversions: { converted: true })
        .group('upsell_offers.id')
        .select('upsell_offers.*, COUNT(upsell_conversions.id) as conversion_count, SUM(upsell_conversions.revenue) as total_revenue')
        .order('total_revenue DESC')
        .limit(limit)
        .map do |offer|
      {
        id: offer.id,
        name: offer.name,
        conversions: offer.conversion_count,
        revenue: offer.total_revenue
      }
    end
  end

  def recent_conversions(shop, limit = 10)
    shop.upsell_conversions
        .converted
        .recent
        .limit(limit)
        .includes(:upsell_offer)
        .map do |conversion|
      {
        id: conversion.id,
        offer_name: conversion.upsell_offer.name,
        revenue: conversion.revenue,
        converted_at: conversion.shown_at
      }
    end
  end

  def conversions_timeline(conversions)
    conversions
      .group_by { |c| c.shown_at&.to_date }
      .transform_values { |v| v.count }
      .sort
      .to_h
  end

  def daily_revenue(conversions, start_date, end_date)
    data = conversions.converted
                      .group("DATE(shown_at)")
                      .sum(:revenue)

    fill_missing_dates(data, start_date, end_date, 0)
  end

  def daily_conversions(conversions, start_date, end_date)
    data = conversions.converted
                      .group("DATE(shown_at)")
                      .count

    fill_missing_dates(data, start_date, end_date, 0)
  end

  def daily_views(conversions, start_date, end_date)
    data = conversions.group("DATE(shown_at)")
                      .count

    fill_missing_dates(data, start_date, end_date, 0)
  end

  def fill_missing_dates(data, start_date, end_date, default_value)
    result = {}
    (start_date..end_date).each do |date|
      result[date.to_s] = data[date.to_s] || default_value
    end
    result
  end
end
