export const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type Movie = {
    id: string;
    title: string;
    durationMinutes: number;
    ageRestriction: number;
    posterUrl: string;
    description: string;
};

export type ApiResult<T> = {
    success: boolean;
    message: string;
    errors: string[];
    data: T | null;
};

export type ShowtimeDetails = {
    id: string;
    movieId: string;
    hallId: string;
    title: string;
    name: string;
    startTime: string;
    endTime: string;
    ticketPrice: number;
    hasTickets: boolean;
};

export type Seat = {
    id: string;
    rowNumber: number;
    seatNumber: number;
    status: string;
};

export type SeatMap = {
    tickets: Seat[];
};

export type UserTicket = {
    ticketId: string;
    movieTitle: string;
    hallName: string;
    startTime: string;
    rowNumber: number;
    seatNumber: number;
    status: string;
};

export type Hall = {
    id: string;
    name: string;
    totalRows: number;
    seatsPerRow: number;
}
 
export type Showtime = {
    id: string;
    hallId: string;
    startTime: string;
    endTime: string;
    ticketPrice: number;
}
