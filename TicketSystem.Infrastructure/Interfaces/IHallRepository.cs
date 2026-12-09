using TicketSystem.Infrastructure.Models;

namespace TicketSystem.Infrastructure.Interfaces
{
    public interface IHallRepository
    {
        Task<Guid> AddAsync(HallDTO hall);
        Task<IEnumerable<HallDTO>> GetAllAsync();
        Task<bool> IdExistsAsync(Guid hallId);
        Task<HallDTO?> GetHallByShowtimeIdAsync(Guid showtimeId);
        Task<bool> DeleteHallAsync(Guid hallId);
    }
}
