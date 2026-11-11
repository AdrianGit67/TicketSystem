import { colors } from "@/constants/theme";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

type Movie = {
  id: string;
  title: string;
  durationMinutes: number;
  ageRestriction: number;
};

type ApiResult<T> = {
  success: boolean;
  message: string;
  errors: string[];
  data: T | null;
};

export default function MoviesScreen() {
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
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.title}</Text>
          <Text>{item.durationMinutes} min · od {item.ageRestriction} lat</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, textAlign: "center", marginTop: 40 },
  card: { padding: 16, borderBottomWidth: 1, borderColor: colors.border },
  title: { fontSize: 18, fontWeight: "bold", color: colors.primary },
});