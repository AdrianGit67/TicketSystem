using Dapper;
using System;
using System.Collections.Generic;
using System.Data;
using System.Text;
using TicketSystem.Infrastructure.Entities;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Infrastructure.Repositories
{
    public class HallRepository : IHallRepository
    {
        readonly IDbConnection _connection;
        public HallRepository(IDbConnection connection)
        {
            _connection = connection;
        }
        public async Task<Guid> AddAsync(HallDTO hall)
        {
            hall.Id = Guid.NewGuid();
            var sql = "INSERT INTO Halls (Id, Name, TotalRows, SeatsPerRow) " +
                             "VALUES (@Id, @Name, @TotalRows, @SeatsPerRow)" +
                             "RETURNING id;";
            return await _connection.QuerySingleAsync<Guid>(sql, hall);
        }
        public async Task<IEnumerable<HallDTO>> GetAllAsync()
        {
            var sql = "SELECT * FROM Halls";
            return await _connection.QueryAsync<HallDTO>(sql);
        }

        public async Task<bool> IdExistsAsync(Guid hallId)
        {
            var sql = "SELECT EXISTS(SELECT 1 FROM Halls WHERE id = @HallId)";
            return await _connection.ExecuteScalarAsync<bool>(sql, new { HallId = hallId });
        }
    }
}
