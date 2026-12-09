import { Platform } from "react-native";

export const colors = {
  primary: "#000080",
  onPrimary: "#FFFFFF",
  background: "#FFFFFF",
  text: "#000000",
  border: "#DDDDDD",
  accept: "#4CAF50",
  danger: "#C62828"
};

export const page = { width: "100%", maxWidth: 960, alignSelf: "center" } as const;

// Zwykły tekst w przeglądarce wygląda cieniej niż na telefonie, więc na webie jest trochę grubszy.
export const regularWeight = Platform.OS === "web" ? "500" : "400";