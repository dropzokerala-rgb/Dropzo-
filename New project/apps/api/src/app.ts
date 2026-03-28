import cors from "cors";
import express from "express";
import { earnings, orders, products, resellerLinks, shippingZones, suppliers } from "./data.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "meesho-style-api"
  });
});

app.post("/api/auth/request-otp", (req, res) => {
  const { phone } = req.body as { phone?: string };

  if (!phone) {
    return res.status(400).json({ message: "Phone is required" });
  }

  return res.json({
    message: "OTP sent",
    phone,
    otpMode: "mock",
    otp: "123456"
  });
});

app.post("/api/auth/verify-otp", (req, res) => {
  const { phone, otp, role = "reseller" } = req.body as {
    phone?: string;
    otp?: string;
    role?: string;
  };

  if (!phone || !otp) {
    return res.status(400).json({ message: "Phone and OTP are required" });
  }

  if (otp !== "123456") {
    return res.status(401).json({ message: "Invalid OTP" });
  }

  return res.json({
    accessToken: "mock-access-token",
    refreshToken: "mock-refresh-token",
    user: {
      id: `${role}_demo`,
      role,
      phone
    }
  });
});

app.get("/api/supplier/products", (_req, res) => {
  const supplierProducts = products.filter((product) => product.supplierId === "sup_1");
  res.json(supplierProducts);
});

app.get("/api/supplier/profile", (_req, res) => {
  const supplier = suppliers.find((item) => item.id === "sup_1");
  res.json(supplier);
});

app.get("/api/supplier/orders", (_req, res) => {
  const supplierOrders = orders.filter((order) =>
    order.items.some((item) => {
      const product = products.find((productEntry) => productEntry.id === item.productId);
      return product?.supplierId === "sup_1";
    })
  );

  res.json(supplierOrders);
});

app.post("/api/supplier/products", (req, res) => {
  const body = req.body as Partial<(typeof products)[number]>;

  const product = {
    id: `prod_${products.length + 1}`,
    title: body.title ?? "New Product",
    category: body.category ?? "General",
    supplierId: "sup_1",
    supplierName: "Demo Supplier",
    description: body.description ?? "",
    supplierPrice: body.supplierPrice ?? 0,
    minResellerMargin: body.minResellerMargin ?? 0,
    stock: body.stock ?? 0,
    status: "pending" as const
  };

  products.push(product);
  res.status(201).json(product);
});

app.patch("/api/supplier/products/:productId/inventory", (req, res) => {
  const { productId } = req.params;
  const { stock } = req.body as { stock?: number };
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  product.stock = stock ?? product.stock;
  return res.json(product);
});

app.patch("/api/supplier/orders/:orderId/status", (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body as { status?: "pending" | "confirmed" | "shipped" | "delivered" };
  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  if (status) {
    order.status = status;
  }

  return res.json(order);
});

app.get("/api/reseller/catalog", (_req, res) => {
  res.json(products.filter((product) => product.status === "approved"));
});

app.get("/api/storefront/catalog", (_req, res) => {
  const catalog = products
    .filter((product) => product.status === "approved")
    .map((product) => ({
      ...product,
      shippingRegions: shippingZones
        .filter((zone) => zone.status === "active")
        .map((zone) => ({
          region: zone.region,
          courierPartner: zone.courierPartner,
          estimatedDays: zone.estimatedDays,
          shippingFee: zone.shippingFee,
          codFee: zone.codFee
        }))
    }));

  res.json(catalog);
});

app.post("/api/reseller/products/:productId/share-link", (req, res) => {
  const { productId } = req.params;
  const { margin } = req.body as { margin?: number };
  const product = products.find((item) => item.id === productId && item.status === "approved");

  if (!product) {
    return res.status(404).json({ message: "Approved product not found" });
  }

  const link = {
    id: `link_${resellerLinks.length + 1}`,
    productId,
    resellerId: "res_1",
    shareCode: `${product.title.replace(/\s+/g, "-").toUpperCase()}-${resellerLinks.length + 1}`,
    margin: margin ?? product.minResellerMargin
  };

  resellerLinks.push(link);
  return res.status(201).json(link);
});

app.get("/api/reseller/earnings", (_req, res) => {
  res.json(earnings[0]);
});

app.get("/api/store/:shareCode/product", (req, res) => {
  const { shareCode } = req.params;
  const link = resellerLinks.find((item) => item.shareCode === shareCode);

  if (!link) {
    return res.status(404).json({ message: "Share link not found" });
  }

  const product = products.find((item) => item.id === link.productId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  return res.json({
    ...product,
    resellerMargin: link.margin,
    sellingPrice: product.supplierPrice + link.margin,
    shareCode
  });
});

app.post("/api/checkout", (req, res) => {
  const { customerName = "Customer", shareCode, quantity = 1 } = req.body as {
    customerName?: string;
    shareCode?: string;
    quantity?: number;
  };

  const link = resellerLinks.find((item) => item.shareCode === shareCode);

  if (!link) {
    return res.status(404).json({ message: "Share link not found" });
  }

  const product = products.find((item) => item.id === link.productId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  const order = {
    id: `ord_${orders.length + 1}`,
    resellerId: link.resellerId,
    customerName,
    status: "pending" as const,
    paymentStatus: "cod" as const,
    totalAmount: quantity * (product.supplierPrice + link.margin),
    items: [
      {
        productId: product.id,
        title: product.title,
        quantity,
        supplierPrice: product.supplierPrice,
        margin: link.margin
      }
    ]
  };

  orders.push(order);
  return res.status(201).json(order);
});

app.get("/api/orders/:orderId", (req, res) => {
  const { orderId } = req.params;
  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  return res.json(order);
});

app.get("/api/admin/approvals/products", (_req, res) => {
  res.json(products.filter((product) => product.status === "pending"));
});

app.get("/api/admin/dashboard", (_req, res) => {
  res.json({
    suppliers: suppliers.length,
    activeSuppliers: suppliers.filter((supplier) => supplier.status === "active").length,
    pendingProducts: products.filter((product) => product.status === "pending").length,
    activeShippingZones: shippingZones.filter((zone) => zone.status === "active").length,
    liveOrders: orders.filter((order) => order.status !== "delivered").length
  });
});

app.get("/api/admin/suppliers", (_req, res) => {
  res.json(suppliers);
});

app.patch("/api/admin/suppliers/:supplierId/status", (req, res) => {
  const { supplierId } = req.params;
  const { status } = req.body as { status?: "active" | "pending" | "suspended" };
  const supplier = suppliers.find((item) => item.id === supplierId);

  if (!supplier) {
    return res.status(404).json({ message: "Supplier not found" });
  }

  if (status) {
    supplier.status = status;
  }

  return res.json(supplier);
});

app.post("/api/admin/approvals/products/:productId/approve", (req, res) => {
  const { productId } = req.params;
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  product.status = "approved";
  return res.json(product);
});

app.get("/api/admin/shipping-zones", (_req, res) => {
  res.json(shippingZones);
});

app.post("/api/admin/shipping-zones", (req, res) => {
  const body = req.body as Partial<(typeof shippingZones)[number]>;
  const zone = {
    id: `zone_${shippingZones.length + 1}`,
    region: body.region ?? "Central",
    states: body.states ?? [],
    courierPartner: body.courierPartner ?? "Delhivery",
    serviceLevel: body.serviceLevel ?? "standard",
    shippingFee: body.shippingFee ?? 0,
    codFee: body.codFee ?? 0,
    estimatedDays: body.estimatedDays ?? "3-5 days",
    status: body.status ?? "active"
  };

  shippingZones.push(zone);
  res.status(201).json(zone);
});

app.patch("/api/admin/shipping-zones/:zoneId", (req, res) => {
  const { zoneId } = req.params;
  const zone = shippingZones.find((item) => item.id === zoneId);
  const body = req.body as Partial<(typeof shippingZones)[number]>;

  if (!zone) {
    return res.status(404).json({ message: "Shipping zone not found" });
  }

  Object.assign(zone, {
    region: body.region ?? zone.region,
    states: body.states ?? zone.states,
    courierPartner: body.courierPartner ?? zone.courierPartner,
    serviceLevel: body.serviceLevel ?? zone.serviceLevel,
    shippingFee: body.shippingFee ?? zone.shippingFee,
    codFee: body.codFee ?? zone.codFee,
    estimatedDays: body.estimatedDays ?? zone.estimatedDays,
    status: body.status ?? zone.status
  });

  res.json(zone);
});

app.get("/api/logistics/shipping-zones", (_req, res) => {
  res.json(shippingZones);
});

app.post("/api/admin/payouts/release", (_req, res) => {
  res.json({
    message: "Payout batch created",
    releasedCount: 1,
    totalAmount: 5400
  });
});

export default app;
