import { useState, useEffect } from "react";
import {
  Page,
  Layout,
  Card,
  Text,
  SkeletonBodyText,
  DataTable,
  Badge,
  EmptyState,
  Button,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch("/api/analytics/dashboard");
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount || 0);
  };

  const formatPercentage = (value) => {
    return `${(value || 0).toFixed(2)}%`;
  };

  if (loading) {
    return (
      <Page>
        <TitleBar title="Dashboard" />
        <Layout>
          <Layout.Section>
            <Card sectioned>
              <SkeletonBodyText lines={5} />
            </Card>
          </Layout.Section>
        </Layout>
      </Page>
    );
  }

  const recentConversionsRows = analytics?.recent_conversions?.map((conv) => [
    conv.offer_name,
    formatCurrency(conv.revenue),
    new Date(conv.converted_at).toLocaleDateString(),
  ]) || [];

  const topOffersRows = analytics?.top_offers?.map((offer) => [
    offer.name,
    offer.conversions,
    formatCurrency(offer.revenue),
  ]) || [];

  return (
    <Page>
      <TitleBar
        title="Dashboard"
        primaryAction={{
          content: "Create Offer",
          onAction: () => navigate("/offers/new"),
        }}
        secondaryActions={[
          {
            content: "View All Offers",
            onAction: () => navigate("/offers"),
          },
        ]}
      />
      <Layout>
        {/* Revenue Metrics */}
        <Layout.Section>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem" }}>
            <Card sectioned>
              <Text variant="headingMd" as="h2">
                Today's Revenue
              </Text>
              <div style={{ marginTop: "0.5rem" }}>
                <Text variant="heading2xl" as="p">
                  {formatCurrency(analytics?.total_revenue?.today)}
                </Text>
              </div>
            </Card>

            <Card sectioned>
              <Text variant="headingMd" as="h2">
                This Week
              </Text>
              <div style={{ marginTop: "0.5rem" }}>
                <Text variant="heading2xl" as="p">
                  {formatCurrency(analytics?.total_revenue?.this_week)}
                </Text>
              </div>
            </Card>

            <Card sectioned>
              <Text variant="headingMd" as="h2">
                This Month
              </Text>
              <div style={{ marginTop: "0.5rem" }}>
                <Text variant="heading2xl" as="p">
                  {formatCurrency(analytics?.total_revenue?.this_month)}
                </Text>
              </div>
            </Card>

            <Card sectioned>
              <Text variant="headingMd" as="h2">
                All Time
              </Text>
              <div style={{ marginTop: "0.5rem" }}>
                <Text variant="heading2xl" as="p">
                  {formatCurrency(analytics?.total_revenue?.all_time)}
                </Text>
              </div>
            </Card>
          </div>
        </Layout.Section>

        {/* Conversion Metrics */}
        <Layout.Section>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem" }}>
            <Card sectioned>
              <Text variant="headingMd" as="h2">
                Conversion Rate
              </Text>
              <div style={{ marginTop: "0.5rem" }}>
                <Text variant="heading2xl" as="p">
                  {formatPercentage(analytics?.conversion_rate?.all_time)}
                </Text>
              </div>
            </Card>

            <Card sectioned>
              <Text variant="headingMd" as="h2">
                Total Views
              </Text>
              <div style={{ marginTop: "0.5rem" }}>
                <Text variant="heading2xl" as="p">
                  {analytics?.total_views || 0}
                </Text>
              </div>
            </Card>

            <Card sectioned>
              <Text variant="headingMd" as="h2">
                Total Conversions
              </Text>
              <div style={{ marginTop: "0.5rem" }}>
                <Text variant="heading2xl" as="p">
                  {analytics?.total_conversions || 0}
                </Text>
              </div>
            </Card>
          </div>
        </Layout.Section>

        {/* Top Performing Offers */}
        <Layout.Section>
          <Card>
            <div style={{ padding: "1rem" }}>
              <Text variant="headingMd" as="h2">
                Top Performing Offers
              </Text>
            </div>
            {topOffersRows.length > 0 ? (
              <DataTable
                columnContentTypes={["text", "numeric", "numeric"]}
                headings={["Offer Name", "Conversions", "Revenue"]}
                rows={topOffersRows}
              />
            ) : (
              <div style={{ padding: "2rem" }}>
                <EmptyState
                  heading="No offers yet"
                  image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                >
                  <p>Create your first upsell offer to start tracking performance.</p>
                  <div style={{ marginTop: "1rem" }}>
                    <Button primary onClick={() => navigate("/offers/new")}>
                      Create Offer
                    </Button>
                  </div>
                </EmptyState>
              </div>
            )}
          </Card>
        </Layout.Section>

        {/* Recent Conversions */}
        <Layout.Section>
          <Card>
            <div style={{ padding: "1rem" }}>
              <Text variant="headingMd" as="h2">
                Recent Conversions
              </Text>
            </div>
            {recentConversionsRows.length > 0 ? (
              <DataTable
                columnContentTypes={["text", "numeric", "text"]}
                headings={["Offer", "Revenue", "Date"]}
                rows={recentConversionsRows}
              />
            ) : (
              <div style={{ padding: "2rem", textAlign: "center" }}>
                <Text variant="bodyMd" as="p" color="subdued">
                  No conversions yet
                </Text>
              </div>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
