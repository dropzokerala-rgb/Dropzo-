import React from "react";
import { StyleSheet, Text, View } from "react-native";
import AppButton from "./AppButton";

function formatStatus(status) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function RiderOrderCard({ order, onAccept, onPicked, onDelivered, loading }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{order.itemName}</Text>
        <Text style={styles.status}>{formatStatus(order.status)}</Text>
      </View>
      <Text style={styles.meta}>Customer: {order.customerName}</Text>
      <Text style={styles.meta}>Phone: {order.customerPhone}</Text>
      <Text style={styles.meta}>Shop: {order.shopPreference}</Text>
      <Text style={styles.meta}>Address: {order.deliveryAddress}</Text>
      <Text style={styles.meta}>Assigned rider: {order.riderName || "Not assigned"}</Text>

      <View style={{ height: 12 }} />
      {!order.riderId || order.status === "pending" ? <AppButton title="Accept Order" onPress={onAccept} loading={loading} /> : null}
      {order.status === "accepted" ? (
        <>
          <View style={{ height: 10 }} />
          <AppButton title="Mark Picked" onPress={onPicked} loading={loading} variant="secondary" />
        </>
      ) : null}
      {(order.status === "picked" || order.status === "out_for_delivery") ? (
        <>
          <View style={{ height: 10 }} />
          <AppButton title="Mark Delivered" onPress={onDelivered} loading={loading} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    marginBottom: 12,
    shadowColor: "#0f172a",
    shadowOpacity: 0.05,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
    marginBottom: 10
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    color: "#111827"
  },
  status: {
    backgroundColor: "#fff1e8",
    color: "#ff6b00",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: "hidden",
    fontSize: 12,
    fontWeight: "800"
  },
  meta: {
    color: "#4b5563",
    marginTop: 3
  }
});
