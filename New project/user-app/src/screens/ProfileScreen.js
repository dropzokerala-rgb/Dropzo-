import React, { useEffect, useState } from "react";
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import FormField from "../components/FormField";
import { useApp } from "../context/AppContext";
import { logoutUser, updateUserProfile } from "../firebaseApi";

export default function ProfileScreen() {
  const { user, backendUrl, setBackendUrl, setProfile } = useApp();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [apiUrl, setApiUrl] = useState(backendUrl);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user.name);
    setPhone(user.phone);
    setApiUrl(backendUrl);
  }, [backendUrl, user.name, user.phone]);

  async function handleSave() {
    try {
      setSaving(true);
      const updatedProfile = await updateUserProfile(user.id, {
        name: name.trim(),
        phone: phone.trim(),
        role: "customer"
      });

      setProfile(updatedProfile);
      setBackendUrl(apiUrl.trim());
      Alert.alert("Saved", "Profile and backend settings updated.");
    } catch (error) {
      Alert.alert("Unable to save", error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logoutUser();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.title}>Profile & Settings</Text>
          <Text style={styles.subtitle}>Use your computer's local IP instead of localhost when testing on a real Android phone.</Text>
        </View>

        <View style={styles.card}>
          <FormField label="Name" value={name} onChangeText={setName} placeholder="Your name" />
          <FormField label="Phone" value={phone} onChangeText={setPhone} placeholder="9876543210" keyboardType="phone-pad" />
          <FormField
            label="Backend URL"
            value={apiUrl}
            onChangeText={setApiUrl}
            placeholder="http://192.168.1.10:5050"
          />
          <AppButton title="Save Changes" onPress={handleSave} loading={saving} />
          <View style={{ height: 12 }} />
          <AppButton title="Log Out" onPress={handleLogout} variant="secondary" />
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
    lineHeight: 20
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "#f1f5f9"
  }
});
