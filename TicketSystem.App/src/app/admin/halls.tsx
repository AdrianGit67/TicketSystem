import { API_URL, ApiResult, Hall } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { colors } from "@/constants/theme";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

function rowLetter(rowNumber: number) {
   return String.fromCharCode(64 + rowNumber);
}

export default function HallsAdminScreen() {

   const { token } = useAuth();
   const [error, setError] = useState<string | null>(null);
   const [halls, setHalls] = useState<Hall[] | null>([]);
   const [name, setName] = useState<string>("");
   const [rows, setRows] = useState<string>("");
   const [seats, setSeats] = useState<string>("");

   useEffect(() => {
      async function loadHalls() {
         try {
            const hallsResponse = await fetch(`${API_URL}/halls`);
            const hallsResult: ApiResult<Hall[]> = await hallsResponse.json();
            if (!hallsResult.success || !hallsResult.data) {
               setError(hallsResult.message);
               return;
            }
            setHalls(hallsResult.data);
         } catch {
            setError("Brak połączenia z API")
         }


      }
      async function sendHall(name: string, rows: Number, seats: Number) {
         try {
            const hallResponse = await fetch(`${API_URL}/halls`, {
               headers: {
                  Authorization: `Bearer ${token}`,
                  
               }
            }
            )
         } catch {

         }
      }
      loadHalls();
   }, []);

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
            <Text style={styles.preview}>Sala na {Number(rows) * Number(seats)} (rzędy A-{rowLetter(Number(seats))})</Text>
            <Pressable
               accessibilityRole="button"
               accessibilityLabel="Dodaj salę"
               style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            >
               <Text style={styles.buttonText}>Dodaj salę</Text>
            </Pressable>
         </View>
         {halls === null ? (
            <Text style={styles.emptyText}>Wczytywanie sal...</Text>
         ) : halls.length === 0 ? (
            <Text style={styles.emptyText}>Brak sal</Text>
         ) : (
            <View style={styles.listSection}>
               <Text style={styles.sectionTitle}>Istniejące sale</Text>
               <View style={styles.listCard}>
                  {halls.map((hall) => (
                     <View key={hall.id} style={styles.hallRow}>
                        <Text style={styles.hallName}>{hall.name}</Text>
                        <Text style={styles.hallMeta}>
                           {hall.totalRows} × {hall.seatsPerRow} · {hall.totalRows * hall.seatsPerRow} miejsc
                        </Text>
                     </View>
                  ))}
               </View>
            </View>
         )}
      </ScrollView>
   )
}

const styles = StyleSheet.create({
   container: { padding: 16, gap: 16 },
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
   hallName: { fontSize: 15, fontWeight: "600", color: colors.primary },
   hallMeta: { fontSize: 13, color: colors.text, opacity: 0.7 },
   emptyText: { padding: 16, textAlign: "center", color: colors.text, opacity: 0.7 },
});