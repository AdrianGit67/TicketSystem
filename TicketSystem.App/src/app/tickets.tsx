import { API_URL, ApiResult, UserTicket } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { colors } from "@/constants/theme";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Platform, Pressable, StyleSheet, Text, View } from "react-native";

function rowLetter(rowNumber: number) {
    return String.fromCharCode(64 + rowNumber);
}
function confirmReturn(): Promise<boolean> {
    if (Platform.OS === "web") {
        return Promise.resolve(window.confirm("Czy na pewno chcesz zwrócić bilet?"));
    }
    return new Promise((resolve) => {
        Alert.alert(
            "Zwrot biletu",
            "Czy na pewno chcesz zwrócić bilet?",
            [
                { text: "Anuluj", style: "cancel", onPress: () => resolve(false) },
                { text: "Zwróć", style: "destructive", onPress: () => resolve(true) },
            ],
            { cancelable: true, onDismiss: () => resolve(false) }
        );
    });
}


export default function MyTicketsScreen() {
    const [tickets, setTickets] = useState<UserTicket[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const { token } = useAuth();

    async function loadTickets() {
        if (!token) {
            setLoading(false);
            return;
        }
        try {
            const ticketsResponse = await fetch(`${API_URL}/users/me/tickets`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            if (ticketsResponse.status === 401) {
                setError("Zaloguj się jako klient");
                return;
            }
            if (ticketsResponse.status === 403) {
                setError("Zaloguj się jako klient");
                return;
            }
            const ticketsResult: ApiResult<UserTicket[]> = await ticketsResponse.json();
            if (!ticketsResult.success || !ticketsResult.data) {
                setError("Nie masz jeszcze biletów");
                return;
            }
            setTickets(ticketsResult.data);
        } catch {
            setError("Brak połączenia z API");
        } finally {
            setLoading(false);
        }
    }

    async function returnTicket(ticketId: string) {
        if (!(await confirmReturn())) return;
        try {
            const cancelResponse = await fetch(`${API_URL}/tickets/${ticketId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            if (cancelResponse.status === 401 || cancelResponse.status === 403) {
                alert("Zaloguj się ponownie jako klient")
                return;
            }
            const cancelResult: ApiResult<boolean> = await cancelResponse.json();
            if (!cancelResult.success) {
                alert(cancelResult.message)
                return;
            }
            setTickets(tickets.filter((t) => t.ticketId !== ticketId))
        } catch {
            alert("Brak połączenia z API");
        }
    }

    useEffect(() => {
        loadTickets();
    }, [token]);
    if (loading) {
        return <ActivityIndicator style={{ marginTop: 40 }} size="large" />;
    }
    if (!token) {
        return <Text style={styles.message}>Zaloguj się</Text>;
    }
    if (error) {
        return <Text style={styles.message}>{error}</Text>;
    }
    return (
        <FlatList
            data={tickets}
            keyExtractor={(ticket) => ticket.ticketId}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => {
                const date = new Date(item.startTime);
                const past = date < new Date();
                return (
                    <View style={[styles.card, past && styles.cardPast]}>
                        <View style={styles.dateBox}>
                            <Text style={styles.dateDay}>{date.getDate()}</Text>
                            <Text style={styles.dateMonth}>{date.toLocaleDateString("pl-PL", { month: "short" })}</Text>
                        </View>

                        <View style={styles.info}>
                            <Text style={styles.title} numberOfLines={1}>{item.movieTitle}</Text>
                            <Text style={styles.text}>
                                {date.toLocaleDateString("pl-PL", { weekday: "long" })},{" "}
                                {date.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })} · {item.hallName}
                            </Text>
                            <View style={styles.seatChip}>
                                <Text style={styles.seatText}>
                                    Rząd {rowLetter(item.rowNumber)} · Miejsce {item.seatNumber}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.actions}>
                            {!past && (
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={`Zwróć bilet na ${item.movieTitle}`}
                                    hitSlop={8}
                                    onPress={() => returnTicket(item.ticketId)}
                                    style={({ pressed }) => [styles.returnButton, pressed && styles.returnButtonPressed]}
                                >
                                    <Text style={styles.returnText}>✕</Text>
                                </Pressable>
                            )}
                        </View>
                    </View>
                );
            }}
        />
    );
}
const styles = StyleSheet.create({
    list: { padding: 16, gap: 12 },
    card: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 12,
        borderRadius: 12,
        backgroundColor: colors.background,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
    },
    cardPast: { opacity: 0.5 },
    dateBox: {
        width: 56,
        paddingVertical: 8,
        borderRadius: 8,
        alignItems: "center",
        backgroundColor: colors.primary,
    },
    dateDay: { fontSize: 22, fontWeight: "800", color: colors.onPrimary },
    dateMonth: { fontSize: 12, fontWeight: "600", color: colors.onPrimary, textTransform: "uppercase" },
    info: { flex: 1, gap: 4 },
    title: { fontSize: 17, fontWeight: "bold", color: colors.primary },
    text: { fontSize: 13, color: colors.text },
    seatChip: {
        alignSelf: "flex-start",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    seatText: { fontSize: 12, fontWeight: "600", color: colors.primary },
    actions: { width: 44, alignItems: "center", justifyContent: "center" },
    message: { marginTop: 40, textAlign: "center", color: colors.text },
    returnButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.danger,
        alignItems: "center",
        justifyContent: "center",
    },
    returnButtonPressed: { backgroundColor: colors.danger },
    returnText: { fontSize: 16, fontWeight: "700", color: colors.danger },
});