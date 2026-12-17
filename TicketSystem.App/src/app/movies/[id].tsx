import { API_URL, ApiResult, Movie, ShowtimeDetails } from "@/api/types";
import { HoverPressable } from "@/components/HoverPressable";
import { colors, page, PressState, regularWeight } from "@/constants/theme";
import { Image } from "expo-image";
import { Link, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pl-PL", { weekday: "short", day: "numeric", month: "short" });
}

function formatPrice(price: number) {
  return price.toLocaleString("pl-PL", { style: "currency", currency: "PLN" });
}

function dayKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function dayLabel(key: string) {
  const date = new Date(`${key}T00:00:00`);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (key === dayKey(today)) return "Dziś";
  if (key === dayKey(tomorrow)) return "Jutro";
  return date.toLocaleDateString("pl-PL", { weekday: "short", day: "numeric", month: "short" })
}

export default function MovieDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [showtimes, setShowtimes] = useState<ShowtimeDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const { width } = useWindowDimensions();
  const isWide = width >= 700;

  useEffect(() => {
    async function loadMovie() {
      try {
        const [movieResponse, showtimesResponse] = await Promise.all([
          fetch(`${API_URL}/movies/${id}`),
          fetch(`${API_URL}/movies/${id}/showtimes`),
        ]);
        if (movieResponse.status >= 500 || showtimesResponse.status >= 500) {
          setError("Błąd serwera, spróbuj ponownie później");
          return;
        }
        const movieResult: ApiResult<Movie> = await movieResponse.json();
        const showtimesResult: ApiResult<ShowtimeDetails[]> = await showtimesResponse.json();

        if (!movieResult.success || !movieResult.data) {
          setError(movieResult.message);
          return;
        }
        setMovie(movieResult.data);

        if (showtimesResult.success && showtimesResult.data) {
          const now = Date.now();
          setShowtimes(
            showtimesResult.data
              .filter((s) => new Date(s.startTime).getTime() > now)
              .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
          );
        }
      } catch {
        setError("Brak połączenia z API");
      } finally {
        setLoading(false);
      }
    }
    loadMovie();
  }, [id]);
  if (loading) {
    return <ActivityIndicator style={styles.loader} size="large" />;
  }
  if (error || !movie) {
    return <Text style={{ marginTop: 40, textAlign: "center" }}>{error ?? "Nie znaleziono filmu"}</Text>;
  }
  const days: string[] = [];
  for (const s of showtimes) {
    const key = dayKey(new Date(s.startTime));
    if (!days.includes(key)) days.push(key);
  }
  let activeDay = selectedDay;
  if (activeDay === null) activeDay = days[0];
  const visibleShowtimes = showtimes.filter((s) => dayKey(new Date(s.startTime)) === activeDay);
  const description = movie.description ? (
    <View style={styles.descriptionBox}>
      <Text style={styles.descriptionLabel}>Opis</Text>
      <Text style={styles.description}>{movie.description}</Text>
    </View>
  ) : null;
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerCard}>
        <View style={styles.header}>
          <Image
            source={{ uri: movie.posterUrl }}
            style={isWide ? styles.posterWide : styles.poster}
            contentFit="cover"
            transition={200}
            accessibilityLabel={`Plakat filmu ${movie.title}`}
          />
          <View style={styles.info}>
            <Text style={[styles.title, isWide && styles.titleWide]}>{movie.title}</Text>
            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{movie.durationMinutes} min</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {movie.ageRestriction > 0 ? `od ${movie.ageRestriction} lat` : "bez ograniczeń"}
                </Text>
              </View>
            </View>
            {isWide && description}
          </View>
        </View>
        {!isWide && description}
      </View>
      <Text style={styles.sectionTitle}>Seanse</Text>

      {showtimes.length === 0 ? (
        <Text style={styles.empty}>Brak zaplanowanych seansów</Text>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={Platform.OS === "web"} contentContainerStyle={styles.dayBar}>
            {days.map((day) => (
              <Pressable
                key={day}
                onPress={() => setSelectedDay(day)}
                accessibilityRole="button"
                accessibilityState={{ selected: day === activeDay }}
                style={({ hovered }: PressState) => [styles.day, hovered && styles.dayHovered, day === activeDay && styles.daySelected]}
              >
                <Text style={[styles.dayText, day === activeDay && styles.dayTextSelected]}>
                  {dayLabel(day)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          {visibleShowtimes.map((s) => (
            <Link key={s.id} href={{
              pathname: "/showtimes/[id]", params: {
                id: s.id, title: s.title, startTime: formatTime(s.startTime),
                ticketPrice: s.ticketPrice, day: dayLabel(activeDay), hall: s.name
              }
            }} asChild>
              <HoverPressable
                accessibilityRole="button"
                style={styles.showtime}
              >
                <View style={styles.row}>
                  <Text style={styles.time}>{formatTime(s.startTime)}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.hall}>{s.name}</Text>
                  <Text style={styles.price}>{formatPrice(s.ticketPrice)}</Text>
                </View>
              </HoverPressable>
            </Link>

          ))}

        </>
      )}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  loader: { marginTop: 40 },
  message: { fontWeight: regularWeight, marginTop: 40, textAlign: "center", color: colors.text },
  container: { ...page, padding: 16, gap: 12 },
  headerCard: {
    padding: 16,
    gap: 16,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: colors.background,
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
  },
  header: { flexDirection: "row", gap: 20 },
  poster: { width: 120, height: 180, borderRadius: 8, backgroundColor: colors.border },
  posterWide: { width: 200, height: 300, borderRadius: 8, backgroundColor: colors.border },
  info: { flex: 1, gap: 12 },
  title: { fontSize: 22, fontWeight: "bold", color: colors.primary },
  titleWide: { fontSize: 28 },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  badge: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  descriptionBox: { gap: 6 },
  descriptionLabel: { fontSize: 12, fontWeight: "600", color: colors.text, opacity: 0.6, textTransform: "uppercase", letterSpacing: 0.5 },
  description: { fontWeight: regularWeight, fontSize: 15, lineHeight: 23, color: colors.text },
  // Na webie myszką nie da się przewinąć w bok bez paska, więc go pokazujemy i robimy mu miejsce pod przyciskami.
  dayBar: { gap: 8, paddingBottom: Platform.OS === "web" ? 10 : 0 },
  day: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  dayHovered: { backgroundColor: colors.hover },
  daySelected: { backgroundColor: colors.primary },
  dayText: { color: colors.primary, fontWeight: "600" },
  dayTextSelected: { color: colors.onPrimary },
  badgeText: { color: colors.primary, fontWeight: "600" },
  sectionTitle: { fontSize: 20, fontWeight: "bold", color: colors.text, marginTop: 8 },
  empty: { fontWeight: regularWeight, color: colors.text, opacity: 0.6 },
  showtime: {
    borderRadius: 12,
    padding: 14,
    gap: 4,
    backgroundColor: colors.background,
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
  },
  pressed: { opacity: 0.6 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  time: { fontSize: 22, fontWeight: "bold", color: colors.primary },
  hall: { fontWeight: regularWeight, fontSize: 18, color: colors.text },
  price: { fontSize: 18, fontWeight: "600", color: colors.text },
});