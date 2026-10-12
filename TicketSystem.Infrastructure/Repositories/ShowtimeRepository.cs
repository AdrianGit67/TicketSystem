using Dapper;
using System.Data;
using TicketSystem.Infrastructure.Entities;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Infrastructure.Repositories
{
    public class ShowtimeRepository : IShowtimeRepository
    {
        readonly IDbConnection _dbConnection;
        public ShowtimeRepository(IDbConnection dbConnection)
        {
            _dbConnection = dbConnection;
        }
        public async Task<Guid> AddAsync(ShowtimeDTO showtime)
        {
            showtime.Id = Guid.NewGuid();
            var sql = "INSERT " +
                        "INTO Showtimes (Id, MovieId, HallId, StartTime, EndTime, TicketPrice) " +
                        "VALUES (@Id, @MovieId, @HallId, @StartTime, @EndTime, @TicketPrice)" +
                        "RETURNING Id";
            return await _dbConnection.QuerySingleAsync<Guid>(sql, showtime);
        }
        public Task<bool> HasOverlappingShowtimeAsync(Guid hallId, DateTime startTime, DateTime endTime)
        {
            var sql = "SELECT EXISTS(SELECT 1 FROM showtimes " +
                        "WHERE HallId = @HallId AND StartTime < @EndTime AND EndTime > @StartTime)";
            return _dbConnection.ExecuteScalarAsync<bool>(sql, new { HallId = hallId, StartTime = startTime, EndTime = endTime });
        }
        public Task<IEnumerable<ShowtimeDetailsDTO>> GetShowtimesByMovieIdAsync(Guid movieId)
        {
            var sql = "SELECT s.Id, m.Title, h.Name, StartTime, TicketPrice FROM showtimes s " +
                "JOIN movies m on s.MovieId = m.Id " +
                "JOIN halls h on s.HallId = h.Id " +
                "WHERE s.MovieId = @MovieId";
            return _dbConnection.QueryAsync<ShowtimeDetailsDTO>(sql, new { MovieId = movieId });
        }
    }
}
