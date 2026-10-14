using Dapper;
using System.Data;
using TicketSystem.Infrastructure.Entities;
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
            var sql = "INSERT INTO tickets (id, showtimeid, userid, rownumber, seatnumber, status, createdat) " +
                        "VALUES (@Id, @ShowtimeId, @UserId, @RowNumber, @SeatNumber, @Status, @CreatedAt)";
            var rowsAffected = await _connection.ExecuteAsync(sql, tickets);
            return rowsAffected;
        }

        public async Task<IEnumerable<TicketDTO>> GetTicketsByShowtimeIdAsync(Guid showtimeId)
        {
            var sql = "SELECT t.id , t.rownumber , t.seatnumber , t.status  FROM tickets t " +
                        "WHERE t.showtimeid = @showtimeId";
            return await _connection.QueryAsync<TicketDTO>(sql, new { showtimeId });
        }
    }
}
