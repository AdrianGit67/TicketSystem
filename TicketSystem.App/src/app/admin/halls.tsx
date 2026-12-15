import { API_URL, ApiResult, Hall } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { colors, page, regularWeight } from "@/constants/theme";
import { useEffect, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

function rowLetter(rowNumber: number) {
   return String.fromCharCode(64 + rowNumber);
}
function confirmHallDelete(): Promise<boolean> {
   if (Platform.OS === "web") {
      return Promise.resolve(window.confirm("Czy na pewno chcesz usunąć salę?"));
   }
   return new Promise((resolve) => {
      Alert.alert(
         "Usunięcie sali",
         "Czy na pewno chcesz usunąć sale?",
         [
            { text: "Anuluj", style: "cancel", onPress: () => resolve(false) },
            { text: "Usuń", style: "destructive", onPress: () => resolve(true) },
         ],
         { cancelable: true, onDismiss: () => resolve(false) }
      );
   });
}
export default function HallsAdminScreen() {

   const { token } = useAuth();
   const [error, setError] = useState<string | null>(null);
   const [halls, setHalls] = useState<Hall[] | null>(null);
   const [name, setName] = useState<string>("");
   const [rows, setRows] = useState<string>("");
   const [seats, setSeats] = useState<string>("");
   const [saving, setSaving] = useState<boolean>(false);

   useEffect(() => {
      async function loadHalls() {
         try {
            const hallsResponse = await fetch(`${API_URL}/halls`);
            if (hallsResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
         }
            const hallsResult: ApiResult<Hall[]> = await hallsResponse.json();
            setHalls(hallsResult.data ?? []);
         } catch {
            setError("Brak połączenia z API")
         }
      }

      loadHalls();
   }, []);
   const rowsNumber = Number(rows);
   const seatsNumber = Number(seats);
   const isValid = name.trim() !== "" &&
      Number.isInteger(rowsNumber) && rowsNumber > 0 && rowsNumber <= 26 &&
      Number.isInteger(seatsNumber) && seatsNumber > 0;

   function resetForm() {
      setName("");
      setRows("");
      setSeats("");
   }
   async function sendHall() {
      setSaving(true);
      try {
         const hallResponse = await fetch(`${API_URL}/halls`, {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
               name: name.trim(),
               totalRows: Number(rows),
               seatsPerRow: Number(seats),
            }),
         });
         if (hallResponse.status === 401 || hallResponse.status === 403) {
            alert("Zaloguj się ponownie jako administrator");
            return;
         }
         if (hallResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
         }
         const hallResult: ApiResult<Hall> = await hallResponse.json();
         if (!hallResult.success || !hallResult.data) {
            alert(hallResult.message);
            return;
         }
         setHalls((halls ?? []).concat(hallResult.data));
         resetForm();
         alert(`Dodano salę ${hallResult.data.name}`);
      } catch {
         alert("Brak połączenia z API");
      } finally {
         setSaving(false);
      }
   }
   async function deleteHall(hallId: string) {
      if (!(await confirmHallDelete())) return;
      try {
         const deleteHallResponse = await fetch(`${API_URL}/halls/${hallId}`, {
            method: "DELETE",
            headers: {
               Authorization: `Bearer ${token}`,
            }
         });
         if (deleteHallResponse.status === 401 || deleteHallResponse.status === 403) {
            alert("Zaloguj się ponownie jako administrator")
            return;
         }
         if (deleteHallResponse.status >= 500) {
            setError("Błąd serwera, spróbuj ponownie później");
            return;
         }
         const deleteHallResult: ApiResult<boolean> = await deleteHallResponse.json();
         if (!deleteHallResult.success) {
            alert(deleteHallResult.message)
            return;
         }
         if (halls === null) return;
         setHalls(halls.filter((t) => t.id !== hallId))
      } catch {
         alert("Brak połączenia z API");
      }
   }
   return (
      <ScrollView contentContainerStyle={styles.container}>
         <View style={styles.card}>
            <Text style={styles.heading}>Nowa sala</Text>
            <View style={styles.field}>
               <Text style={styles.label}>Nazwa sali</Text>
               <TextInput
                  style={styles.input}
                  placeholder="np. Sala 4"
                  placeholderTextColor="#999999"
                  value={name}
                  onChangeText={setName}
               ></TextInput>
            </View>
            <View style={styles.fieldRow}>
               <View style={[styles.field, styles.fieldHalf]}>
                  <Text style={styles.label}>Liczba rzędów</Text>
                  <TextInput
                     style={styles.input}
                     placeholder="1–26"
                     placeholderTextColor="#999999"
                     keyboardType="number-pad"
                     value={rows}
                     onChangeText={setRows}
                  ></TextInput>
               </View>
               <View style={[styles.field, styles.fieldHalf]}>
                  <Text style={styles.label}>Miejsca w rzędzie</Text>
                  <TextInput
                     style={styles.input}
                     placeholder="np. 12"
                     placeholderTextColor="#999999"
                     keyboardType="number-pad"
                     value={seats}
                     onChangeText={setSeats}
                  ></TextInput>
               </View>
            </View>
            <Text style={styles.preview}>{isValid ? `Sala na ${rowsNumber * seatsNumber} (rzędy A-${rowLetter(rowsNumber)})` : "Uzupełnij wymiary sali"}</Text>
            <Pressable
               accessibilityRole="button"
               accessibilityLabel={saving ? "Zapisywanie..." : "Dodaj salę"}
               onPress={sendHall}
               disabled={!isValid || saving}
               style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, (!isValid || saving) && styles.buttonDisabled]}
            >
               <Text style={styles.buttonText}>{saving ? "Zapisywanie..." : "Dodaj salę"}</Text>
            </Pressable>
         </View>
         {error ? (
            <Text style={styles.emptyText}>{error}</Text>
         ) : halls === null ? (
            <Text style={styles.emptyText}>Wczytywanie sal...</Text>
         ) : halls.length === 0 ? (
            <Text style={styles.emptyText}>Brak sal</Text>
         ) : (
            <View style={styles.listSection}>
               <Text style={styles.sectionTitle}>Istniejące sale</Text>
               <View style={styles.listCard}>
                  {halls.map((hall) => (
                     <View key={hall.id} style={styles.hallRow}>
                        <View style={styles.hallInfo}>
                           <Text style={styles.hallName}>{hall.name}</Text>
                           <Text style={styles.hallMeta}>
                              {hall.totalRows} × {hall.seatsPerRow} · {hall.totalRows * hall.seatsPerRow} miejsc
                           </Text>
                        </View>
                        <Pressable
                           accessibilityRole="button"
                           accessibilityLabel={`Usuń salę ${hall.name}`}
                           hitSlop={8}
                           onPress={() => deleteHall(hall.id)}
                           style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
                        >
                           <Text style={styles.deleteText}>Usuń</Text>
                        </Pressable>
                     </View>
                  ))}
               </View>
            </View>
         )}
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
   fieldRow: { flexDirection: "row", gap: 12 },
   fieldHalf: { flex: 1 },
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
   preview: { fontSize: 14, color: colors.primary, fontWeight: "600" },
   button: { marginTop: 4, paddingVertical: 14, borderRadius: 10, alignItems: "center", backgroundColor: colors.primary },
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
   hallRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
   },
   hallInfo: { flex: 1, gap: 2 },
   hallName: { fontSize: 15, fontWeight: "600", color: colors.primary },
   hallMeta: { fontWeight: regularWeight, fontSize: 13, color: colors.text, opacity: 0.7 },
   deleteButton: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: colors.danger,
      borderRadius: 8,
   },
   deleteButtonPressed: { opacity: 0.5 },
   deleteText: { fontSize: 14, fontWeight: "600", color: colors.danger },
   emptyText: { fontWeight: regularWeight, padding: 16, textAlign: "center", color: colors.text, opacity: 0.7 },
});