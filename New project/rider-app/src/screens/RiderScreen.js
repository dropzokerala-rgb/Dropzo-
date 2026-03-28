import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { fetchOrders, updateOrder } from "../api";
import AppButton from "../components/AppButton";
import EmptyState from "../components/EmptyState";
import RiderOrderCard from "../components/RiderOrderCard";
import { useRiderApp } from "../context/RiderContext";
import { logoutRider } from "../firebaseApi";

export default function RiderScreen() {
  const { rider, backendUrl } = useRiderApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeOrderId, setActiveOrderId] = useState("");

  async function loadOrders(showLoader = false) {
    try {
      if (showLoader) {
        setLoading(true);
      }

      const data = await fetchOrders(backendUrl);
      const visibleOrders = data.orders.filter(
        (order) => order.status !== "delivered" && (!order.riderId || order.riderId === rider.id)
      );
      setOrders(visibleOrders);
    } catch (error) {
      Alert.alert("Unable to fetch orders", `${error.message}\n\nUpdate the backend URL if this device is using your computer over LAN.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders(true);
    const intervalId = setInterval(() => loadOrders(false), 5000);
    return () => clearInterval(intervalId);
  }, [backendUrl, rider.id]);

  async function handleUpdate(order, status) {
    try {
      setActiveOrderId(order.id);
      await updateOrder(backendUrl, order.id, {
        status,
        riderId: rider.id,
        riderName: rider.name,
        riderPhone: rider.phone
      });
      loadOrders(false);
    } catch (error) {
      Alert.alert("Update failed", error.message);
    } finally {
      setActiveOrderId("");
    }
  }

  async function handleLogout() {
    await logoutRider();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Hello {rider.name}</Text>
            <Text style={styles.subtitle}>Live rider dashboard with auto-refresh every 5 seconds.</Text>
          </View>
          <View style={{ width: 100 }}>
            <AppButton title="Log Out" onPress={handleLogout} variant="secondary" />
          </View>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightTitle}>Backend</Text>
          <Text style={styles.highlightValue}>{backendUrl}</Text>
        </View>

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#ff6b00" />
          </View>
        ) : orders.length === 0 ? (
          <EmptyState title="No active orders" subtitle="New pending orders will appear here automatically." />
        ) : (
          orders.map((order) => (
            <RiderOrderCard
              key={order.id}
              order={order}
              loading={activeOrderId === order.id}
              onAccept={() => handleUpdate(order, "accepted")}
              onPicked={() => handleUpdate(order, "picked")}
              onDelivered={() => handleUpdate(order, "delivered")}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#ffffff"
  },
  container: {
    padding: 18
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginBottom: 16
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#111827"
  },
  subtitle: {
    color: "#6b7280",
    marginTop: 6,
    maxWidth: 230
  },
  highlight: {
    backgroundColor: "#fff7f2",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16
  },
  highlightTitle: {
    color: "#6b7280",
    marginBottom: 4
  },
  highlightValue: {
    color: "#ff6b00",
    fontWeight: "800"
  },
  loader: {
    paddingTop: 80
  }
});
