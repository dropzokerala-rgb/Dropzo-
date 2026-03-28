export type UserRole = "admin" | "supplier" | "reseller" | "customer";

export interface Product {
  id: string;
  title: string;
  category: string;
  supplierId: string;
  supplierName: string;
  description: string;
  supplierPrice: number;
  minResellerMargin: number;
  stock: number;
  status: "approved" | "pending";
}

export interface Supplier {
  id: string;
  businessName: string;
  ownerName: string;
  region: string;
  phone: string;
  status: "active" | "pending" | "suspended";
  rating: number;
  codSupported: boolean;
}

export interface ResellerLink {
  id: string;
  productId: string;
  resellerId: string;
  shareCode: string;
  margin: number;
}

export interface Order {
  id: string;
  resellerId: string;
  customerName: string;
  status: "pending" | "confirmed" | "shipped" | "delivered";
  paymentStatus: "pending" | "paid" | "cod";
  totalAmount: number;
  items: Array<{
    productId: string;
    title: string;
    quantity: number;
    supplierPrice: number;
    margin: number;
  }>;
}

export interface EarningsSummary {
  resellerId: string;
  pending: number;
  released: number;
  withdrawn: number;
}

export interface ShippingZone {
  id: string;
  region: string;
  states: string[];
  courierPartner: string;
  serviceLevel: "standard" | "express";
  shippingFee: number;
  codFee: number;
  estimatedDays: string;
  status: "active" | "paused";
}
