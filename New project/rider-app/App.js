import React from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { RiderProvider, useRiderApp } from "./src/context/RiderContext";
import RiderLoginScreen from "./src/screens/RiderLoginScreen";
import RiderScreen from "./src/screens/RiderScreen";

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#ffffff",
    primary: "#ff6b00"
  }
};

function RootNavigator() {
  const { rider, isReady } = useRiderApp();

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#ffffff" }}>
        <ActivityIndicator size="large" color="#ff6b00" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {rider ? <Stack.Screen name="RiderScreen" component={RiderScreen} /> : <Stack.Screen name="Login" component={RiderLoginScreen} />}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <RiderProvider>
      <RootNavigator />
    </RiderProvider>
  );
}
