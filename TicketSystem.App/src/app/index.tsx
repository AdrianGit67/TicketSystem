import { API_URL, ApiResult, Movie } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { colors } from "@/constants/theme";
import { Image } from "expo-image";
import { Link, Redirect, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text } from "react-native";

export default function MoviesScreen() {
  const { roles } = useAuth();
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <FlatList
      data={movies}
      keyExtractor={(movie) => movie.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <Link href={{ pathname: "/movies/[id]", params: { id: item.id } }} asChild>
          <Pressable style={styles.card}>
            <Image
              source={{ uri: item.posterUrl }}
              style={styles.poster}
              contentFit="cover"
              transition={200}
              accessibilityLabel={`Plakat filmu ${item.title}`}
            />
            <Text style={styles.title}>{item.title}</Text>
          </Pressable>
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
  list: { padding: 16, gap: 12 },
  poster: { width: 60, height: 90, borderRadius: 4, backgroundColor: colors.border },
  title: { flex: 1, fontSize: 18, fontWeight: "bold", color: colors.primary },
});