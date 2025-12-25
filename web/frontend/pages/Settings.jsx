import { useState, useEffect, useCallback } from "react";
import {
    Page,
    Layout,
    Card,
    FormLayout,
    TextField,
    Checkbox,
    Button,
    Toast,
    Frame,
    SkeletonBodyText,
    Text,
    ColorPicker,
    hsbToRgb,
    rgbToHsb,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { useNavigate } from "react-router-dom";

export default function Settings() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toastActive, setToastActive] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    const [settings, setSettings] = useState({
        thank_you_page_enabled: true,
        order_status_page_enabled: true,
        branding_color: "#5C6AC4",
        custom_css: "",
    });

    const [colorHsb, setColorHsb] = useState({ hue: 0, saturation: 0, brightness: 0 });

    useEffect(() => {
        fetchSettings();
    }, []);

    useEffect(() => {
        // Convert hex to HSB for color picker
        if (settings.branding_color) {
            const rgb = hexToRgb(settings.branding_color);
            if (rgb) {
                const hsb = rgbToHsb(rgb);
                setColorHsb(hsb);
            }
        }
    }, [settings.branding_color]);

    const fetchSettings = async () => {
        try {
            const response = await fetch("/api/app_settings");
            const data = await response.json();
            setSettings({
                thank_you_page_enabled: data.thank_you_page_enabled ?? true,
                order_status_page_enabled: data.order_status_page_enabled ?? true,
                branding_color: data.branding_color || "#5C6AC4",
                custom_css: data.custom_css || "",
            });
        } catch (error) {
            console.error("Error fetching settings:", error);
            showToast("Error loading settings");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field) => (value) => {
        setSettings({ ...settings, [field]: value });
    };

    const handleColorChange = (hsb) => {
        setColorHsb(hsb);
        const rgb = hsbToRgb(hsb);
        const hex = rgbToHex(rgb);
        setSettings({ ...settings, branding_color: hex });
    };

    const handleSubmit = async () => {
        setSaving(true);

        try {
            const response = await fetch("/api/app_settings", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ app_setting: settings }),
            });

            if (response.ok) {
                showToast("Settings saved successfully");
            } else {
                showToast("Error saving settings");
            }
        } catch (error) {
            console.error("Error saving settings:", error);
            showToast("Error saving settings");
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

    const hexToRgb = (hex) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result
            ? {
                red: parseInt(result[1], 16),
                green: parseInt(result[2], 16),
                blue: parseInt(result[3], 16),
            }
            : null;
    };

    const rgbToHex = (rgb) => {
        return (
            "#" +
            [rgb.red, rgb.green, rgb.blue]
                .map((x) => {
                    const hex = Math.round(x).toString(16);
                    return hex.length === 1 ? "0" + hex : hex;
                })
                .join("")
        );
    };

    const toastMarkup = toastActive ? (
        <Toast content={toastMessage} onDismiss={toggleToast} />
    ) : null;

    if (loading) {
        return (
            <Page>
                <TitleBar title="Settings" />
                <Layout>
                    <Layout.Section>
                        <Card sectioned>
                            <SkeletonBodyText lines={8} />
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
                    title="Settings"
                    secondaryActions={[
                        {
                            content: "Dashboard",
                            onAction: () => navigate("/dashboard"),
                        },
                    ]}
                />

                <Layout>
                    <Layout.Section>
                        <Card sectioned>
                            <Text variant="headingMd" as="h2">
                                Features
                            </Text>
                            <div style={{ marginTop: "1rem" }}>
                                <FormLayout>
                                    <Checkbox
                                        label="Enable Thank You Page Upsells"
                                        checked={settings.thank_you_page_enabled}
                                        onChange={handleChange("thank_you_page_enabled")}
                                        helpText="Show upsell offers on the thank you page after checkout"
                                    />

                                    <Checkbox
                                        label="Enable Order Status Page Upsells"
                                        checked={settings.order_status_page_enabled}
                                        onChange={handleChange("order_status_page_enabled")}
                                        helpText="Show upsell offers on the order status page"
                                    />
                                </FormLayout>
                            </div>
                        </Card>
                    </Layout.Section>

                    <Layout.Section>
                        <Card sectioned>
                            <Text variant="headingMd" as="h2">
                                Branding
                            </Text>
                            <div style={{ marginTop: "1rem" }}>
                                <FormLayout>
                                    <div>
                                        <Text variant="bodyMd" as="p">
                                            Brand Color
                                        </Text>
                                        <div style={{ marginTop: "0.5rem" }}>
                                            <ColorPicker onChange={handleColorChange} color={colorHsb} />
                                        </div>
                                        <div style={{ marginTop: "0.5rem" }}>
                                            <TextField
                                                value={settings.branding_color}
                                                onChange={handleChange("branding_color")}
                                                prefix="#"
                                                autoComplete="off"
                                            />
                                        </div>
                                    </div>

                                    <TextField
                                        label="Custom CSS"
                                        value={settings.custom_css}
                                        onChange={handleChange("custom_css")}
                                        multiline={6}
                                        helpText="Add custom CSS to style your upsell offers"
                                        autoComplete="off"
                                    />
                                </FormLayout>
                            </div>
                        </Card>
                    </Layout.Section>

                    <Layout.Section>
                        <Button primary onClick={handleSubmit} loading={saving}>
                            Save Settings
                        </Button>
                    </Layout.Section>
                </Layout>
            </Page>
            {toastMarkup}
        </Frame>
    );
}
