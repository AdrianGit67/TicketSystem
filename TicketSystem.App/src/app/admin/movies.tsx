import { API_URL, ApiResult, Movie } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { colors, page, PressState, regularWeight } from "@/constants/theme";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

const AGE_OPTIONS = [0, 7, 12, 16, 18];

function confirmMovieDelete(): Promise<boolean> {
   if (Platform.OS === "web") {
      return Promise.resolve(window.confirm("Czy na pewno chcesz usunąć film?"));
   }
   return new Promise((resolve) => {
      Alert.alert(
         "Usunięcie filmu",
         "Czy na pewno chcesz usunąć film?",
         [
            { text: "Anuluj", style: "cancel", onPress: () => resolve(false) },
            { text: "Usuń", style: "destructive", onPress: () => resolve(true) },
         ],
         { cancelable: true, onDismiss: () => resolve(false) }
      );
   });
}
export default function MoviesAdminScreen() {

   const { token } = useAuth();
   const [error, setError] = useState<string | null>(null);
   const [movies, setMovies] = useState<Movie[] | null>(null);
   const [title, setTitle] = useState<string>("");
   const [duration, setDuration] = useState<string>("");
   const [ageRestriction, setAgeRestriction] = useState<number>(0);
   const [posterUrl, setPosterUrl] = useState<string>("");
   const [description, setDescription] = useState<string>("");
   const [saving, setSaving] = useState<boolean>(false);
   const [editingId, setEditingId] = useState<string | null>(null);

   useEffect(() => {
      async function loadMovies() {
         try {
            const moviesResponse = await fetch(`${API_URL}/movies`);
            const moviesResult: ApiResult<Movie[]> = await moviesResponse.json();
            setMovies(moviesResult.data ?? []);
         } catch {
            setError("Brak połączenia z API")
         }
      }

      loadMovies();
   }, []);
   const durationNumber = Number(duration);
   const url = posterUrl.trim();
   const isUrlValid = (url.startsWith("http://") || url.startsWith("https://")) && url.length <= 255;
   const desc = description.trim();
   const isValid = title.trim() !== "" &&
      Number.isInteger(durationNumber) && durationNumber > 0 &&
      isUrlValid && desc !== "" && desc.length <= 1000;
   async function sendMovie() {
      setSaving(true);
      try {
         const movieResponse = await fetch(`${API_URL}/movies`, {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
               title: title.trim(),
               durationMinutes: durationNumber,
               ageRestriction: ageRestriction,
               posterUrl: url,
               description: desc,
            }),
         });
         if (movieResponse.status === 401 || movieResponse.status === 403) {
            alert("Zaloguj się ponownie jako administrator");
            return;
         }
         if (movieResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
         }
         const movieResult: ApiResult<Movie> = await movieResponse.json();
         if (!movieResult.success || !movieResult.data) {
            alert(movieResult.message);
            return;
         }
         setMovies((movies ?? []).concat(movieResult.data));
         resetForm();
         alert(`Dodano film ${movieResult.data.title}`);
      } catch {
         alert("Brak połączenia z API");
      } finally {
         setSaving(false);
      }
   }
   function resetForm() {
      setTitle("");
      setDuration("");
      setAgeRestriction(0);
      setPosterUrl("");
      setDescription("");
      setEditingId(null);
   }
   async function deleteMovie(movieId: string) {
      if (!(await confirmMovieDelete())) return;
      try {
         const deleteMovieResponse = await fetch(`${API_URL}/movies/${movieId}`, {
            method: "DELETE",
            headers: {
               Authorization: `Bearer ${token}`,
            },

         });
         if (deleteMovieResponse.status === 401 || deleteMovieResponse.status === 403) {
            alert("Zaloguj się ponownie jako administrator")
            return;
         }
         if (deleteMovieResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
         }
         const deleteMovieResult: ApiResult<boolean> = await deleteMovieResponse.json();
         if (!deleteMovieResult.success) {
            alert(deleteMovieResult.message)
            return;
         }
         if (movies === null) return;
         setMovies(movies.filter((m) => m.id !== movieId))
      } catch {
         alert("Brak połączenia z API");
      }
   }
   async function startEdit(movie: Movie) {
      setEditingId(movie.id);
      setTitle(movie.title);
      setDuration(String(movie.durationMinutes));
      setAgeRestriction(movie.ageRestriction);
      setPosterUrl(movie.posterUrl);
      setDescription(movie.description);
   }
   async function editMovie() {
      setSaving(true);
      try {
         const editMovieResponse = await fetch(`${API_URL}/movies/${editingId}`, {
            method: "PUT",
            headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
               title: title.trim(),
               durationMinutes: durationNumber,
               ageRestriction: ageRestriction,
               posterUrl: url,
               description: desc,
            }),
         });
         if (editMovieResponse.status === 401 || editMovieResponse.status === 403) {
            alert("Zaloguj się ponownie jako administrator")
            return;
         }
         if (editMovieResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
         }
         const editMovieResult: ApiResult<Movie> = await editMovieResponse.json();
         if (!editMovieResult.success || !editMovieResult.data) {
            alert(editMovieResult.message)
            return;
         }
         const updatedMovie = editMovieResult.data;
         if (movies === null) return;
         setMovies(movies.map((m) => (m.id === editingId ? updatedMovie : m)))
         resetForm();
      } catch {
         alert("Brak połączenia z API");
      } finally {
         setSaving(false);
      }
   }
   return (
      <ScrollView contentContainerStyle={styles.container}>
         <View style={[styles.card, editingId !== null && styles.cardEditing]}>
            <Text style={styles.heading}>{editingId ? "Edytuj film" : "Nowy film"}</Text>
            <View style={styles.field}>
               <Text style={styles.label}>Tytuł</Text>
               <TextInput
                  style={styles.input}
                  placeholder="np. Diuna: Część druga"
                  placeholderTextColor="#999999"
                  value={title}
                  onChangeText={setTitle}
               ></TextInput>
            </View>
            <View style={styles.field}>
               <Text style={styles.label}>Czas trwania (min)</Text>
               <TextInput
                  style={[styles.input, styles.inputShort]}
                  placeholder="np. 166"
                  placeholderTextColor="#999999"
                  keyboardType="number-pad"
                  value={duration}
                  onChangeText={setDuration}
               ></TextInput>
            </View>
            <View style={styles.field}>
               <Text style={styles.label}>Ograniczenie wiekowe</Text>
               <View style={styles.ageRow}>
                  {AGE_OPTIONS.map((age) => (
                     <Pressable
                        key={age}
                        accessibilityRole="button"
                        accessibilityLabel={`Od ${age} lat`}
                        accessibilityState={{ selected: ageRestriction === age }}
                        onPress={() => setAgeRestriction(age)}
                        style={({ hovered }: PressState) => [styles.ageButton, hovered && styles.ageButtonHovered, ageRestriction === age && styles.ageButtonActive]}
                     >
                        <Text style={[styles.ageText, ageRestriction === age && styles.ageTextActive]}>
                           {`${age}+`}
                        </Text>
                     </Pressable>
                  ))}
               </View>
            </View>
            <View style={styles.field}>
               <Text style={styles.label}>URL plakatu</Text>
               <TextInput
                  style={styles.input}
                  placeholder="https://..."
                  placeholderTextColor="#999999"
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={posterUrl}
                  onChangeText={setPosterUrl}
               ></TextInput>
            </View>
            <View style={styles.field}>
               <View style={styles.labelRow}>
                  <Text style={styles.label}>Opis</Text>
                  <Text style={styles.counter}>{desc.length}/1000</Text>
               </View>
               <TextInput
                  style={[styles.input, styles.inputMultiline]}
                  placeholder="Krótki opis fabuły, który zobaczą widzowie"
                  placeholderTextColor="#999999"
                  multiline
                  maxLength={1000}
                  textAlignVertical="top"
                  value={description}
                  onChangeText={setDescription}
               ></TextInput>
            </View>
            {isValid ? (
               <View style={styles.previewRow}>
                  <Image source={{ uri: url }} style={styles.previewPoster} contentFit="cover" />
                  <View style={styles.movieInfo}>
                     <Text style={styles.movieTitle}>{title.trim()}</Text>
                     <Text style={styles.movieMeta}>{durationNumber} min · {`${ageRestriction}+`}</Text>
                  </View>
               </View>
            ) : (
               <Text style={styles.preview}>Uzupełnij dane filmu</Text>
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
                  accessibilityLabel={saving ? "Zapisywanie..." : editingId ? "Zapisz zmiany" : "Dodaj film"}
                  onPress={editingId ? editMovie : sendMovie}
                  disabled={!isValid || saving}
                  style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, (!isValid || saving) && styles.buttonDisabled]}
               >
                  <Text style={styles.buttonText}>{saving ? "Zapisywanie..." : editingId ? "Zapisz zmiany" : "Dodaj film"}</Text>
               </Pressable>
            </View>
         </View>
         {error ? (
            <Text style={styles.emptyText}>{error}</Text>
         ) : movies === null ? (
            <Text style={styles.emptyText}>Wczytywanie filmów...</Text>
         ) : movies.length === 0 ? (
            <Text style={styles.emptyText}>Brak filmów</Text>
         ) : editingId === null ? (
            <View style={styles.listSection}>
               <Text style={styles.sectionTitle}>Filmy w repertuarze</Text>
               <View style={styles.listCard}>
                  {movies.map((movie) => (
                     <View key={movie.id} style={styles.movieRow}>
                        <Image source={{ uri: movie.posterUrl }} style={styles.thumbnail} contentFit="cover" />
                        <View style={styles.movieInfo}>
                           <Text style={styles.movieTitle}>{movie.title}</Text>
                           <Text style={styles.movieMeta}>
                              {movie.durationMinutes} min · {`${movie.ageRestriction}+`}
                           </Text>
                        </View>
                        <Pressable
                           accessibilityRole="button"
                           accessibilityLabel={`Edytuj film ${movie.title}`}
                           hitSlop={8}
                           onPress={() => startEdit(movie)}
                           style={({ pressed }) => [styles.editButton, pressed && styles.deleteButtonPressed]}
                        >
                           <Text style={styles.editText}>Edytuj</Text>
                        </Pressable>
                        <Pressable
                           accessibilityRole="button"
                           accessibilityLabel={`Usuń film ${movie.title}`}
                           hitSlop={8}
                           onPress={() => deleteMovie(movie.id)}
                           style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
                        >
                           <Text style={styles.deleteText}>Usuń</Text>
                        </Pressable>
                     </View>
                  ))}
               </View>
            </View>
         ) : null}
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
   label: { fontSize: 13, fontWeight: "600", color: colors.text },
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
   inputShort: { width: 140 },
   inputMultiline: { minHeight: 120 },
   labelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
   counter: { fontWeight: regularWeight, fontSize: 12, color: colors.text, opacity: 0.6 },
   ageRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
   ageButton: {
      minWidth: 52,
      paddingVertical: 8,
      paddingHorizontal: 12,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: 8,
   },
   ageButtonHovered: { backgroundColor: colors.hover },
   ageButtonActive: { backgroundColor: colors.primary },
   ageText: { fontSize: 14, fontWeight: "600", color: colors.primary },
   ageTextActive: { color: colors.onPrimary },
   preview: { fontSize: 14, color: colors.primary, fontWeight: "600" },
   previewRow: { flexDirection: "row", alignItems: "center", gap: 12 },
   previewPoster: { width: 60, height: 90, borderRadius: 6, backgroundColor: colors.border },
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
   movieRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
   },
   thumbnail: { width: 40, height: 60, borderRadius: 4, backgroundColor: colors.border },
   movieInfo: { flex: 1, gap: 2 },
   movieTitle: { fontSize: 15, fontWeight: "600", color: colors.primary },
   movieMeta: { fontWeight: regularWeight, fontSize: 13, color: colors.text, opacity: 0.7 },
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
   deleteText: { fontSize: 14, fontWeight: "600", color: colors.danger },
   emptyText: { fontWeight: regularWeight, padding: 16, textAlign: "center", color: colors.text, opacity: 0.7 },
});