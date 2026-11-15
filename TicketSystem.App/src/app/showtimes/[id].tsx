import { API_URL, ApiResult, SeatMap } from "@/api/types";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text } from "react-native";

export default function SeatMapScreen() {
    const { id, title, startTime, ticketPrice } = useLocalSearchParams<{
        id: string;
        title: string;
        startTime: string;
        ticketPrice: string;
    }>();
    const [seatMap, setSeatMap] = useState<SeatMap | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadMovie() {
            try {
                const seatMapResponse = await fetch(`${API_URL}/showtimes/${id}/seats`);
                const seatMapResult: ApiResult<SeatMap> = await seatMapResponse.json();
            } catch {
                setError("Brak połączenia z API");
            } finally {
                setLoading(false);
            }
        }
    }, [id]);
    return (
        <Text>badabudibenc</Text>
    );
}