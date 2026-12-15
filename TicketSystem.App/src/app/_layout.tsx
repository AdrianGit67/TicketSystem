import { AuthProvider, useAuth } from "@/auth/AuthContext";
import { colors, page } from "@/constants/theme";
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
        <Text style={styles.accountText}>Zaloguj</Text>
      </Pressable>
    );
  }

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`Menu konta ${username}`} hitSlop={8} onPress={() => setMenuOpen(true)}>
        <Text style={styles.accountText}>{username} ▾</Text>
      </Pressable>

      <Modal transparent visible={menuOpen} animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setMenuOpen(false)}>
          <View style={styles.menuArea}>
          <View style={[styles.menu, { marginTop: insets.top + 56 }]}>
            {isAdmin && Platform.OS === "web" && (
              <Pressable
                accessibilityRole="button"
                style={styles.menuItem}
                onPress={() => {
                  setMenuOpen(false);
                  router.push("/admin");
                }}
              >
                <Text style={styles.menuItemText}>Panel administratora</Text>
              </Pressable>
            )}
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
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

function Brand() {
  return (
    <Text accessibilityLabel="Absolutne Kino" style={styles.brand} numberOfLines={1} adjustsFontSizeToFit>
      Abs☆lutne Kino
    </Text>
  );
}

function WebHeader({ canGoBack }: { canGoBack: boolean }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerInner}>
        {canGoBack && (
          <Pressable accessibilityRole="button" accessibilityLabel="Wstecz" hitSlop={8} onPress={() => router.back()}>
            <Text style={styles.headerBack}>←</Text>
          </Pressable>
        )}
        <Brand />
        <View style={styles.headerSpacer} />
        <AuthButton />
      </View>
    </View>
  );
}

function RootStack() {
  const { token, roles } = useAuth();
  return (
      <Stack
        screenOptions={{
          title: "Absolutne Kino",
          header: Platform.OS === "web" ? ({ back }) => <WebHeader canGoBack={!!back} /> : undefined,
          headerTitle: () => <Brand />,
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.onPrimary,
          headerBackButtonDisplayMode: "minimal",
          contentStyle: { backgroundColor: colors.background },
          headerRight: () => <AuthButton />
        }}
      >
        {/* Po wylogowaniu router sam zamyka te ekrany i wraca na stronę główną. */}
        <Stack.Protected guard={roles.includes("admin")}>
          <Stack.Screen name="admin/index" />
          <Stack.Screen name="admin/halls" />
          <Stack.Screen name="admin/movies" />
          <Stack.Screen name="admin/showtimes" />
        </Stack.Protected>
        <Stack.Protected guard={token !== null}>
          <Stack.Screen name="tickets" />
        </Stack.Protected>
      </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootStack />
    </AuthProvider>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1 },
  menuArea: { ...page, alignItems: "flex-end", paddingHorizontal: 12 },
  header: { backgroundColor: colors.primary },
  headerInner: { ...page, flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 16, paddingVertical: 12 },
  headerBack: { color: colors.onPrimary, fontSize: 24, fontWeight: "600" },
  headerSpacer: { flex: 1 },
  // Na telefonie pasek jest wąski (plus strzałka wstecz), więc logo i nazwa konta są mniejsze niż na webie.
  brand: { color: colors.onPrimary, fontSize: Platform.OS === "web" ? 34 : 22, fontWeight: "800" },
  accountText: { color: colors.onPrimary, fontSize: Platform.OS === "web" ? 18 : 15, fontWeight: "600" },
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