import { API_URL, ApiResult, Hall, Movie, ShowtimeDetails } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { colors, page, PressState, regularWeight } from "@/constants/theme";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function AdminScreen() {
    const { username } = useAuth();
    const [error, setError] = useState<string | null>(null);
    const [moviesCount, setMoviesCount] = useState<number | null>(null);
    const [hallsCount, setHallsCount] = useState<number | null>(null);
    const [showtimes, setShowtimes] = useState<ShowtimeDetails[] | null>(null);

    useFocusEffect(
        useCallback(() => {
            setError(null);

            async function loadCinemaDetails() {
                try {
                    const [moviesResponse, hallsResponse, showtimesResponse] = await Promise.all([  
                        fetch(`${API_URL}/movies`),
                        fetch(`${API_URL}/halls`),
                        fetch(`${API_URL}/showtimes`)
                    ]);
                    const moviesResult: ApiResult<Movie[]> = await moviesResponse.json();
                    const hallsResult: ApiResult<Hall[]> = await hallsResponse.json();
                    const showtimesResult: ApiResult<ShowtimeDetails[]> = await showtimesResponse.json();
                    const list = showtimesResult.data ?? [];
                    list.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                    setMoviesCount(moviesResult.data?.length ?? 0);
                    setHallsCount(hallsResult.data?.length ?? 0);
                    setShowtimes(list);
                } catch {
                    setError("Brak połączenia z API");
                }
            }
            loadCinemaDetails();
        }, [])
    );


    const today = new Date().toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
    const hour = new Date().getHours();
    const showtimesCounter = showtimes?.length;
    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.welcome}>
                <Text style={styles.welcomeLabel}>Panel Administratora</Text>
                <Text style={styles.welcomeTitle}>{hour >= 6 && hour <= 18 ? `Dzień dobry, ${username}` : `Dobry wieczór, ${username}`}</Text>
                <Text style={styles.welcomeDate}>{today}</Text>
            </View>
            <View style={styles.stats}>
                <View style={styles.statBox}>
                    <Text style={styles.statValue}>{moviesCount ?? "-"}</Text>
                    {error && <Text>{error}</Text>}
                    <Text style={styles.statLabel}>Filmy</Text>
                </View>
                <View style={styles.statBox}>
                    <Text style={styles.statValue}>{hallsCount ?? "-"}</Text>
                    {error && <Text>{error}</Text>}
                    <Text style={styles.statLabel}>Sale</Text>
                </View>
                <View style={styles.statBox}>
                    <Text style={styles.statValue}>{showtimesCounter ?? "-"}</Text>
                    {error && <Text>{error}</Text>}
                    <Text style={styles.statLabel}>Seanse dziś</Text>
                </View>
            </View>
            <View style={styles.grid}>
                <Pressable
                    style={({ pressed, hovered }: PressState) => [styles.tile, hovered && styles.tileHovered, pressed && styles.tilePressed]}
                    accessibilityRole="button"
                    accessibilityLabel="Sale, dodaj nową salę"
                    onPress={() => router.push({ pathname: "/admin/halls" })}
                >
                    <Text style={styles.tileIcon}>🏛️</Text>
                    <Text style={styles.tileTitle}>Sale</Text>
                    <Text style={styles.tileText}>Dodaj nową salę</Text>
                </Pressable>
                <Pressable
                    style={({ pressed, hovered }: PressState) => [styles.tile, hovered && styles.tileHovered, pressed && styles.tilePressed]}
                    accessibilityRole="button"
                    accessibilityLabel="Filmy, dodaj nowy film"
                    onPress={() => router.push({ pathname: "/admin/movies" })}
                >
                    <Text style={styles.tileIcon}>🎬</Text>
                    <Text style={styles.tileTitle}>Filmy</Text>
                    <Text style={styles.tileText}>Dodaj, edytuj, usuń</Text>
                </Pressable>
                <Pressable
                    style={({ pressed, hovered }: PressState) => [styles.tile, hovered && styles.tileHovered, pressed && styles.tilePressed]}
                    accessibilityRole="button"
                    accessibilityLabel="Seanse, dodaj nowy seans"
                    onPress={() => router.push({ pathname: "/admin/showtimes" })}
                >
                    <Text style={styles.tileIcon}>🕒</Text>
                    <Text style={styles.tileTitle}>Seanse</Text>
                    <Text style={styles.tileText}>Zaplanuj seans</Text>
                </Pressable>
                <Pressable
                    style={({ pressed, hovered }: PressState) => [styles.tile, hovered && styles.tileHovered, pressed && styles.tilePressed]}
                    accessibilityRole="button"
                    accessibilityLabel="Przekierowanie do widoku klienta"
                    onPress={() => router.push({ pathname: "/", params: { preview: "1" } })}
                >
                    <Text style={styles.tileIcon}>🎟️</Text>
                    <Text style={styles.tileTitle}>Repertuar</Text>
                    <Text style={styles.tileText}>Widok klienta</Text>
                </Pressable>
            </View>
            <Text style={styles.sectionTitle}>Dzisiejsze seanse</Text>
            <View style={styles.showtimeCard}>
                {showtimes === null ? (
                    <Text style={styles.emptyText}>Wczytywanie…</Text>
                ) : showtimes.length === 0 ? (
                    <Text style={styles.emptyText}>Brak seansów na dziś</Text>
                ) : (
                    showtimes.map((show) => (
                        <View key={show.id} style={styles.showtimeRow}>
                            <Text style={styles.showtimeTime}>
                                {new Date(show.startTime).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}
                            </Text>
                            <View style={styles.showtimeInfo}>
                                <Text style={styles.showtimeTitle} numberOfLines={1}>{show.title}</Text>
                                <Text style={styles.showtimeMeta}>
                                    {show.name} · {show.ticketPrice.toLocaleString("pl-PL", { style: "currency", currency: "PLN" })}
                                </Text>
                            </View>
                        </View>
                    ))
                )}
            </View>
        </ScrollView>

    )
}

const styles = StyleSheet.create({
    container: { ...page, padding: 16, gap: 16 },
    welcome: {
        padding: 20,
        gap: 4,
        borderRadius: 12,
        backgroundColor: colors.primary,
        boxShadow: "0 4px 12px rgba(0, 0, 128, 0.25)",
    },
    welcomeLabel: {
        fontSize: 12,
        fontWeight: "600",
        letterSpacing: 2,
        textTransform: "uppercase",
        color: colors.onPrimary,
        opacity: 0.7,
        marginBottom: 6,
    },
    welcomeTitle: { fontSize: 24, fontWeight: "bold", color: colors.onPrimary },
    welcomeDate: { fontWeight: regularWeight, fontSize: 15, color: colors.onPrimary, textTransform: "capitalize" },
    stats: { flexDirection: "row", gap: 12 },
    statBox: {
        flex: 1,
        paddingVertical: 14,
        alignItems: "center",
        gap: 2,
        borderRadius: 12,
        borderTopWidth: 4,
        borderTopColor: colors.primary,
        backgroundColor: colors.background,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
    },
    statValue: { fontSize: 28, fontWeight: "800", color: colors.primary },
    statLabel: { fontSize: 12, fontWeight: "600", color: colors.text, opacity: 0.7, textTransform: "uppercase", letterSpacing: 1 }, sectionTitle: { fontSize: 18, fontWeight: "bold", color: colors.text, marginTop: 8 },
    showtimeCard: {
        borderRadius: 12,
        backgroundColor: colors.background,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
        overflow: "hidden",
    },
    showtimeRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    showtimeTime: { width: 52, fontSize: 17, fontWeight: "800", color: colors.primary },
    showtimeInfo: { flex: 1, gap: 2 },
    showtimeTitle: { fontSize: 15, fontWeight: "600", color: colors.text },
    showtimeMeta: { fontWeight: regularWeight, fontSize: 13, color: colors.text, opacity: 0.7 },
    emptyText: { fontWeight: regularWeight, padding: 16, textAlign: "center", color: colors.text, opacity: 0.7 }, grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    tile: {
        flexGrow: 1,
        flexBasis: "40%",
        minHeight: 130,
        padding: 16,
        gap: 4,
        borderRadius: 12,
        backgroundColor: colors.background,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
    },
    tileHovered: { backgroundColor: colors.hover, boxShadow: "0 4px 14px rgba(0, 0, 128, 0.18)" },
    tilePressed: { opacity: 0.6 },
    tileIcon: { fontSize: 32, marginBottom: 8 },
    tileTitle: { fontSize: 17, fontWeight: "bold", color: colors.primary },
    tileText: { fontWeight: regularWeight, fontSize: 13, color: colors.text },
});