import { AuthProvider, useAuth } from "@/auth/AuthContext";
import { colors } from "@/constants/theme";
import * as Notifications from "expo-notifications";
import { Stack, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

function AuthButton() {
  const { username, roles, login, logout } = useAuth();
  const isAdmin = roles.includes("admin");
  const [menuOpen, setMenuOpen] = useState(false);
  const insets = useSafeAreaInsets();

  if (!username) {
    return (
      <Pressable accessibilityRole="button" hitSlop={8} onPress={login}>
        <Text style={{ color: colors.onPrimary, fontWeight: "600" }}>Zaloguj</Text>
      </Pressable>
    );
  }

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`Menu konta ${username}`} hitSlop={8} onPress={() => setMenuOpen(true)}>
        <Text style={{ color: colors.onPrimary, fontWeight: "600" }}>{username} ▾</Text>
      </Pressable>

      <Modal transparent visible={menuOpen} animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setMenuOpen(false)}>
          <View style={[styles.menu, { marginTop: insets.top + 56 }]}>
            {!isAdmin && (
              <Pressable
                accessibilityRole="button"
                style={styles.menuItem}
                onPress={() => {
                  setMenuOpen(false);
                  router.push("/tickets");
                }}
              >
                <Text style={styles.menuItemText}>Moje bilety</Text>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              style={styles.menuItem}
              onPress={() => {
                setMenuOpen(false);
                logout();
              }}
            >
              <Text style={styles.menuText}>Wyloguj</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          title: "Absolutne Kino",
          headerTitle: () => (
            <Text accessibilityLabel="Absolutne Kino" style={{ color: colors.onPrimary, fontSize: 28, fontWeight: "800" }}>
              Abs☆lutne Kino
            </Text>
          ),
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.onPrimary,
          headerBackButtonDisplayMode: "minimal",
          contentStyle: { backgroundColor: colors.background },
          headerRight: () => <AuthButton />
        }}
      />
    </AuthProvider>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: "flex-end", paddingRight: 12 },
  menu: {
    minWidth: 160,
    borderRadius: 10,
    backgroundColor: colors.background,
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
  },
  menuItem: { paddingVertical: 12, paddingHorizontal: 16, alignItems: "center" },
  menuText: { fontSize: 16, fontWeight: "600", color: colors.danger },
  menuItemText: { fontSize: 16, fontWeight: "600", color: colors.text },
});