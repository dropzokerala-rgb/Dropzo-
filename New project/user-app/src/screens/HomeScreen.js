import React, { useState } from "react";
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import FormField from "../components/FormField";
import { createOrder } from "../api";
import { useApp } from "../context/AppContext";

export default function HomeScreen() {
  const { user, backendUrl } = useApp();
  const [itemName, setItemName] = useState("");
  const [shopPreference, setShopPreference] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [loading, setLoading] = useState(false);

  async function handlePlaceOrder() {
    if (!itemName.trim() || !shopPreference.trim() || !deliveryAddress.trim()) {
      Alert.alert("Missing details", "Fill the item, shop, and delivery address.");
      return;
    }

    try {
      setLoading(true);
      await createOrder(backendUrl, {
        userId: user.id,
        customerName: user.name,
        customerPhone: user.phone,
        itemName: itemName.trim(),
        shopPreference: shopPreference.trim(),
        deliveryAddress: deliveryAddress.trim(),
        estimatedFee: 59
      });

      setItemName("");
      setShopPreference("");
      setDeliveryAddress("");
      Alert.alert("Order placed", "Your order has been sent to the Dropzo backend.");
    } catch (error) {
      Alert.alert("Unable to place order", `${error.message}\n\nTip: update Backend URL in Profile if using a physical phone.`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Welcome back</Text>
          <Text style={styles.title}>{user.name}</Text>
          <Text style={styles.subtitle}>Order groceries, essentials, and shop pickups with a real backend flow.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>New delivery request</Text>
          <FormField label="Item name" value={itemName} onChangeText={setItemName} placeholder="Milk, vegetables, medicine..." />
          <FormField label="Shop name" value={shopPreference} onChangeText={setShopPreference} placeholder="Fresh Mart or any nearby shop" />
          <FormField
            label="Delivery address"
            value={deliveryAddress}
            onChangeText={setDeliveryAddress}
            placeholder="Flat, street, landmark"
            multiline
          />

          <View style={styles.feeBox}>
            <Text style={styles.feeLabel}>Estimated delivery fee</Text>
            <Text style={styles.feeValue}>Rs. 59</Text>
          </View>

          <AppButton title="Place Order" onPress={handlePlaceOrder} loading={loading} />
        </View>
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
  hero: {
    backgroundColor: "#111827",
    borderRadius: 26,
    padding: 22,
    marginBottom: 18
  },
  eyebrow: {
    color: "#9ca3af",
    marginBottom: 8
  },
  title: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 8
  },
  subtitle: {
    color: "#d1d5db",
    lineHeight: 21
  },
  card: {
    backgroundColor: "#fff7f2",
    borderRadius: 24,
    padding: 18
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 14
  },
  feeBox: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16
  },
  feeLabel: {
    color: "#6b7280",
    marginBottom: 4
  },
  feeValue: {
    fontSize: 22,
    fontWeight: "900",
    color: "#ff6b00"
  }
});
