import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import FormField from "../components/FormField";
import { useRiderApp } from "../context/RiderContext";
import { ensureRiderSession } from "../firebaseApi";

export default function RiderLoginScreen() {
  const { setProfile, setBackendUrl, backendUrl } = useRiderApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [apiUrl, setApiUrl] = useState(backendUrl);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!name.trim() || !phone.trim()) {
      Alert.alert("Missing details", "Enter rider name and phone number.");
      return;
    }

    try {
      setLoading(true);
      const rider = await ensureRiderSession({ name: name.trim(), phone: phone.trim(), role: "rider" });
      setProfile({
        name: rider.name,
        phone: rider.phone,
        role: rider.role
      });
      setBackendUrl(apiUrl.trim());
    } catch (error) {
      Alert.alert("Login failed", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.hero}>
            <Text style={styles.badge}>DROPZO RIDER</Text>
            <Text style={styles.title}>Delivery operations in one fast lane.</Text>
            <Text style={styles.subtitle}>Firebase signs the rider in, and the backend API supplies live orders.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Rider Login</Text>
            <FormField label="Rider name" value={name} onChangeText={setName} placeholder="Ravi" />
            <FormField label="Phone number" value={phone} onChangeText={setPhone} placeholder="9000000001" keyboardType="phone-pad" />
            <FormField label="Backend URL" value={apiUrl} onChangeText={setApiUrl} placeholder="http://192.168.1.10:5050" />
            <AppButton title="Continue" onPress={handleLogin} loading={loading} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#ffffff"
  },
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: "center"
  },
  hero: {
    backgroundColor: "#111827",
    borderRadius: 28,
    padding: 24,
    marginBottom: 18
  },
  badge: {
    color: "#d1d5db",
    fontWeight: "800",
    marginBottom: 10
  },
  title: {
    color: "#ffffff",
    fontSize: 30,
    fontWeight: "900",
    lineHeight: 36,
    marginBottom: 10
  },
  subtitle: {
    color: "#d1d5db",
    lineHeight: 22
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#f1f5f9"
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 14
  }
});
