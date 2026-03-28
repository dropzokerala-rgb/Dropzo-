import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import FormField from "../components/FormField";
import { useApp } from "../context/AppContext";
import { ensureUserSession } from "../firebaseApi";

export default function LoginScreen() {
  const { setProfile } = useApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!name.trim() || !phone.trim()) {
      Alert.alert("Missing details", "Enter your name and phone number to continue.");
      return;
    }

    try {
      setLoading(true);
      const profile = await ensureUserSession({ name: name.trim(), phone: phone.trim(), role: "customer" });
      setProfile({
        name: profile.name,
        phone: profile.phone,
        role: profile.role
      });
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
            <Text style={styles.badge}>DROPZO</Text>
            <Text style={styles.title}>Everything to your door in minutes.</Text>
            <Text style={styles.subtitle}>
              Sign in with a simple Firebase-backed session and start placing real orders through your backend API.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Login</Text>
            <FormField label="Full name" value={name} onChangeText={setName} placeholder="Muhammed Nihal" />
            <FormField
              label="Phone number"
              value={phone}
              onChangeText={setPhone}
              placeholder="9876543210"
              keyboardType="phone-pad"
            />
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
    backgroundColor: "#ff6b00",
    borderRadius: 28,
    padding: 24,
    marginBottom: 18
  },
  badge: {
    color: "#ffe7d6",
    fontWeight: "800",
    marginBottom: 10,
    letterSpacing: 1.2
  },
  title: {
    color: "#ffffff",
    fontSize: 30,
    fontWeight: "900",
    lineHeight: 36,
    marginBottom: 10
  },
  subtitle: {
    color: "#fff4ed",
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
