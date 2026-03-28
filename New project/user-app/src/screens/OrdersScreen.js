import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { fetchOrders } from "../api";
import AppButton from "../components/AppButton";
import EmptyState from "../components/EmptyState";
import OrderCard from "../components/OrderCard";
import { useApp } from "../context/AppContext";

export default function OrdersScreen() {
  const { user, backendUrl } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadOrders(showLoader = false) {
    try {
      if (showLoader) {
        setLoading(true);
      }

      const data = await fetchOrders(backendUrl, { userId: user.id });
      setOrders(data.orders);
    } catch (error) {
      Alert.alert("Unable to fetch orders", `${error.message}\n\nCheck your backend URL in Profile if needed.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders(true);
    const intervalId = setInterval(() => loadOrders(false), 5000);
    return () => clearInterval(intervalId);
  }, [backendUrl, user.id]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Your Orders</Text>
            <Text style={styles.subtitle}>Auto-refreshing every 5 seconds for live startup-like tracking.</Text>
          </View>
          <View style={{ width: 110 }}>
            <AppButton title="Refresh" onPress={() => loadOrders(true)} variant="secondary" />
          </View>
        </View>

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#ff6b00" />
          </View>
        ) : orders.length === 0 ? (
          <EmptyState title="No orders yet" subtitle="Place your first order from the Home tab and it will appear here." />
        ) : (
          orders.map((order) => <OrderCard key={order.id} order={order} />)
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
    marginBottom: 18
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#111827"
  },
  subtitle: {
    color: "#6b7280",
    marginTop: 6,
    maxWidth: 220
  },
  loader: {
    paddingTop: 80
  }
});
