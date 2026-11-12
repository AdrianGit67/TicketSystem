import { API_URL, ApiResult, Movie, ShowtimeDetails } from "@/api/types";
import { colors } from "@/constants/theme";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pl-PL", { weekday: "short", day: "numeric", month: "short" });
}

function formatPrice(price: number) {
  return price.toLocaleString("pl-PL", { style: "currency", currency: "PLN" });
}

export default function MovieDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [movie, setMovie] = useState<Movie | null>(null);
    const [showtimes, setShowtimes] = useState<ShowtimeDetails[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadMovie() {
          try {
            const [movieResponse, showtimesResponse] = await Promise.all([
                fetch(`${API_URL}/movies/${id}`),
                fetch(`${API_URL}/movies/${id}/showtimes`),
            ]);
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
    if (loading)
    {
        return <ActivityIndicator style={styles.loader} size="large" />;
    }
    if (error || !movie)
    {
        return <Text style={{ marginTop: 40, textAlign: "center" }}>{error ?? "Nie znaleziono filmu"}</Text>;
    }
    return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Image
          source={{ uri: movie.posterUrl }}
          style={styles.poster}
          contentFit="cover"
          transition={200}
          accessibilityLabel={`Plakat filmu ${movie.title}`}
        />
        <View style={styles.info}>
          <Text style={styles.title}>{movie.title}</Text>
          <Text style={styles.meta}>{movie.durationMinutes} min</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {movie.ageRestriction > 0 ? `od ${movie.ageRestriction} lat` : "bez ograniczeń"}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Seanse</Text>

      {showtimes.length === 0 ? (
        <Text style={styles.empty}>Brak zaplanowanych seansów</Text>
      ) : (
        showtimes.map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            style={({ pressed }) => [styles.showtime, pressed && styles.pressed]}
          >
            <View style={styles.row}>
              <Text style={styles.time}>{formatTime(s.startTime)}</Text>
              <Text style={styles.date}>{formatDate(s.startTime)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.hall}>{s.name}</Text>
              <Text style={styles.price}>{formatPrice(s.ticketPrice)}</Text>
            </View>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  loader: { marginTop: 40 },
  message: { marginTop: 40, textAlign: "center", color: colors.text },
  container: { padding: 16, gap: 12 },
  header: { flexDirection: "row", gap: 16, marginBottom: 8 },
  poster: { width: 140, height: 210, borderRadius: 6, backgroundColor: colors.border },
  info: { flex: 1, gap: 8 },
  title: { fontSize: 22, fontWeight: "bold", color: colors.primary },
  meta: { fontSize: 16, color: colors.text },
  badge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { color: colors.primary, fontWeight: "600" },
  sectionTitle: { fontSize: 20, fontWeight: "bold", color: colors.text, marginTop: 8 },
  empty: { color: colors.text, opacity: 0.6 },
  showtime: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    padding: 12,
    gap: 4,
    backgroundColor: colors.background,
  },
  pressed: { opacity: 0.6 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  time: { fontSize: 22, fontWeight: "bold", color: colors.primary },
  date: { fontSize: 14, color: colors.text },
  hall: { fontSize: 14, color: colors.text },
  price: { fontSize: 16, fontWeight: "600", color: colors.text },
});