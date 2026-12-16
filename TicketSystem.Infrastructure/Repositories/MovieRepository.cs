using Dapper;
using System.Data;
using TicketSystem.Infrastructure.Models;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Infrastructure.Repositories
{
    public class MovieRepository : IMovieRepository
    {
        readonly IDbConnection _connection;
        public MovieRepository(IDbConnection connection)
        {
            _connection = connection;
        }
        public async Task<Guid> AddAsync(MovieDTO movie)
        {
            movie.Id = Guid.NewGuid();
            var sql = @"INSERT INTO movies (id, title, durationminutes, agerestriction, posterurl, description)
                            VALUES (@Id, @Title, @DurationMinutes, @AgeRestriction, @PosterUrl, @Description)
                            RETURNING id;";
            return await _connection.QuerySingleAsync<Guid>(sql, movie);
        }

        public async Task<IEnumerable<MovieDTO>> GetAllAsync()
        {
            var sql = "SELECT id, title, durationminutes, agerestriction, posterurl, description FROM movies";
            return await _connection.QueryAsync<MovieDTO>(sql);
        }
        public async Task<MovieDTO?> GetMovieByIdAsync(Guid movieId)
        {
            var sql = "SELECT id, title, durationminutes, agerestriction, posterurl, description FROM movies WHERE id = @MovieId";
            return await _connection.QuerySingleOrDefaultAsync<MovieDTO>(sql, new { MovieId = movieId });
        }
        public async Task<bool> UpdateMovieAsync(MovieDTO movie)
        {
            var sql = @"UPDATE movies
                            SET title = @Title,
                            durationminutes = @DurationMinutes,
                            agerestriction = @AgeRestriction,
                            posterurl = @PosterUrl,
                            description = @Description
                            WHERE id = @Id";
            var rowsAffected = await _connection.ExecuteAsync(sql, movie);
            return rowsAffected > 0;
        }
        public async Task<bool> DeleteMovieAsync(Guid movieId)
        {
            var sql = "DELETE FROM movies WHERE id = @MovieId " +
                "AND NOT EXISTS (SELECT 1 FROM Showtimes WHERE movieid = @MovieId)";
            var rowsAffected = await _connection.ExecuteAsync(sql, new { MovieId = movieId });
            return rowsAffected > 0;
        }

    }
}
