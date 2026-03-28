import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

export default function FormField({ label, value, onChangeText, placeholder, multiline = false, keyboardType = "default" }) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        keyboardType={keyboardType}
        style={[styles.input, multiline && styles.textarea]}
        placeholderTextColor="#9ca3af"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14
  },
  label: {
    color: "#111827",
    fontWeight: "700",
    marginBottom: 6
  },
  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15
  },
  textarea: {
    minHeight: 96,
    textAlignVertical: "top"
  }
});
