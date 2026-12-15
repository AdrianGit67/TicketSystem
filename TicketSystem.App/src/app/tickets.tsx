import { API_URL, ApiResult, UserTicket } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { colors, page, regularWeight } from "@/constants/theme";
import * as Notifications from "expo-notifications";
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
async function cancelReminder(ticketId: string) {
    if (Platform.OS === "web") return;
    const notifications = await Notifications.getAllScheduledNotificationsAsync();
    const deletedReminds = notifications.filter((n) => n.content.data?.ticketId === ticketId);
    for (const n of deletedReminds) {
        await Notifications.cancelScheduledNotificationAsync(n.identifier)
    }
}



const REMINDER_MINUTES = 60;

export default function MyTicketsScreen() {
    const [tickets, setTickets] = useState<UserTicket[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reminded, setReminded] = useState<string[]>([]);
    const [showFutureTickets, setShowFutureTickets] = useState<boolean>(true);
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
            if (ticketsResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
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
            if (cancelResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
            }
            const cancelResult: ApiResult<boolean> = await cancelResponse.json();
            if (!cancelResult.success) {
                alert(cancelResult.message)
                return;
            }
            setTickets(tickets.filter((t) => t.ticketId !== ticketId))
            try {
                await cancelReminder(ticketId);
                setReminded(reminded.filter((d) => d !== ticketId))
            } catch {
                console.warn(`Błąd przy usuwaniu powiadomienia biletu ${ticketId}`);
            }

        } catch {
            alert("Brak połączenia z API");
        }
    }

    async function remindMe(ticket: UserTicket) {
        try {
            if (!((await Notifications.requestPermissionsAsync()).granted)) {
                alert("Nie udzielono pozwolenia, opcje można zmienić w ustawieniach");
                return;
            }
            const showtimeStart = new Date(ticket.startTime).getTime();
            const notificationTime = new Date(showtimeStart - REMINDER_MINUTES * 60 * 1000);
            if (new Date() > notificationTime) {
                alert("Seans zaczyna się za mniej niż godzinę");
                return;
            }
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: `Abs☆lutne Kino - ${ticket.movieTitle}`,
                    body: `Za ${REMINDER_MINUTES} minut · ${ticket.hallName} · Rząd ${rowLetter(ticket.rowNumber)}, miejsce ${ticket.seatNumber}`,
                    data: { ticketId: ticket.ticketId }
                },
                trigger: {
                    // type: Notifications.SchedulableTriggerInputTypes.DATE,
                    type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                    // date: notificationTime
                    seconds: 30
                }
            });
            setReminded(reminded.concat(ticket.ticketId));
            alert(`Przypomnimy ci o ${notificationTime.toLocaleDateString("pl-PL", { hour: "2-digit", minute: "2-digit" })}`);
        } catch {
            alert("Nie udało się ustawić powiadomienia")
        }
    }
    async function loadReminders() {
        if (Platform.OS === "web") return;
        const notifications = await Notifications.getAllScheduledNotificationsAsync();
        const remindersIds = notifications.map((n) => n.content.data?.ticketId as string);
        setReminded(remindersIds);
    }


    useEffect(() => {
        loadTickets();
        loadReminders();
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
    const today = new Date();
    const futureTickets = tickets.filter((t) => new Date(t.startTime) > today)
    const pastTickets = tickets.filter((t) => new Date(t.startTime) < today)

    return (
        <FlatList
            data={showFutureTickets ? futureTickets : pastTickets}
            ListEmptyComponent={
                <Text style={styles.message}>{showFutureTickets ? "Brak nadchodzących biletów" : "Brak przeszłych biletów"}</Text>
            }
            keyExtractor={(ticket) => ticket.ticketId}
            contentContainerStyle={styles.list}
            ListHeaderComponent={
                <View style={styles.ticketFilterBar}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: showFutureTickets }}
                        onPress={() => setShowFutureTickets(true)}
                        style={[styles.filterButton, showFutureTickets && styles.filterButtonActive]}
                    >
                        <Text style={[styles.filterText, showFutureTickets && styles.filterTextActive]}>Nadchodzące</Text>
                    </Pressable>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: !showFutureTickets }}
                        onPress={() => setShowFutureTickets(false)}
                        style={[styles.filterButton, !showFutureTickets && styles.filterButtonActive]}
                    >
                        <Text style={[styles.filterText, !showFutureTickets && styles.filterTextActive]}>Przeszłe</Text>
                    </Pressable>
                </View>
                

            }
            renderItem={({ item }) => {
                const date = new Date(item.startTime);
                const past = date < new Date();
                const isReminded = reminded.includes(item.ticketId);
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
                            {Platform.OS !== "web" && !past && (
                                <Pressable
                                    accessibilityRole="button"
                                    disabled={isReminded}
                                    accessibilityState={{ disabled: isReminded }}
                                    accessibilityLabel={isReminded ? `Przypomnienie o bilecie ${item.movieTitle} ustawione` : `Ustaw przypomnienie o bilecie ${item.movieTitle}`}
                                    hitSlop={8}
                                    onPress={() => remindMe(item)}
                                    style={[styles.bellButton, isReminded && styles.bellButtonDisabled]}
                                >
                                    <Text style={styles.bellText}>🔔</Text>
                                </Pressable>
                            )}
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
    list: { ...page, padding: 16, gap: 12 },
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
    text: { fontWeight: regularWeight, fontSize: 13, color: colors.text },
    seatChip: {
        alignSelf: "flex-start",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    seatText: { fontSize: 12, fontWeight: "600", color: colors.primary },
    message: { fontWeight: regularWeight, marginTop: 40, textAlign: "center", color: colors.text },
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
    actions: { width: 80, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 8 },
    bellButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
    },
    bellText: { fontSize: 16 },
    bellButtonDisabled: { borderColor: colors.border, backgroundColor: colors.border, opacity: 0.5 },
    ticketFilterBar: { flexDirection: "row", gap: 8 },
    filterButton: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.primary,
        backgroundColor: colors.background,
    },
    filterText: { color: colors.primary, fontWeight: "600" },
    filterButtonActive: { backgroundColor: colors.primary },
    filterTextActive: { color: colors.onPrimary },
});