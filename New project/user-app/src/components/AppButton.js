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
        <Text style={[styles.label, variant === "secondary" && styles.secondaryLabel]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#ff6b00",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  secondary: {
    backgroundColor: "#fff1e8"
  },
  disabled: {
    opacity: 0.7
  },
  label: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 15
  },
  secondaryLabel: {
    color: "#ff6b00"
  }
});
