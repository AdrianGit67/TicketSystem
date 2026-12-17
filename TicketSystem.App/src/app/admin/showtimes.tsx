import { API_URL, ApiResult, Hall, Movie, Showtime, ShowtimeDetails } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { colors, page, PressState, regularWeight } from "@/constants/theme";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

function toDateOnlyString(date: Date): string {
   const year = date.getFullYear();
   const month = String(date.getMonth() + 1).padStart(2, '0'); 
   const day = String(date.getDate()).padStart(2, '0');

   return `${year}-${month}-${day}`;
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
function formatTime(date: Date) {
   return date.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
}
function confirmShowtimeDelete(): Promise<boolean> {
   if (Platform.OS === "web") {
      return Promise.resolve(window.confirm("Czy na pewno chcesz usunąć seans?"));
   }
   return new Promise((resolve) => {
      Alert.alert(
         "Usunięcie seansu",
         "Czy na pewno chcesz usunąć seans?",
         [
            { text: "Anuluj", style: "cancel", onPress: () => resolve(false) },
            { text: "Usuń", style: "destructive", onPress: () => resolve(true) },
         ],
         { cancelable: true, onDismiss: () => resolve(false) }
      );
   });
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
   const [saving, setSaving] = useState<boolean>(false);
   const [editingId, setEditingId] = useState<string | null>(null);
   const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);


   const today: Date = new Date();
   const listDay = selectedDay ?? toDateOnlyString(today);

   useEffect(() => {
      async function loadMoviesAndHalls() {
         try {
            const [moviesResponse, hallsResponse] = await Promise.all([
               fetch(`${API_URL}/movies`),
               fetch(`${API_URL}/halls`)]
            );
            if (moviesResponse.status >= 500 || hallsResponse.status >= 500) {
               setError("Błąd serwera, nie udało się wczytać filmów i sal");
               return;
            }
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
   async function loadShowtimes(day: string) {
      setShowtimes(null);
      try {
         const showtimesResponse = await fetch(`${API_URL}/showtimes?date=${day}`);
         if (showtimesResponse.status >= 500) {
            setError("Błąd serwera, nie udało się wczytać seansów");
            return;
         }
         const showtimesResult: ApiResult<ShowtimeDetails[]> = await showtimesResponse.json();
         setShowtimes(showtimesResult.data ?? []);
      } catch {
         setError("Brak połączenia z API")
      }
   }
   useEffect(() => {
      loadShowtimes(listDay);
   }, [listDay]);

   const days: Date[] = [];
   for (let i = 0; i < 14; i++) {
      const addDay = new Date(today);
      addDay.setDate(today.getDate() + i);
      days.push(addDay);
   }
   const selectedMovie = movies?.find((m) => m.id === movieId);
   const selectedHall = halls?.find((h) => h.id === hallId);
   const hourMatch = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(hour.trim());
   const startDate = selectedDay && hourMatch
      ? new Date(`${selectedDay}T${hourMatch[1].padStart(2, "0")}:${hourMatch[2]}:00`)
      : null;
   const endDate = startDate && selectedMovie
      ? new Date(startDate.getTime() + (selectedMovie.durationMinutes + 15) * 60_000)
      : null;
   const priceNumber = Number(price.replace(",", "."));
   const isValid = endDate !== null && selectedHall !== undefined && price.trim() !== "" && priceNumber >= 0;

   function resetForm() {
      setMovieId(null);
      setHallId(null);
      setHour("");
      setPrice("")
      setEditingId(null);
   }
   function startEdit(showtime: ShowtimeDetails) {
      const start = new Date(showtime.startTime);
      setEditingId(showtime.id);
      setMovieId(showtime.movieId);
      setHallId(showtime.hallId);
      setSelectedDay(toDateOnlyString(start));
      setHour(formatTime(start));
      setPrice(String(showtime.ticketPrice));
      setError(null);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
   }
   async function sendShowtime() {
      if (!token) {
         setError("Zaloguj się ponownie jako administrator");
         return;
      }
      setError(null);
      setSaving(true);
      try {
         const showtimeResponse = await fetch(editingId ? `${API_URL}/showtimes/${editingId}` : `${API_URL}/showtimes`, {
            method: editingId ? "PUT" : "POST",
            headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
               movieId: movieId,
               hallId: hallId,
               startTime: startDate,
               ticketPrice: priceNumber
            }),
         });
         if (showtimeResponse.status === 401 || showtimeResponse.status === 403) {
            setError("Zaloguj się ponownie jako administrator");
            return;
         }
         if (showtimeResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
         }
         const showtimeResult: ApiResult<Showtime> = await showtimeResponse.json();
         if (!showtimeResult.success || !showtimeResult.data) {
            setError(showtimeResult.message ?? "Nie udało się zapisać seansu");
            return;
         }
         const wasEditing = editingId !== null;
         resetForm();
         loadShowtimes(listDay);
         alert(`${wasEditing ? "Zaktualizowano" : "Dodano"} seans ${selectedMovie?.title}`);
      } catch {
         setError("Brak połączenia z API");
      } finally {
         setSaving(false);
      }
   }
   async function deleteShowtime(showtimeId: string) {
      if (!(await confirmShowtimeDelete())) return;
      try {
         const deleteShowtimeResponse = await fetch(`${API_URL}/showtimes/${showtimeId}`, {
            method: "DELETE",
            headers: {
               Authorization: `Bearer ${token}`,
            },

         });
         if (deleteShowtimeResponse.status === 401 || deleteShowtimeResponse.status === 403) {
            alert("Zaloguj się ponownie jako administrator")
            return;
         }
         if (deleteShowtimeResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
         }
         const deleteShowtimeResult: ApiResult<boolean> = await deleteShowtimeResponse.json();
         if (!deleteShowtimeResult.success) {
            setError(deleteShowtimeResult.message ?? "Nie udało się usunąc seansu")
            return;
         }
         if (showtimes === null) return;
         setShowtimes(showtimes.filter((s) => s.id !== showtimeId))
      } catch {
         alert("Brak połączenia z API");
      }
   }
   return (
      <ScrollView ref={scrollRef} contentContainerStyle={styles.container}>
         <View style={[styles.card, editingId !== null && styles.cardEditing]}>
            <Text style={styles.heading}>{editingId ? "Edytuj seans" : "Nowy seans"}</Text>
            <View style={styles.field}>
               <Text style={styles.label}>Film</Text>
               <ScrollView horizontal showsHorizontalScrollIndicator={Platform.OS === "web"} contentContainerStyle={styles.chipRow}>
                  {movies?.map((movie) => (
                     <Pressable
                        key={movie.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: movieId === movie.id }}
                        onPress={() => setMovieId(movie.id)}
                        style={({ pressed, hovered }: PressState) => [styles.chip, hovered && styles.chipHovered, movieId === movie.id && styles.chipActive, pressed && styles.chipPressed]}
                     >
                        <Text style={[styles.chipText, movieId === movie.id && styles.chipTextActive]}>{movie.title}</Text>
                     </Pressable>
                  ))}
               </ScrollView>
            </View>
            <View style={styles.field}>
               <Text style={styles.label}>Sala</Text>
               <ScrollView horizontal showsHorizontalScrollIndicator={Platform.OS === "web"} contentContainerStyle={styles.chipRow}>
                  {halls?.map((hall) => (
                     <Pressable
                        key={hall.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: hallId === hall.id }}
                        onPress={() => setHallId(hall.id)}
                        style={({ pressed, hovered }: PressState) => [styles.chip, hovered && styles.chipHovered, hallId === hall.id && styles.chipActive, pressed && styles.chipPressed]}
                     >
                        <Text style={[styles.chipText, hallId === hall.id && styles.chipTextActive]}>{hall.name}</Text>
                     </Pressable>
                  ))}
               </ScrollView>
            </View>
            <View style={styles.field}>
               <Text style={styles.label}>Dzień</Text>
               <ScrollView horizontal showsHorizontalScrollIndicator={Platform.OS === "web"} contentContainerStyle={styles.chipRow}>
                  {days.map((day) => (
                     <Pressable
                        key={toDateOnlyString(day)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: selectedDay === toDateOnlyString(day) }}
                        onPress={() => setSelectedDay(toDateOnlyString(day))}
                        style={({ pressed, hovered }: PressState) => [styles.chip, hovered && styles.chipHovered, selectedDay === toDateOnlyString(day) && styles.chipActive, pressed && styles.chipPressed]}
                     >
                        <Text style={[styles.chipText, selectedDay === toDateOnlyString(day) && styles.chipTextActive]}>{dayLabel(dayKey(day))}</Text>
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
            {startDate && endDate && selectedHall ? (
               <View style={styles.previewBox}>
                  <Text style={styles.previewTitle}>{selectedMovie?.title} · {selectedHall.name}</Text>
                  <Text style={styles.previewMeta}>
                     {`${dayLabel(toDateOnlyString(startDate))}, ${formatTime(startDate)} – ${formatTime(endDate)} (zawiera +15 minut sprzątania)`}
                  </Text>
               </View>
            ) : (
               <Text style={styles.preview}>Wybierz film, salę, dzień i godzinę</Text>
            )}
            {error && (
               <Text style={styles.errorText} accessibilityRole="alert">{error}</Text>
            )}
            <View style={styles.buttonRow}>
               {editingId !== null && (
                  <Pressable
                     accessibilityRole="button"
                     accessibilityLabel="Anuluj edycję"
                     onPress={resetForm}
                     disabled={saving}
                     style={({ pressed }) => [styles.cancelButton, pressed && styles.cancelButtonPressed]}
                  >
                     <Text style={styles.cancelText}>Anuluj</Text>
                  </Pressable>
               )}
               <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={saving ? "Zapisywanie..." : editingId ? "Zapisz zmiany" : "Dodaj seans"}
                  onPress={sendShowtime}
                  disabled={!isValid || saving}
                  style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, (!isValid || saving) && styles.buttonDisabled]}
               >
                  <Text style={styles.buttonText}>{saving ? "Zapisywanie..." : editingId ? "Zapisz zmiany" : "Dodaj seans"}</Text>
               </Pressable>
            </View>
         </View>
         <View style={styles.listSection}>
            <Text style={styles.sectionTitle}>Seanse: {dayLabel(listDay)}</Text>
            {showtimes === null ? (
               <Text style={styles.emptyText}>Wczytywanie seansów...</Text>
            ) : showtimes.length === 0 ? (
               <Text style={styles.emptyText}>Brak seansów w tym dniu</Text>
            ) : (
               <View style={styles.listCard}>
                  {showtimes.map((showtime) => (
                     <View key={showtime.id} style={[styles.showtimeRow, editingId === showtime.id && styles.showtimeRowEditing]}>
                        <Text style={styles.showtimeTime}>{formatTime(new Date(showtime.startTime))} - {formatTime(new Date(showtime.endTime))}</Text>
                        <View style={styles.showtimeInfo}>
                           <Text style={styles.showtimeTitle}>{showtime.title}</Text>
                           <Text style={styles.showtimeMeta}>{showtime.name} · {showtime.ticketPrice.toFixed(2)} zł</Text>
                        </View>
                        {showtime.hasTickets ? (
                           <Text style={styles.soldText}>Sprzedane bilety</Text>
                        ) : (
                           <>
                              <Pressable
                                 accessibilityRole="button"
                                 accessibilityLabel={`Edytuj seans ${showtime.title} o ${formatTime(new Date(showtime.startTime))}`}
                                 hitSlop={8}
                                 onPress={() => startEdit(showtime)}
                                 style={({ pressed }) => [styles.editButton, pressed && styles.deleteButtonPressed]}
                              >
                                 <Text style={styles.editText}>Edytuj</Text>
                              </Pressable>
                              <Pressable
                                 accessibilityRole="button"
                                 accessibilityLabel={`Usuń seans ${showtime.title} o ${formatTime(new Date(showtime.startTime))}`}
                                 hitSlop={8}
                                 onPress={() => deleteShowtime(showtime.id)}
                                 style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
                              >
                                 <Text style={styles.deleteText}>Usuń</Text>
                              </Pressable>
                           </>
                        )}
                     </View>
                  ))}
               </View>
            )}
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
   cardEditing: { borderWidth: 2, borderColor: colors.primary },
   heading: { fontSize: 20, fontWeight: "bold", color: colors.primary },
   field: { gap: 6 },
   fieldHalf: { flex: 1 },
   label: { fontSize: 13, fontWeight: "600", color: colors.text },
   // Na webie myszką nie da się przewinąć w bok bez paska, więc go pokazujemy i robimy mu miejsce pod przyciskami.
   chipRow: { gap: 8, paddingBottom: Platform.OS === "web" ? 10 : 0 },
   chip: {
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: 8,
   },
   chipHovered: { backgroundColor: colors.hover },
   chipActive: { backgroundColor: colors.primary },
   chipPressed: { opacity: 0.6 },
   chipText: { fontSize: 14, fontWeight: "600", color: colors.primary },
   chipTextActive: { color: colors.onPrimary },
   inputRow: { flexDirection: "row", gap: 12 },
   preview: { fontSize: 14, color: colors.primary, fontWeight: "600" },
   previewBox: { gap: 2 },
   previewTitle: { fontSize: 15, fontWeight: "600", color: colors.primary },
   previewMeta: { fontWeight: regularWeight, fontSize: 13, color: colors.text, opacity: 0.7 },
   buttonRow: { flexDirection: "row", gap: 12, marginTop: 4 },
   button: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: "center", backgroundColor: colors.primary },
   cancelButton: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 10,
      alignItems: "center",
      borderWidth: 2,
      borderColor: colors.primary,
      backgroundColor: colors.background,
   },
   cancelButtonPressed: { backgroundColor: colors.border },
   cancelText: { color: colors.primary, fontSize: 16, fontWeight: "bold" },
   buttonPressed: { opacity: 0.7 },
   errorText: {
      padding: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.danger,
      color: colors.danger,
      fontSize: 14,
      fontWeight: "600",
   },
   buttonDisabled: { opacity: 0.4 },
   buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: "bold" },
   listSection: { gap: 8 },
   sectionTitle: { fontSize: 18, fontWeight: "bold", color: colors.text },
   listCard: {
      borderRadius: 12,
      backgroundColor: colors.background,
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
      overflow: "hidden",
   },
   showtimeRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
   },
   showtimeTime: { minWidth: 56, fontSize: 18, fontWeight: "bold", color: colors.primary },
   showtimeInfo: { flex: 1, gap: 2 },
   showtimeTitle: { fontSize: 15, fontWeight: "600", color: colors.text },
   showtimeMeta: { fontWeight: regularWeight, fontSize: 13, color: colors.text, opacity: 0.7 },
   deleteButton: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: colors.danger,
      borderRadius: 8,
   },
   deleteButtonPressed: { opacity: 0.5 },
   editButton: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: 8,
   },
   editText: { fontSize: 14, fontWeight: "600", color: colors.primary },
   showtimeRowEditing: { backgroundColor: colors.hover },
   soldText: { fontWeight: regularWeight, fontSize: 13, color: colors.text, opacity: 0.6 },
   deleteText: { fontSize: 14, fontWeight: "600", color: colors.danger },
   emptyText: { fontWeight: regularWeight, padding: 16, textAlign: "center", color: colors.text, opacity: 0.7 },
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