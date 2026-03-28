import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

export default function AppButton({ title, onPress, loading = false, variant = "primary" }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={[styles.button, variant === "secondary" && styles.secondary, loading && styles.disabled]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "secondary" ? "#ff6b00" : "#ffffff"} />
      ) : (
        <Text style={[styles.text, variant === "secondary" && styles.secondaryText]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#ff6b00",
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: "center"
  },
  secondary: {
    backgroundColor: "#fff1e8"
  },
  disabled: {
    opacity: 0.7
  },
  text: {
    color: "#ffffff",
    fontWeight: "800"
  },
  secondaryText: {
    color: "#ff6b00"
  }
});
