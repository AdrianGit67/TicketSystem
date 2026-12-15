import { API_URL, ApiResult, Movie } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { HoverPressable } from "@/components/HoverPressable";
import { colors, page } from "@/constants/theme";
import { Image } from "expo-image";
import { Link, Redirect, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, useWindowDimensions } from "react-native";

export default function MoviesScreen() {
  const { roles } = useAuth();
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { width } = useWindowDimensions();

  useEffect(() => {
    async function loadMovies() {
      try {
        const response = await fetch(`${API_URL}/movies`);
        const result: ApiResult<Movie[]> = await response.json();
        if (result.success && result.data) {
          setMovies(result.data);
        } else {
          setError(result.message);
        }
      } catch {
        setError("Brak połączenia z API");
      } finally {
        setLoading(false);
      }
    }
    loadMovies();
  }, []);

  if (roles.includes("admin") && preview !== "1") {
    return <Redirect href="/admin"></Redirect>;
  }
  if (loading) {
    return <ActivityIndicator style={styles.center} size="large" />;
  }

  if (error) {
    return <Text style={styles.center}>{error}</Text>;
  }

  const contentWidth = Math.min(width, page.maxWidth) - 32;
  const columns = contentWidth >= 700 ? 4 : contentWidth >= 500 ? 3 : 1;
  const isGrid = columns > 1;
  const cardWidth = (contentWidth - 12 * (columns - 1)) / columns;

  return (
    <FlatList
      key={columns}
      data={movies}
      numColumns={columns}
      keyExtractor={(movie) => movie.id}
      contentContainerStyle={styles.list}
      columnWrapperStyle={isGrid ? styles.gridRow : undefined}
      renderItem={({ item }) => (
        <Link href={{ pathname: "/movies/[id]", params: { id: item.id } }} asChild>
          <HoverPressable style={isGrid ? StyleSheet.flatten([styles.gridCard, { width: cardWidth }]) : styles.card}>
            <Image
              source={{ uri: item.posterUrl }}
              style={isGrid ? styles.gridPoster : styles.poster}
              contentFit="cover"
              transition={200}
              accessibilityLabel={`Plakat filmu ${item.title}`}
            />
            <Text style={isGrid ? styles.gridTitle : styles.title} numberOfLines={2}>{item.title}</Text>
          </HoverPressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, textAlign: "center", marginTop: 40 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.background,
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
  },
  list: { ...page, padding: 16, gap: 12 },
  poster: { width: 60, height: 90, borderRadius: 4, backgroundColor: colors.border },
  title: { flex: 1, fontSize: 18, fontWeight: "bold", color: colors.primary },
  gridRow: { gap: 12 },
  gridCard: {
    padding: 8,
    gap: 8,
    borderRadius: 12,
    backgroundColor: colors.background,
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
  },
  gridPoster: { width: "100%", aspectRatio: 2 / 3, borderRadius: 8, backgroundColor: colors.border },
  gridTitle: { fontSize: 16, fontWeight: "bold", color: colors.primary },
});