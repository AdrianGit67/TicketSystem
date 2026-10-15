using Dapper;
using System.Data;
using TicketSystem.Infrastructure.Models;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Infrastructure.Repositories
{
    public class TicketRepository : ITicketRepository
    {
        readonly IDbConnection _connection;
        public TicketRepository(IDbConnection connection)
        {
            _connection = connection;
        }

        public async Task<int> AddTicketsAsync(IEnumerable<TicketDetailsDTO> tickets)
        {
            if (_connection.State != ConnectionState.Open)
                _connection.Open();

            using var transaction = _connection.BeginTransaction();
            try
            {
                var sql = "INSERT INTO tickets (id, showtimeid, userid, rownumber, seatnumber, status, createdat) " +
                          "VALUES (@Id, @ShowtimeId, @UserId, @RowNumber, @SeatNumber, @Status, @CreatedAt)";

                var rowsAffected = await _connection.ExecuteAsync(sql, tickets, transaction: transaction);
                transaction.Commit();
                return rowsAffected;
            }
            catch
            {
                transaction.Rollback();
                throw; 
            }
        }

        public async Task<bool> DeleteTicketAsync(Guid ticketId, string userId)
        {
            var sql = "DELETE FROM tickets WHERE id = @ticketId AND userid = @userId";
            var rowAffected = await _connection.ExecuteAsync(sql, new { ticketId, userId} );
            return rowAffected > 0;
        }

        public async Task<IEnumerable<TicketDTO>> GetTicketsByShowtimeIdAsync(Guid showtimeId)
        {
            var sql = "SELECT t.id , t.rownumber , t.seatnumber , t.status  FROM tickets t " +
                        "WHERE t.showtimeid = @showtimeId";
            return await _connection.QueryAsync<TicketDTO>(sql, new { showtimeId });
        }
        public async Task<IEnumerable<UserTicketDetailsDTO>> GetTicketsByUserIdAsync(string userId)
        {
            var sql = "SELECT t.id AS TicketId, m.title AS MovieTitle, h.name AS HallName, s.starttime, t.rownumber, t.seatnumber, t.status " +
                       "FROM tickets t " +
                       "JOIN showtimes s on t.showtimeid = s.id " +
                       "JOIN movies m on s.movieid = m.id " +
                       "JOIN halls h on s.hallid = h.id " +
                       "WHERE t.userId = @userId " +
                       "ORDER BY s.starttime DESC";
            return await _connection.QueryAsync<UserTicketDetailsDTO>(sql, new { userId });
        }
    }
}
