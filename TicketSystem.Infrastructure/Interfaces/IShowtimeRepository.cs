using TicketSystem.Infrastructure.Models;

namespace TicketSystem.Infrastructure.Interfaces
{
    public interface IShowtimeRepository
    {
        Task<Guid> AddAsync(ShowtimeDTO showtime);
        Task<bool> HasOverlappingShowtimeAsync(Guid hallId, DateTime startTime, DateTime endTime);
        Task<IEnumerable<ShowtimeDetailsDTO>> GetShowtimesByMovieIdAsync(Guid movieId);
        Task<bool> DeleteShowtimeAsync(Guid showtimeId);
        Task<IEnumerable<ShowtimeDetailsDTO>> GetShowtimesByDateAsync(DateOnly? date);
        Task<ShowtimeDTO?> GetShowtimeByIdAsync(Guid showtimeId);
    }
}
