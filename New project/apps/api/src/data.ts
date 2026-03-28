import type { EarningsSummary, Order, Product, ResellerLink, ShippingZone, Supplier } from "./types.js";

export const suppliers: Supplier[] = [
  {
    id: "sup_1",
    businessName: "Aarvi Fashion House",
    ownerName: "Priya Nair",
    region: "South",
    phone: "+91 9876543210",
    status: "active",
    rating: 4.6,
    codSupported: true
  },
  {
    id: "sup_2",
    businessName: "Urban Nest Supplies",
    ownerName: "Rohan Mehta",
    region: "West",
    phone: "+91 9988776655",
    status: "active",
    rating: 4.3,
    codSupported: true
  },
  {
    id: "sup_3",
    businessName: "Glow Cart",
    ownerName: "Sana Khan",
    region: "North",
    phone: "+91 9123456780",
    status: "pending",
    rating: 4.1,
    codSupported: false
  }
];

export const products: Product[] = [
  {
    id: "prod_1",
    title: "Floral Printed Kurti",
    category: "Women Wear",
    supplierId: "sup_1",
    supplierName: "Aarvi Fashion House",
    description: "Rayon kurti with multiple sizes and easy home-wash fabric.",
    supplierPrice: 399,
    minResellerMargin: 120,
    stock: 150,
    status: "approved"
  },
  {
    id: "prod_2",
    title: "Kitchen Storage Jar Set",
    category: "Home Utility",
    supplierId: "sup_2",
    supplierName: "Urban Nest Supplies",
    description: "Set of 6 airtight containers for daily kitchen storage.",
    supplierPrice: 249,
    minResellerMargin: 80,
    stock: 90,
    status: "approved"
  },
  {
    id: "prod_3",
    title: "Matte Lipstick Combo",
    category: "Beauty",
    supplierId: "sup_3",
    supplierName: "Glow Cart",
    description: "Combo pack of 4 shades with long-lasting finish.",
    supplierPrice: 199,
    minResellerMargin: 70,
    stock: 200,
    status: "pending"
  }
];

export const resellerLinks: ResellerLink[] = [
  {
    id: "link_1",
    productId: "prod_1",
    resellerId: "res_1",
    shareCode: "FLORAL-RESHOP",
    margin: 180
  }
];

export const orders: Order[] = [
  {
    id: "ord_1",
    resellerId: "res_1",
    customerName: "Anita Sharma",
    status: "shipped",
    paymentStatus: "cod",
    totalAmount: 579,
    items: [
      {
        productId: "prod_1",
        title: "Floral Printed Kurti",
        quantity: 1,
        supplierPrice: 399,
        margin: 180
      }
    ]
  },
  {
    id: "ord_2",
    resellerId: "res_1",
    customerName: "Karthik Raj",
    status: "confirmed",
    paymentStatus: "paid",
    totalAmount: 349,
    items: [
      {
        productId: "prod_2",
        title: "Kitchen Storage Jar Set",
        quantity: 1,
        supplierPrice: 249,
        margin: 100
      }
    ]
  }
];

export const earnings: EarningsSummary[] = [
  {
    resellerId: "res_1",
    pending: 5400,
    released: 12400,
    withdrawn: 6000
  }
];

export const shippingZones: ShippingZone[] = [
  {
    id: "zone_1",
    region: "South",
    states: ["Tamil Nadu", "Kerala", "Karnataka", "Telangana"],
    courierPartner: "Delhivery",
    serviceLevel: "express",
    shippingFee: 65,
    codFee: 25,
    estimatedDays: "1-3 days",
    status: "active"
  },
  {
    id: "zone_2",
    region: "West",
    states: ["Maharashtra", "Gujarat", "Goa"],
    courierPartner: "Shiprocket",
    serviceLevel: "standard",
    shippingFee: 55,
    codFee: 20,
    estimatedDays: "2-4 days",
    status: "active"
  },
  {
    id: "zone_3",
    region: "North",
    states: ["Delhi", "Punjab", "Haryana", "Uttar Pradesh"],
    courierPartner: "Xpressbees",
    serviceLevel: "standard",
    shippingFee: 70,
    codFee: 30,
    estimatedDays: "3-5 days",
    status: "paused"
  }
];
