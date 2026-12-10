import { API_URL, ApiResult, Hall, Movie, ShowtimeDetails } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { colors, page } from "@/constants/theme";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

function toDateOnlyString(date: Date): string {
   const year = date.getFullYear();
   const month = String(date.getMonth() + 1).padStart(2, '0'); // Miesiące są indeksowane od 0
   const day = String(date.getDate()).padStart(2, '0');

   return `${year}-${month}-${day}`;
}

export default function ShowtimesAdminScreen() {
   const { token } = useAuth();
   const [error, setError] = useState<string | null>(null);
   const [movies, setMovies] = useState<Movie[] | null>(null);
   const [halls, setHalls] = useState<Hall[] | null>(null);
   const [showtimes, setShowtimes] = useState<ShowtimeDetails[] | null>(null);
   const [hour, setHour] = useState<string>("");
   const [price, setPrice] = useState<string>("");
   const [movieId, setMovieId] = useState<string | null>(null);
   const [hallId, setHallId] = useState<string | null>(null);
   const [selectedDay, setSelectedDay] = useState<string | null>(null);


   const today: Date = new Date();

   useEffect(() => {
      async function loadMoviesAndHalls() {
         try {
            const [moviesResponse, hallsResponse] = await Promise.all([
               fetch(`${API_URL}/movies`),
               fetch(`${API_URL}/halls`)]
            );
            const moviesResult: ApiResult<Movie[]> = await moviesResponse.json();
            const hallsResult: ApiResult<Hall[]> = await hallsResponse.json();
            setMovies(moviesResult.data ?? []);
            setHalls(hallsResult.data ?? []);
         } catch {
            setError("Brak połączenia z API")
         }
      }
      loadMoviesAndHalls();
      
   }, []);
   useEffect(() => {
      async function loadShowtimes() {
         try {
            const showtimesResponse = await fetch(`${API_URL}/showtimes?date=${toDateOnlyString(today)}`);
            const showtimesResult: ApiResult<ShowtimeDetails[]> = await showtimesResponse.json();
            setShowtimes(showtimesResult.data ?? []);
         } catch {
            setError("Brak połączenia z API")
         }
      }
      loadShowtimes();
   }, []);
   const days: string[] = [];
   for (let i = 0; i < 14; i++) {
      const addDay = new Date(today);
      addDay.setDate(today.getDate() + i);
      const weekdayShort = addDay.toLocaleDateString("pl-PL", { weekday: "short" });
      const dayOfMonth = addDay.getDate();
      days.push(`${weekdayShort} ${dayOfMonth}`)
   }
   const selectedMovie = movies?.find((m) => m.id === movieId);
   const selectedHall = halls?.find((h) => h.id === hallId);

   return (
      <ScrollView contentContainerStyle={styles.container}>
         <View style={styles.card}>
            <Text style={styles.heading}>Nowy seans</Text>
            <View style={styles.field}>
               <Text style={styles.label}>Film</Text>
               <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                  {movies?.map((movie) => (
                     <Pressable
                        key={movie.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: movieId === movie.id }}
                        onPress={() => setMovieId(movie.id)}
                        style={({ pressed }) => [styles.chip, movieId === movie.id && styles.chipActive, pressed && styles.chipPressed]}
                     >
                        <Text style={[styles.chipText, movieId === movie.id && styles.chipTextActive]}>{movie.title}</Text>
                     </Pressable>
                  ))}
               </ScrollView>
            </View>
            <View style={styles.field}>
               <Text style={styles.label}>Sala</Text>
               <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                  {halls?.map((hall) => (
                     <Pressable
                        key={hall.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: hallId === hall.id }}
                        onPress={() => setHallId(hall.id)}
                        style={({ pressed }) => [styles.chip, hallId === hall.id && styles.chipActive, pressed && styles.chipPressed]}
                     >
                        <Text style={[styles.chipText, hallId === hall.id && styles.chipTextActive]}>{hall.name}</Text>
                     </Pressable>
                  ))}
               </ScrollView>
            </View>
            <View style={styles.field}>
               <Text style={styles.label}>Dzień</Text>
               <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                  {days.map((day) => (
                     <Pressable
                        key={day}
                        accessibilityRole="button"
                        accessibilityState={{ selected: selectedDay === day }}
                        onPress={() => setSelectedDay(day)}
                        style={({ pressed }) => [styles.chip, selectedDay === day && styles.chipActive, pressed && styles.chipPressed]}
                     >
                        <Text style={[styles.chipText, selectedDay === day && styles.chipTextActive]}>{day}</Text>
                     </Pressable>
                  ))}
               </ScrollView>
            </View>
            <View style={styles.inputRow}>
               <View style={[styles.field, styles.fieldHalf]}>
                  <Text style={styles.label}>Godzina</Text>
                  <TextInput
                     style={styles.input}
                     placeholder="np. 18:30"
                     placeholderTextColor="#999999"
                     keyboardType="numbers-and-punctuation"
                     value={hour}
                     onChangeText={setHour}
                  ></TextInput>
               </View>
               <View style={[styles.field, styles.fieldHalf]}>
                  <Text style={styles.label}>Cena (zł)</Text>
                  <TextInput
                     style={styles.input}
                     placeholder="np. 25.00"
                     placeholderTextColor="#999999"
                     keyboardType="decimal-pad"
                     value={price}
                     onChangeText={setPrice}
                  ></TextInput>
               </View>
            </View>
         </View>
         <View>
            <Text>{selectedMovie?.title} * {selectedHall?.name}</Text>
            <Text>{selectedDay}, {hour} - {hour + selectedMovie?.durationMinutes}</Text>
         </View>
         <View>   
            <Pressable>
               <Text>Dodaj seans</Text>
            </Pressable>
         </View>
      </ScrollView>
   )
}

const styles = StyleSheet.create({
   container: { ...page, padding: 16, gap: 16 },
   card: {
      padding: 16,
      gap: 12,
      borderRadius: 12,
      backgroundColor: colors.background,
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
   },
   heading: { fontSize: 20, fontWeight: "bold", color: colors.primary },
   field: { gap: 6 },
   fieldHalf: { flex: 1 },
   label: { fontSize: 13, fontWeight: "600", color: colors.text },
   chipRow: { gap: 8 },
   chip: {
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: 8,
   },
   chipActive: { backgroundColor: colors.primary },
   chipPressed: { opacity: 0.6 },
   chipText: { fontSize: 14, fontWeight: "600", color: colors.primary },
   chipTextActive: { color: colors.onPrimary },
   inputRow: { flexDirection: "row", gap: 12 },
   input: {
      paddingVertical: 10,
      paddingHorizontal: 12,
      fontSize: 16,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      color: colors.text,
      backgroundColor: colors.background,
   },
});