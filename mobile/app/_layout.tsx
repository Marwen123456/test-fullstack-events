import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "@/providers/auth-provider";

function NavigationShell() {
  const { isReady } = useAuth();

  if (!isReady) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#c55d2d" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#f6efe2" },
          headerTintColor: "#1f2235",
          contentStyle: { backgroundColor: "#f6efe2" },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Evenements" }} />
        <Stack.Screen name="sign-in" options={{ title: "Connexion" }} />
        <Stack.Screen name="sign-up" options={{ title: "Inscription" }} />
        <Stack.Screen name="events/[id]" options={{ title: "Detail evenement" }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationShell />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f6efe2",
  },
});
