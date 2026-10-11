using TicketSystem.Infrastructure.Entities;

namespace TicketSystem.Infrastructure.Interfaces
{
    public interface IMovieRepository
    {
        Task<Guid> AddAsync(MovieDTO movie);
        Task<IEnumerable<MovieDTO>> GetAllAsync();
        Task<MovieDTO?> GetMovieByIdAsync(Guid movieId);
        Task<bool> UpdateMovieAsync(MovieDTO movie);
        Task<bool> DeleteMovieAsync(Guid movieId);
    }
}
