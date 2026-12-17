import { API_URL, ApiResult, Seat, SeatMap } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { colors, page, regularWeight } from "@/constants/theme";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";


function rowLetter(rowNumber: number) {
    return String.fromCharCode(64 + rowNumber);
}
function seatLabel(seatKey: string) {
    const [row, seat] = seatKey.split("-");
    return `${rowLetter(Number(row))}${seat}`;
}

export default function SeatMapScreen() {
    const { id, title, startTime, ticketPrice, day, hall } = useLocalSearchParams<{
        id: string;
        title: string;
        startTime: string;
        ticketPrice: string;
        day: string;
        hall: string
    }>();
    const { token, login } = useAuth();
    const [seatMap, setSeatMap] = useState<SeatMap | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selected, setSelected] = useState<string[]>([]);
    async function loadSeat() {
        try {
            const seatMapResponse = await fetch(`${API_URL}/showtimes/${id}/seats`);
            if (seatMapResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
            }
            const seatMapResult: ApiResult<SeatMap> = await seatMapResponse.json();
            if (!seatMapResult.success || !seatMapResult.data) {
                setError(seatMapResult.message);
                return;
            }
            setSeatMap(seatMapResult.data);
        } catch {
            setError("Brak połączenia z API");
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        loadSeat();
    }, [id]);
    function toggleSeat(key: string) {
        if (selected.includes(key)) setSelected(selected.filter((k) => k !== key));
        else setSelected(selected.concat(key));
    }
    async function handleBuy() {
        if (!token) {
            login();
            return;
        }
        const seats = selected.map((key) => {
            const [row, seat] = key.split("-");
            return { rowNumber: Number(row), seatNumber: Number(seat) };
        });
        try {
            const response = await fetch(`${API_URL}/showtimes/${id}/tickets`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ seatsToReserve: seats }),
            });
            if (response.status === 401) {
                login();
                return;
            }
            if (response.status === 403) {
                alert("To konto nie może kupować biletów");
                return;
            }
            if (response.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
            }
            const result: ApiResult<boolean> = await response.json();
            alert(result.message);
            if (result.success) setSelected([]);
            loadSeat();
        } catch {
            alert("Brak połączenia z API");
        }
    }
    if (loading) {
        return <ActivityIndicator style={{ marginTop: 40 }} size="large" />;
    }
    if (error || !seatMap) {
        return <Text style={{ marginTop: 40, textAlign: "center" }}>{error ?? "Nie znaleziono miejsc"}</Text>;
    }
    const rows: Seat[][] = [];
    for (const seat of seatMap.tickets) {
        const indeks = seat.rowNumber - 1;
        if (rows[indeks] === undefined) rows[indeks] = [];
        rows[indeks].push(seat);
    }
    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.info}>
                <Text style={styles.title}>{title} · {day} · {startTime}</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={Platform.OS === "web"} contentContainerStyle={styles.hallScroll}>
                <View style={styles.hall}>
                    <View style={styles.screenWrapper}>
                        <View style={styles.screen} />
                        <Text style={styles.screenText}>{hall}</Text>
                    </View>

                    {rows.map((row, index) => (
                        <View key={index} style={styles.row}>
                            <Text style={styles.rowNumber}>{rowLetter(row[0].rowNumber)}</Text>
                            {row.map((seat) => {
                                const taken = seat.status !== "Available";
                                const key = `${seat.rowNumber}-${seat.seatNumber}`;
                                const isSelected = selected.includes(key);
                                return (
                                    <Pressable
                                        key={key}
                                        accessibilityLabel={`Rząd ${rowLetter(seat.rowNumber)}, miejsce ${seat.seatNumber}, ${taken ? "zajęte" : "wolne"}`}
                                        onPress={() => toggleSeat(`${seat.rowNumber}-${seat.seatNumber}`)}
                                        disabled={taken}
                                        hitSlop={4}
                                        style={[styles.seat, taken ? styles.seatTaken : styles.seatAvailable, isSelected && styles.seatSelected]}
                                    >
                                        <Text style={[styles.seatNumber, isSelected && styles.seatNumberSelected]}>{seat.seatNumber}</Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    ))}
                </View>
            </ScrollView>
            <View style={styles.summary}>
                <Text style={styles.summaryText}>
                    {selected.length === 0 ? "Wybierz miejsca na mapie" : `Miejsca: ${selected.map(seatLabel).join(", ")}`}
                </Text>
                <Text style={styles.summaryText}>
                    Suma: {(selected.length * Number(ticketPrice)).toLocaleString("pl-PL", { style: "currency", currency: "PLN" })}
                </Text>
                <Pressable
                    accessibilityRole="button"
                    disabled={selected.length === 0}
                    onPress={handleBuy}
                    style={[styles.button, selected.length === 0 && styles.buttonDisabled]}
                >
                    <Text style={styles.buttonText}>
                        {token ? `Kup bilety (${selected.length})` : "Zaloguj się, aby kupić"}
                    </Text>
                </Pressable>
            </View>
        </ScrollView>
    );

}
const styles = StyleSheet.create({
    container: { ...page, paddingVertical: 16, gap: 16 },
    info: {
        marginHorizontal: 16,
        padding: 16,
        gap: 4,
        borderRadius: 12,
        backgroundColor: colors.background,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
        alignItems: "center",
    },
    title: { fontSize: 22, fontWeight: "bold", color: colors.primary, textAlign: "center" },
    // flexGrow + center: wąska sala stoi na środku, a szersza od ekranu po prostu się przewija.
    hallScroll: { flexGrow: 1, justifyContent: "center", paddingBottom: Platform.OS === "web" ? 10 : 0 },
    hall: { gap: 4, paddingHorizontal: 16 },
    screenWrapper: { marginLeft: 20, marginBottom: 16, alignItems: "center" },
    screenText: { fontWeight: regularWeight, marginTop: 4, fontSize: 12, letterSpacing: 2, color: colors.text, opacity: 0.6 },
    row: { flexDirection: "row", alignItems: "center", gap: 4 },
    rowNumber: { width: 16, textAlign: "center", fontWeight: "600", color: colors.text },
    seat: {
        width: 22,
        height: 22,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: colors.primary,
        backgroundColor: colors.background,
        alignItems: "center",
        justifyContent: "center"
    },
    seatTaken: { backgroundColor: colors.border, borderColor: colors.border },
    seatAvailable: { backgroundColor: colors.accept, borderColor: colors.border },
    seatSelected: { backgroundColor: colors.primary, borderColor: colors.border },
    screen: {
        alignSelf: "stretch",
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.primary,
    },
    summary: {
        marginHorizontal: 16,
        padding: 16,
        gap: 8,
        borderRadius: 12,
        backgroundColor: colors.background,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
        alignItems: "center",
    },
    summaryText: { fontWeight: regularWeight, fontSize: 16, color: colors.text, textAlign: "center" },
    button: { alignSelf: "stretch", marginTop: 8, paddingVertical: 14, borderRadius: 10, alignItems: "center", backgroundColor: colors.primary },
    buttonDisabled: { opacity: 0.4 },
    buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: "bold" },
    seatNumber: { fontSize: 10, color: colors.text, fontWeight: "800" },
    seatNumberSelected: { color: colors.onPrimary },
});