import { colors } from "@/constants/theme";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, Text } from "react-native";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          title: "Absolutne Kino",
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.onPrimary,
          headerTitleStyle: { fontWeight: "bold" },
          headerBackButtonDisplayMode: "minimal",
          contentStyle: { backgroundColor: colors.background },
          headerRight: () => (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => alert("Logowanie wkrótce")}>
              <Text style={{ color: colors.onPrimary, fontWeight: "600" }}>Zaloguj</Text>
            </Pressable>
          ),
        }}
      />
    </>
  );
}