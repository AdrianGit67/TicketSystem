using Dapper;
using System.Data;
using TicketSystem.Infrastructure.Models;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Infrastructure.Repositories
{
    public class ShowtimeRepository : IShowtimeRepository
    {
        readonly IDbConnection _connection;
        public ShowtimeRepository(IDbConnection dbConnection)
        {
            _connection = dbConnection;
        }
        public async Task<Guid> AddAsync(ShowtimeDTO showtime)
        {
            showtime.Id = Guid.NewGuid();
            var sql = "INSERT " +
                        "INTO Showtimes (Id, MovieId, HallId, StartTime, EndTime, TicketPrice) " +
                        "VALUES (@Id, @MovieId, @HallId, @StartTime, @EndTime, @TicketPrice)" +
                        "RETURNING Id";
            return await _connection.QuerySingleAsync<Guid>(sql, showtime);
        }
        public async Task<bool> HasOverlappingShowtimeAsync(Guid hallId, DateTime startTime, DateTime endTime, Guid excludeShowtimeId)
        {
            var sql = "SELECT EXISTS(SELECT 1 FROM showtimes " +
                        "WHERE HallId = @HallId AND StartTime < @EndTime AND EndTime > @StartTime " +
                        "AND Id <> @ExcludeShowtimeId)";
            return await _connection.ExecuteScalarAsync<bool>(sql, new { HallId = hallId, StartTime = startTime, EndTime = endTime, ExcludeShowtimeId = excludeShowtimeId });
        }
        public async Task<IEnumerable<ShowtimeDetailsDTO>> GetShowtimesByMovieIdAsync(Guid movieId)
        {
            var sql = "SELECT s.Id, s.MovieId, s.HallId, m.Title, h.Name, StartTime, s.EndTime, s.TicketPrice, " +
                "EXISTS (SELECT 1 FROM tickets t WHERE t.ShowtimeId = s.Id) AS HasTickets FROM showtimes s " +
                "JOIN movies m on s.MovieId = m.Id " +
                "JOIN halls h on s.HallId = h.Id " +
                "WHERE s.MovieId = @MovieId ";
            return await _connection.QueryAsync<ShowtimeDetailsDTO>(sql, new { MovieId = movieId });
        }

        public async Task<bool> DeleteShowtimeAsync(Guid showtimeId)
        {
            var sql = "DELETE FROM showtimes WHERE Id = @ShowtimeId " +
                "AND NOT EXISTS (SELECT 1 FROM Tickets WHERE ShowtimeId = @ShowtimeId)";
            var rowsAffected = await _connection.ExecuteAsync(sql, new { ShowtimeId = showtimeId });
            return rowsAffected > 0;
        }

        public async Task<IEnumerable<ShowtimeDetailsDTO>> GetShowtimesByDateAsync(DateOnly? date)
        {
            var targetDate = date ?? DateOnly.FromDateTime(DateTime.Now);
            var sql = "SELECT s.Id, s.MovieId, s.HallId, m.Title, h.Name, StartTime, s.EndTime, s.TicketPrice, " +
                "EXISTS (SELECT 1 FROM tickets t WHERE t.ShowtimeId = s.Id) AS HasTickets FROM showtimes s " +
                "JOIN movies m on s.MovieId = m.Id " +
                "JOIN halls h on s.HallId = h.Id " +
                "WHERE s.starttime >= @StartOfDay AND s.starttime < @EndOfDay";
            var startOfDay = targetDate.ToDateTime(TimeOnly.MinValue);
            var endOfDay = startOfDay.AddDays(1);
            return await _connection.QueryAsync<ShowtimeDetailsDTO>(sql, new { StartOfDay = startOfDay, EndOfDay = endOfDay });
        }

        public async Task<ShowtimeDTO?> GetShowtimeByIdAsync(Guid showtimeId)
        {
            var sql = "SELECT id, movieid, hallid, starttime, endtime, ticketprice FROM showtimes WHERE id = @showtimeId";
            return await _connection.QuerySingleOrDefaultAsync<ShowtimeDTO>(sql, new { showtimeId });
        }

        public async Task<bool> UpdateShowtimeAsync(ShowtimeDTO showtime)
        {
            var sql = "UPDATE showtimes SET MovieId = @MovieId, HallId = @HallId, StartTime = @StartTime, EndTime = @EndTime, TicketPrice = @TicketPrice " +
                "WHERE Id = @Id AND NOT EXISTS (SELECT 1 FROM tickets WHERE ShowtimeId = @Id)";
            var rowsAffected = await _connection.ExecuteAsync(sql, showtime);
            return rowsAffected > 0;
        }
    }
}
