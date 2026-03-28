import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from "react";
const API_BASE_URL = "http://localhost:4000/api";
function MetricCard({ label, value, tone = "warm" }) {
    return (_jsxs("div", { className: `metric-card metric-card--${tone}`, children: [_jsx("span", { children: label }), _jsx("strong", { children: value })] }));
}
function formatRupees(value) {
    return `Rs ${value.toLocaleString("en-IN")}`;
}
function ProductCard({ product, onShare, activeShareCode }) {
    const [margin, setMargin] = useState(product.minResellerMargin);
    return (_jsxs("article", { className: "product-card", children: [_jsx("div", { className: "product-card__badge", children: "High-conversion SKU" }), _jsx("h3", { children: product.title }), _jsx("p", { children: product.supplierName }), _jsxs("dl", { children: [_jsxs("div", { children: [_jsx("dt", { children: "Supplier price" }), _jsx("dd", { children: formatRupees(product.supplierPrice) })] }), _jsxs("div", { children: [_jsx("dt", { children: "Your margin" }), _jsx("dd", { children: formatRupees(margin) })] }), _jsxs("div", { children: [_jsx("dt", { children: "Selling price" }), _jsx("dd", { children: formatRupees(product.supplierPrice + margin) })] })] }), _jsxs("label", { className: "margin-field", children: [_jsx("span", { children: "Set reseller margin" }), _jsx("input", { type: "number", min: product.minResellerMargin, value: margin, onChange: (event) => setMargin(Number(event.target.value)) })] }), _jsx("button", { onClick: () => onShare(product.id, margin), children: "Create Share Link" }), activeShareCode ? _jsx("code", { className: "share-code", children: activeShareCode }) : null] }));
}
export default function App() {
    const [activeTab, setActiveTab] = useState("overview");
    const [catalog, setCatalog] = useState([]);
    const [earnings, setEarnings] = useState(null);
    const [approvals, setApprovals] = useState([]);
    const [shareLinks, setShareLinks] = useState({});
    const [latestOrder, setLatestOrder] = useState(null);
    const [adminDashboard, setAdminDashboard] = useState(null);
    const [suppliers, setSuppliers] = useState([]);
    const [supplierProfile, setSupplierProfile] = useState(null);
    const [supplierProducts, setSupplierProducts] = useState([]);
    const [supplierOrders, setSupplierOrders] = useState([]);
    const [shippingZones, setShippingZones] = useState([]);
    const [status, setStatus] = useState("Connecting to API...");
    const [productForm, setProductForm] = useState({
        title: "",
        category: "",
        description: "",
        supplierPrice: "0",
        minResellerMargin: "0",
        stock: "0"
    });
    const [shippingForm, setShippingForm] = useState({
        region: "",
        states: "",
        courierPartner: "Delhivery",
        serviceLevel: "standard",
        shippingFee: "0",
        codFee: "0",
        estimatedDays: "3-5 days"
    });
    async function loadDashboard() {
        try {
            const [catalogResponse, earningsResponse, approvalsResponse, adminDashboardResponse, suppliersResponse, supplierProfileResponse, supplierProductsResponse, supplierOrdersResponse, shippingZonesResponse] = await Promise.all([
                fetch(`${API_BASE_URL}/reseller/catalog`),
                fetch(`${API_BASE_URL}/reseller/earnings`),
                fetch(`${API_BASE_URL}/admin/approvals/products`),
                fetch(`${API_BASE_URL}/admin/dashboard`),
                fetch(`${API_BASE_URL}/admin/suppliers`),
                fetch(`${API_BASE_URL}/supplier/profile`),
                fetch(`${API_BASE_URL}/supplier/products`),
                fetch(`${API_BASE_URL}/supplier/orders`),
                fetch(`${API_BASE_URL}/admin/shipping-zones`)
            ]);
            if (!catalogResponse.ok ||
                !earningsResponse.ok ||
                !approvalsResponse.ok ||
                !adminDashboardResponse.ok ||
                !suppliersResponse.ok ||
                !supplierProfileResponse.ok ||
                !supplierProductsResponse.ok ||
                !supplierOrdersResponse.ok ||
                !shippingZonesResponse.ok) {
                throw new Error("Dashboard request failed");
            }
            setCatalog((await catalogResponse.json()));
            setEarnings((await earningsResponse.json()));
            setApprovals((await approvalsResponse.json()));
            setAdminDashboard((await adminDashboardResponse.json()));
            setSuppliers((await suppliersResponse.json()));
            setSupplierProfile((await supplierProfileResponse.json()));
            setSupplierProducts((await supplierProductsResponse.json()));
            setSupplierOrders((await supplierOrdersResponse.json()));
            setShippingZones((await shippingZonesResponse.json()));
            setStatus("Live data loaded from the API.");
        }
        catch (error) {
            console.error(error);
            setStatus("API connection failed. Make sure the backend is running on port 4000.");
        }
    }
    useEffect(() => {
        void loadDashboard();
    }, []);
    async function handleShare(productId, margin) {
        const response = await fetch(`${API_BASE_URL}/reseller/products/${productId}/share-link`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ margin })
        });
        if (!response.ok) {
            setStatus("Could not create the reseller share link.");
            return;
        }
        const data = (await response.json());
        setShareLinks((current) => ({
            ...current,
            [productId]: data
        }));
        setStatus(`Share link created for ${productId}: ${data.shareCode}`);
    }
    async function handleCheckout() {
        const firstShareLink = Object.values(shareLinks)[0];
        if (!firstShareLink) {
            setStatus("Create a reseller share link first, then try checkout.");
            return;
        }
        const response = await fetch(`${API_BASE_URL}/checkout`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                customerName: "Anita Sharma",
                shareCode: firstShareLink.shareCode,
                quantity: 1
            })
        });
        if (!response.ok) {
            setStatus("Checkout failed.");
            return;
        }
        const order = (await response.json());
        setLatestOrder(order);
        setStatus(`Order ${order.id} created successfully.`);
        await loadDashboard();
    }
    async function handleApproveProduct(productId) {
        const response = await fetch(`${API_BASE_URL}/admin/approvals/products/${productId}/approve`, {
            method: "POST"
        });
        if (!response.ok) {
            setStatus("Could not approve the product.");
            return;
        }
        setStatus(`Approved product ${productId}.`);
        await loadDashboard();
    }
    async function handleSupplierStatus(supplierId, nextStatus) {
        const response = await fetch(`${API_BASE_URL}/admin/suppliers/${supplierId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: nextStatus })
        });
        if (!response.ok) {
            setStatus("Could not update supplier status.");
            return;
        }
        setStatus(`Supplier ${supplierId} moved to ${nextStatus}.`);
        await loadDashboard();
    }
    async function handleProductCreate() {
        const response = await fetch(`${API_BASE_URL}/supplier/products`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: productForm.title,
                category: productForm.category,
                description: productForm.description,
                supplierPrice: Number(productForm.supplierPrice),
                minResellerMargin: Number(productForm.minResellerMargin),
                stock: Number(productForm.stock)
            })
        });
        if (!response.ok) {
            setStatus("Could not create supplier product.");
            return;
        }
        setProductForm({
            title: "",
            category: "",
            description: "",
            supplierPrice: "0",
            minResellerMargin: "0",
            stock: "0"
        });
        setStatus("Supplier product created and sent for approval.");
        await loadDashboard();
    }
    async function handleOrderStatus(orderId, nextStatus) {
        const response = await fetch(`${API_BASE_URL}/supplier/orders/${orderId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: nextStatus })
        });
        if (!response.ok) {
            setStatus("Could not update supplier order status.");
            return;
        }
        setStatus(`Order ${orderId} updated to ${nextStatus}.`);
        await loadDashboard();
    }
    async function handleShippingZoneCreate() {
        const response = await fetch(`${API_BASE_URL}/admin/shipping-zones`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                region: shippingForm.region,
                states: shippingForm.states.split(",").map((value) => value.trim()).filter(Boolean),
                courierPartner: shippingForm.courierPartner,
                serviceLevel: shippingForm.serviceLevel,
                shippingFee: Number(shippingForm.shippingFee),
                codFee: Number(shippingForm.codFee),
                estimatedDays: shippingForm.estimatedDays,
                status: "active"
            })
        });
        if (!response.ok) {
            setStatus("Could not create shipping zone.");
            return;
        }
        setShippingForm({
            region: "",
            states: "",
            courierPartner: "Delhivery",
            serviceLevel: "standard",
            shippingFee: "0",
            codFee: "0",
            estimatedDays: "3-5 days"
        });
        setStatus("Shipping zone created.");
        await loadDashboard();
    }
    async function handleShippingZoneToggle(zone) {
        const response = await fetch(`${API_BASE_URL}/admin/shipping-zones/${zone.id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status: zone.status === "active" ? "paused" : "active"
            })
        });
        if (!response.ok) {
            setStatus("Could not update shipping zone.");
            return;
        }
        setStatus(`Shipping zone ${zone.region} updated.`);
        await loadDashboard();
    }
    function renderOverview() {
        return (_jsxs(_Fragment, { children: [_jsxs("section", { className: "section-grid", children: [_jsxs("div", { className: "section-heading", children: [_jsx("span", { children: "Admin" }), _jsx("h2", { children: "Keep approvals, payouts, suppliers, and growth under control." })] }), _jsxs("div", { className: "panel panel--dark", children: [_jsxs("ul", { className: "check-list", children: [_jsx("li", { children: "Approve suppliers and product listings" }), _jsx("li", { children: "Track regional shipping coverage and courier health" }), _jsx("li", { children: "Release reseller payouts after delivery window closes" })] }), _jsx("div", { className: "approval-list", children: approvals.map((item) => (_jsxs("div", { className: "approval-row", children: [_jsxs("div", { children: [_jsx("strong", { children: item.title }), _jsx("span", { children: item.supplierName })] }), _jsx("button", { onClick: () => handleApproveProduct(item.id), children: "Approve" })] }, item.id))) })] })] }), _jsxs("section", { className: "section-grid", children: [_jsxs("div", { className: "section-heading", children: [_jsx("span", { children: "Supplier workspace" }), _jsx("h2", { children: "Upload products, manage stock, and fulfill orders." })] }), _jsxs("div", { className: "panel", children: [_jsxs("div", { className: "mini-stats", children: [_jsx(MetricCard, { label: "Approved products", value: String(catalog.length) }), _jsx(MetricCard, { label: "Supplier orders", value: String(supplierOrders.length), tone: "accent" })] }), _jsx("p", { className: "panel-copy", children: "Suppliers can now create products, review their order queue, and mark orders as shipped or delivered from one place." })] })] }), _jsxs("section", { className: "section-grid", children: [_jsxs("div", { className: "section-heading", children: [_jsx("span", { children: "Reseller catalog" }), _jsx("h2", { children: "Let resellers set margin and sell fast through social channels." })] }), _jsx("div", { className: "product-grid", children: catalog.map((product) => (_jsx(ProductCard, { product: product, onShare: handleShare, activeShareCode: shareLinks[product.id]?.shareCode }, product.id))) })] }), _jsxs("section", { className: "section-grid", children: [_jsxs("div", { className: "section-heading", children: [_jsx("span", { children: "Customer checkout" }), _jsx("h2", { children: "Make ordering easy enough for mobile-first buyers." })] }), _jsxs("div", { className: "panel panel--highlight", children: [_jsxs("div", { className: "checkout-card", children: [_jsxs("div", { children: [_jsx("small", { children: "Latest customer" }), _jsx("strong", { children: latestOrder?.customerName ?? "Create demo order" })] }), _jsxs("div", { children: [_jsx("small", { children: "Payment mode" }), _jsx("strong", { children: latestOrder?.paymentStatus ?? "Cash on Delivery" })] }), _jsxs("div", { children: [_jsx("small", { children: "Order total" }), _jsx("strong", { children: latestOrder ? formatRupees(latestOrder.totalAmount) : "Rs 0" })] })] }), latestOrder ? (_jsxs("p", { className: "order-note", children: ["Latest order: ", latestOrder.id, " with status ", latestOrder.status] })) : null] })] })] }));
    }
    function renderAdmin() {
        return (_jsxs("section", { className: "stack-section", children: [_jsxs("div", { className: "section-heading", children: [_jsx("span", { children: "Admin page" }), _jsx("h2", { children: "Control suppliers, approvals, live orders, and operations." })] }), _jsxs("div", { className: "metrics-grid", children: [_jsx(MetricCard, { label: "Suppliers", value: String(adminDashboard?.suppliers ?? 0) }), _jsx(MetricCard, { label: "Active suppliers", value: String(adminDashboard?.activeSuppliers ?? 0), tone: "dark" }), _jsx(MetricCard, { label: "Live orders", value: String(adminDashboard?.liveOrders ?? 0), tone: "accent" }), _jsx(MetricCard, { label: "Active zones", value: String(adminDashboard?.activeShippingZones ?? 0) })] }), _jsxs("div", { className: "two-column", children: [_jsxs("div", { className: "panel", children: [_jsx("h3", { children: "Supplier control" }), _jsx("div", { className: "data-list", children: suppliers.map((supplier) => (_jsxs("div", { className: "data-row", children: [_jsxs("div", { children: [_jsx("strong", { children: supplier.businessName }), _jsxs("p", { children: [supplier.ownerName, " \u2022 ", supplier.region, " \u2022 Rating ", supplier.rating] })] }), _jsxs("div", { className: "row-actions", children: [_jsx("span", { className: `pill pill--${supplier.status}`, children: supplier.status }), _jsx("button", { onClick: () => handleSupplierStatus(supplier.id, supplier.status === "active" ? "suspended" : "active"), children: supplier.status === "active" ? "Suspend" : "Activate" })] })] }, supplier.id))) })] }), _jsxs("div", { className: "panel", children: [_jsx("h3", { children: "Pending product approvals" }), _jsx("div", { className: "data-list", children: approvals.map((item) => (_jsxs("div", { className: "data-row", children: [_jsxs("div", { children: [_jsx("strong", { children: item.title }), _jsxs("p", { children: [item.supplierName, " \u2022 ", item.category] })] }), _jsx("button", { onClick: () => handleApproveProduct(item.id), children: "Approve" })] }, item.id))) })] })] })] }));
    }
    function renderSupplier() {
        return (_jsxs("section", { className: "stack-section", children: [_jsxs("div", { className: "section-heading", children: [_jsx("span", { children: "Supplier page" }), _jsx("h2", { children: "Manage catalog, stock, and order fulfillment." })] }), _jsxs("div", { className: "two-column", children: [_jsxs("div", { className: "panel", children: [_jsx("h3", { children: supplierProfile?.businessName ?? "Supplier" }), _jsxs("p", { className: "panel-copy", children: [supplierProfile?.ownerName, " \u2022 ", supplierProfile?.region, " \u2022 Rating ", supplierProfile?.rating ?? 0] }), _jsxs("p", { className: "panel-copy", children: ["COD support: ", supplierProfile?.codSupported ? "Enabled" : "Disabled"] })] }), _jsxs("div", { className: "panel", children: [_jsx("h3", { children: "Create product" }), _jsxs("div", { className: "form-grid", children: [_jsx("input", { placeholder: "Product title", value: productForm.title, onChange: (event) => setProductForm((current) => ({ ...current, title: event.target.value })) }), _jsx("input", { placeholder: "Category", value: productForm.category, onChange: (event) => setProductForm((current) => ({ ...current, category: event.target.value })) }), _jsx("input", { placeholder: "Description", value: productForm.description, onChange: (event) => setProductForm((current) => ({ ...current, description: event.target.value })) }), _jsx("input", { placeholder: "Supplier price", type: "number", value: productForm.supplierPrice, onChange: (event) => setProductForm((current) => ({ ...current, supplierPrice: event.target.value })) }), _jsx("input", { placeholder: "Reseller margin", type: "number", value: productForm.minResellerMargin, onChange: (event) => setProductForm((current) => ({ ...current, minResellerMargin: event.target.value })) }), _jsx("input", { placeholder: "Stock", type: "number", value: productForm.stock, onChange: (event) => setProductForm((current) => ({ ...current, stock: event.target.value })) })] }), _jsx("button", { onClick: handleProductCreate, children: "Submit Product" })] })] }), _jsxs("div", { className: "two-column", children: [_jsxs("div", { className: "panel", children: [_jsx("h3", { children: "Supplier products" }), _jsx("div", { className: "data-list", children: supplierProducts.map((product) => (_jsxs("div", { className: "data-row", children: [_jsxs("div", { children: [_jsx("strong", { children: product.title }), _jsxs("p", { children: [product.category, " \u2022 Stock ", product.stock ?? 0, " \u2022 ", product.status ?? "pending"] })] }), _jsx("span", { className: `pill pill--${product.status ?? "pending"}`, children: product.status ?? "pending" })] }, product.id))) })] }), _jsxs("div", { className: "panel", children: [_jsx("h3", { children: "Order queue" }), _jsx("div", { className: "data-list", children: supplierOrders.map((order) => (_jsxs("div", { className: "data-row", children: [_jsxs("div", { children: [_jsx("strong", { children: order.id }), _jsxs("p", { children: [order.customerName, " \u2022 ", formatRupees(order.totalAmount), " \u2022 ", order.paymentStatus] })] }), _jsxs("div", { className: "row-actions", children: [_jsx("span", { className: `pill pill--${order.status}`, children: order.status }), _jsx("button", { onClick: () => handleOrderStatus(order.id, order.status === "confirmed" ? "shipped" : "delivered"), children: order.status === "confirmed" ? "Mark Shipped" : "Mark Delivered" })] })] }, order.id))) })] })] })] }));
    }
    function renderLogistics() {
        return (_jsxs("section", { className: "stack-section", children: [_jsxs("div", { className: "section-heading", children: [_jsx("span", { children: "Region-wise logistics" }), _jsx("h2", { children: "Manage shipping fee, courier partner, COD fee, and ETA by region." })] }), _jsxs("div", { className: "two-column", children: [_jsxs("div", { className: "panel", children: [_jsx("h3", { children: "Create shipping zone" }), _jsxs("div", { className: "form-grid", children: [_jsx("input", { placeholder: "Region", value: shippingForm.region, onChange: (event) => setShippingForm((current) => ({ ...current, region: event.target.value })) }), _jsx("input", { placeholder: "States separated by comma", value: shippingForm.states, onChange: (event) => setShippingForm((current) => ({ ...current, states: event.target.value })) }), _jsx("input", { placeholder: "Courier partner", value: shippingForm.courierPartner, onChange: (event) => setShippingForm((current) => ({ ...current, courierPartner: event.target.value })) }), _jsx("input", { placeholder: "Service level", value: shippingForm.serviceLevel, onChange: (event) => setShippingForm((current) => ({ ...current, serviceLevel: event.target.value })) }), _jsx("input", { placeholder: "Shipping fee", type: "number", value: shippingForm.shippingFee, onChange: (event) => setShippingForm((current) => ({ ...current, shippingFee: event.target.value })) }), _jsx("input", { placeholder: "COD fee", type: "number", value: shippingForm.codFee, onChange: (event) => setShippingForm((current) => ({ ...current, codFee: event.target.value })) }), _jsx("input", { placeholder: "ETA", value: shippingForm.estimatedDays, onChange: (event) => setShippingForm((current) => ({ ...current, estimatedDays: event.target.value })) })] }), _jsx("button", { onClick: handleShippingZoneCreate, children: "Add Shipping Zone" })] }), _jsxs("div", { className: "panel", children: [_jsx("h3", { children: "Shipping coverage" }), _jsx("div", { className: "data-list", children: shippingZones.map((zone) => (_jsxs("div", { className: "data-row", children: [_jsxs("div", { children: [_jsx("strong", { children: zone.region }), _jsxs("p", { children: [zone.courierPartner, " \u2022 ", zone.serviceLevel, " \u2022 ", zone.estimatedDays] }), _jsxs("p", { children: ["Fee ", formatRupees(zone.shippingFee), " \u2022 COD ", formatRupees(zone.codFee)] }), _jsx("p", { children: zone.states.join(", ") })] }), _jsxs("div", { className: "row-actions", children: [_jsx("span", { className: `pill pill--${zone.status}`, children: zone.status }), _jsx("button", { onClick: () => handleShippingZoneToggle(zone), children: zone.status === "active" ? "Pause" : "Activate" })] })] }, zone.id))) })] })] })] }));
    }
    function renderReseller() {
        return (_jsxs("section", { className: "stack-section", children: [_jsxs("div", { className: "section-heading", children: [_jsx("span", { children: "Reseller tools" }), _jsx("h2", { children: "Generate share links, set margin, and push products to buyers." })] }), _jsx("div", { className: "product-grid", children: catalog.map((product) => (_jsx(ProductCard, { product: product, onShare: handleShare, activeShareCode: shareLinks[product.id]?.shareCode }, product.id))) })] }));
    }
    return (_jsxs("div", { className: "page-shell", children: [_jsxs("header", { className: "hero", children: [_jsxs("div", { className: "hero__copy", children: [_jsx("span", { className: "eyebrow", children: "Meesho-style social commerce MVP" }), _jsx("h1", { children: "Launch suppliers, resellers, orders, and region-wise shipping from one system." }), _jsx("p", { children: "This interface now includes a working admin page, supplier operations page, logistics management layer, and reseller selling workspace backed by live APIs." }), _jsx("p", { className: "status-banner", children: status }), _jsx("nav", { className: "tab-bar", children: ["overview", "admin", "supplier", "logistics", "reseller"].map((tab) => (_jsx("button", { className: activeTab === tab ? "tab-button tab-button--active" : "tab-button", onClick: () => setActiveTab(tab), children: tab }, tab))) }), _jsxs("div", { className: "hero__actions", children: [_jsx("button", { onClick: () => setActiveTab("supplier"), children: "Open Supplier Page" }), _jsx("button", { className: "secondary", onClick: handleCheckout, children: "Create Demo Order" })] })] }), _jsxs("div", { className: "hero__panel", children: [_jsx(MetricCard, { label: "Pending earnings", value: earnings ? formatRupees(earnings.pending) : "Loading...", tone: "accent" }), _jsx(MetricCard, { label: "Released earnings", value: earnings ? formatRupees(earnings.released) : "Loading...", tone: "dark" }), _jsx(MetricCard, { label: "Pending approvals", value: String(approvals.length) })] })] }), _jsxs("main", { children: [activeTab === "overview" ? renderOverview() : null, activeTab === "admin" ? renderAdmin() : null, activeTab === "supplier" ? renderSupplier() : null, activeTab === "logistics" ? renderLogistics() : null, activeTab === "reseller" ? renderReseller() : null] })] }));
}
