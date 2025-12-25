import { useState, useEffect, useCallback } from "react";
import {
    Page,
    Layout,
    Card,
    FormLayout,
    TextField,
    Select,
    Button,
    Toast,
    Frame,
    SkeletonBodyText,
    Text,
    Banner,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { useNavigate, useParams } from "react-router-dom";

export default function OfferForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = !!id;

    const [loading, setLoading] = useState(isEditing);
    const [saving, setSaving] = useState(false);
    const [toastActive, setToastActive] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [errors, setErrors] = useState([]);

    const [formData, setFormData] = useState({
        name: "",
        headline: "",
        description: "",
        discount_type: "none",
        discount_value: "0",
        trigger_product_ids: "",
        upsell_product_ids: "",
        active: true,
        display_order: "0",
    });

    useEffect(() => {
        if (isEditing) {
            fetchOffer();
        }
    }, [id]);

    const fetchOffer = async () => {
        try {
            const response = await fetch(`/api/upsell_offers/${id}`);
            const data = await response.json();

            setFormData({
                name: data.name || "",
                headline: data.headline || "",
                description: data.description || "",
                discount_type: data.discount_type || "none",
                discount_value: String(data.discount_value || "0"),
                trigger_product_ids: (data.trigger_product_ids || []).join(", "),
                upsell_product_ids: (data.upsell_product_ids || []).join(", "),
                active: data.active,
                display_order: String(data.display_order || "0"),
            });
        } catch (error) {
            console.error("Error fetching offer:", error);
            showToast("Error loading offer");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field) => (value) => {
        setFormData({ ...formData, [field]: value });
    };

    const handleSubmit = async () => {
        setSaving(true);
        setErrors([]);

        // Convert comma-separated IDs to arrays
        const triggerIds = formData.trigger_product_ids
            .split(",")
            .map((id) => id.trim())
            .filter((id) => id);

        const upsellIds = formData.upsell_product_ids
            .split(",")
            .map((id) => id.trim())
            .filter((id) => id);

        const payload = {
            upsell_offer: {
                name: formData.name,
                headline: formData.headline,
                description: formData.description,
                discount_type: formData.discount_type,
                discount_value: parseFloat(formData.discount_value),
                trigger_product_ids: triggerIds,
                upsell_product_ids: upsellIds,
                active: formData.active,
                display_order: parseInt(formData.display_order),
            },
        };

        try {
            const url = isEditing
                ? `/api/upsell_offers/${id}`
                : "/api/upsell_offers";

            const method = isEditing ? "PATCH" : "POST";

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (response.ok) {
                showToast(isEditing ? "Offer updated successfully" : "Offer created successfully");
                setTimeout(() => navigate("/offers"), 1500);
            } else {
                setErrors(data.errors || ["An error occurred"]);
            }
        } catch (error) {
            console.error("Error saving offer:", error);
            setErrors(["Failed to save offer"]);
        } finally {
            setSaving(false);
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

    const discountTypeOptions = [
        { label: "No discount", value: "none" },
        { label: "Percentage", value: "percentage" },
        { label: "Fixed amount", value: "fixed_amount" },
    ];

    const toastMarkup = toastActive ? (
        <Toast content={toastMessage} onDismiss={toggleToast} />
    ) : null;

    if (loading) {
        return (
            <Page>
                <TitleBar title={isEditing ? "Edit Offer" : "Create Offer"} />
                <Layout>
                    <Layout.Section>
                        <Card sectioned>
                            <SkeletonBodyText lines={10} />
                        </Card>
                    </Layout.Section>
                </Layout>
            </Page>
        );
    }

    return (
        <Frame>
            <Page>
                <TitleBar
                    title={isEditing ? "Edit Offer" : "Create Offer"}
                    breadcrumbs={[{ content: "Offers", onAction: () => navigate("/offers") }]}
                />

                <Layout>
                    {errors.length > 0 && (
                        <Layout.Section>
                            <Banner status="critical">
                                <p>Please fix the following errors:</p>
                                <ul>
                                    {errors.map((error, index) => (
                                        <li key={index}>{error}</li>
                                    ))}
                                </ul>
                            </Banner>
                        </Layout.Section>
                    )}

                    <Layout.Section>
                        <Card sectioned>
                            <FormLayout>
                                <TextField
                                    label="Offer Name"
                                    value={formData.name}
                                    onChange={handleChange("name")}
                                    placeholder="e.g., Summer Sale Upsell"
                                    helpText="Internal name for this offer"
                                    autoComplete="off"
                                />

                                <TextField
                                    label="Headline"
                                    value={formData.headline}
                                    onChange={handleChange("headline")}
                                    placeholder="e.g., Complete your look!"
                                    helpText="Shown to customers on thank you page"
                                    autoComplete="off"
                                />

                                <TextField
                                    label="Description"
                                    value={formData.description}
                                    onChange={handleChange("description")}
                                    placeholder="e.g., Add these matching accessories at a special price"
                                    multiline={3}
                                    helpText="Additional details about the offer"
                                    autoComplete="off"
                                />
                            </FormLayout>
                        </Card>
                    </Layout.Section>

                    <Layout.Section>
                        <Card sectioned>
                            <Text variant="headingMd" as="h2">
                                Products
                            </Text>
                            <div style={{ marginTop: "1rem" }}>
                                <FormLayout>
                                    <TextField
                                        label="Trigger Product IDs"
                                        value={formData.trigger_product_ids}
                                        onChange={handleChange("trigger_product_ids")}
                                        placeholder="e.g., 123456789, 987654321"
                                        helpText="Comma-separated product IDs that trigger this offer"
                                        autoComplete="off"
                                    />

                                    <TextField
                                        label="Upsell Product IDs"
                                        value={formData.upsell_product_ids}
                                        onChange={handleChange("upsell_product_ids")}
                                        placeholder="e.g., 111222333, 444555666"
                                        helpText="Comma-separated product IDs to offer as upsells"
                                        autoComplete="off"
                                    />
                                </FormLayout>
                            </div>
                        </Card>
                    </Layout.Section>

                    <Layout.Section>
                        <Card sectioned>
                            <Text variant="headingMd" as="h2">
                                Discount
                            </Text>
                            <div style={{ marginTop: "1rem" }}>
                                <FormLayout>
                                    <Select
                                        label="Discount Type"
                                        options={discountTypeOptions}
                                        value={formData.discount_type}
                                        onChange={handleChange("discount_type")}
                                    />

                                    {formData.discount_type !== "none" && (
                                        <TextField
                                            label={
                                                formData.discount_type === "percentage"
                                                    ? "Discount Percentage"
                                                    : "Discount Amount"
                                            }
                                            type="number"
                                            value={formData.discount_value}
                                            onChange={handleChange("discount_value")}
                                            suffix={formData.discount_type === "percentage" ? "%" : "$"}
                                            autoComplete="off"
                                        />
                                    )}
                                </FormLayout>
                            </div>
                        </Card>
                    </Layout.Section>

                    <Layout.Section>
                        <Card sectioned>
                            <FormLayout>
                                <TextField
                                    label="Display Order"
                                    type="number"
                                    value={formData.display_order}
                                    onChange={handleChange("display_order")}
                                    helpText="Lower numbers appear first (0 = highest priority)"
                                    autoComplete="off"
                                />
                            </FormLayout>
                        </Card>
                    </Layout.Section>

                    <Layout.Section>
                        <div style={{ display: "flex", gap: "1rem" }}>
                            <Button primary onClick={handleSubmit} loading={saving}>
                                {isEditing ? "Update Offer" : "Create Offer"}
                            </Button>
                            <Button onClick={() => navigate("/offers")}>Cancel</Button>
                        </div>
                    </Layout.Section>
                </Layout>
            </Page>
            {toastMarkup}
        </Frame>
    );
}
