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
          title: "Absolutne Kino" ,
          headerTitle: () => (
            <Text accessibilityLabel="Absolutne Kino" style={{ color: colors.onPrimary, fontSize: 28, fontWeight: "800" }}>
              Abs☆lutne Kino
            </Text>
          ),
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.onPrimary,
          headerBackButtonDisplayMode: "minimal",
          contentStyle: { backgroundColor: colors.background },
          headerRight: () => (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => alert("Logowanie wkrótce")}>
              <Text style={{ color: colors.green, fontWeight: "600"}}>Zaloguj</Text>
            </Pressable>
          ),
        }}
      />
    </>
  );
}