import { useState, useEffect, useCallback } from "react";
import {
    Page,
    Card,
    IndexTable,
    Badge,
    Button,
    EmptyState,
    SkeletonBodyText,
    Toast,
    Frame,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { useNavigate } from "react-router-dom";

export default function Offers() {
    const navigate = useNavigate();
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toastActive, setToastActive] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    useEffect(() => {
        fetchOffers();
    }, []);

    const fetchOffers = async () => {
        try {
            const response = await fetch("/api/upsell_offers");
            const data = await response.json();
            setOffers(data);
        } catch (error) {
            console.error("Error fetching offers:", error);
            showToast("Error loading offers");
        } finally {
            setLoading(false);
        }
    };

    const toggleActive = async (offerId) => {
        try {
            const response = await fetch(`/api/upsell_offers/${offerId}/toggle_active`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (response.ok) {
                const updatedOffer = await response.json();
                setOffers(
                    offers.map((offer) =>
                        offer.id === offerId ? updatedOffer : offer
                    )
                );
                showToast("Offer updated successfully");
            }
        } catch (error) {
            console.error("Error toggling offer:", error);
            showToast("Error updating offer");
        }
    };

    const deleteOffer = async (offerId) => {
        if (!confirm("Are you sure you want to delete this offer?")) {
            return;
        }

        try {
            const response = await fetch(`/api/upsell_offers/${offerId}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setOffers(offers.filter((offer) => offer.id !== offerId));
                showToast("Offer deleted successfully");
            }
        } catch (error) {
            console.error("Error deleting offer:", error);
            showToast("Error deleting offer");
        }
    };

    const showToast = (message) => {
        setToastMessage(message);
        setToastActive(true);
    };

    const toggleToast = useCallback(
        () => setToastActive((active) => !active),
        []
    );

    const resourceName = {
        singular: "offer",
        plural: "offers",
    };

    const rowMarkup = offers.map(
        ({ id, name, active, discount_type, discount_value, headline }, index) => (
            <IndexTable.Row id={id} key={id} position={index}>
                <IndexTable.Cell>
                    <strong>{name}</strong>
                </IndexTable.Cell>
                <IndexTable.Cell>{headline || "-"}</IndexTable.Cell>
                <IndexTable.Cell>
                    {discount_type === "none"
                        ? "No discount"
                        : discount_type === "percentage"
                            ? `${discount_value}% off`
                            : `$${discount_value} off`}
                </IndexTable.Cell>
                <IndexTable.Cell>
                    <Badge status={active ? "success" : ""}>{active ? "Active" : "Inactive"}</Badge>
                </IndexTable.Cell>
                <IndexTable.Cell>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                        <Button size="slim" onClick={() => navigate(`/offers/${id}/edit`)}>
                            Edit
                        </Button>
                        <Button
                            size="slim"
                            onClick={() => toggleActive(id)}
                        >
                            {active ? "Deactivate" : "Activate"}
                        </Button>
                        <Button size="slim" destructive onClick={() => deleteOffer(id)}>
                            Delete
                        </Button>
                    </div>
                </IndexTable.Cell>
            </IndexTable.Row>
        )
    );

    const emptyStateMarkup = (
        <EmptyState
            heading="Create your first upsell offer"
            action={{
                content: "Create Offer",
                onAction: () => navigate("/offers/new"),
            }}
            image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
        >
            <p>
                Start maximizing your revenue by creating upsell offers that appear on
                your thank you page.
            </p>
        </EmptyState>
    );

    const toastMarkup = toastActive ? (
        <Toast content={toastMessage} onDismiss={toggleToast} />
    ) : null;

    return (
        <Frame>
            <Page>
                <TitleBar
                    title="Upsell Offers"
                    primaryAction={{
                        content: "Create Offer",
                        onAction: () => navigate("/offers/new"),
                    }}
                    secondaryActions={[
                        {
                            content: "Dashboard",
                            onAction: () => navigate("/dashboard"),
                        },
                    ]}
                />

                {loading ? (
                    <Card sectioned>
                        <SkeletonBodyText lines={5} />
                    </Card>
                ) : offers.length === 0 ? (
                    <Card sectioned>{emptyStateMarkup}</Card>
                ) : (
                    <Card>
                        <IndexTable
                            resourceName={resourceName}
                            itemCount={offers.length}
                            headings={[
                                { title: "Name" },
                                { title: "Headline" },
                                { title: "Discount" },
                                { title: "Status" },
                                { title: "Actions" },
                            ]}
                            selectable={false}
                        >
                            {rowMarkup}
                        </IndexTable>
                    </Card>
                )}
            </Page>
            {toastMarkup}
        </Frame>
    );
}
