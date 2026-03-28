import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

function formatStatus(status) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function OrderCard({ order, onPress }) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <Text style={styles.title}>{order.itemName}</Text>
        <Text style={styles.status}>{formatStatus(order.status)}</Text>
      </View>
      <Text style={styles.meta}>Shop: {order.shopPreference}</Text>
      <Text style={styles.meta}>Address: {order.deliveryAddress}</Text>
      <Text style={styles.meta}>Fee: Rs. {order.estimatedFee}</Text>
      <Text style={styles.meta}>Rider: {order.riderName || "Waiting for assignment"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    padding: 16,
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
    alignItems: "center",
    gap: 12,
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
    fontWeight: "700",
    fontSize: 12
  },
  meta: {
    color: "#4b5563",
    marginTop: 3
  }
});
