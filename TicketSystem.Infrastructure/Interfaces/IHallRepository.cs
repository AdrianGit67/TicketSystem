using TicketSystem.Infrastructure.Entities;

namespace TicketSystem.Infrastructure.Interfaces
{
    public interface IHallRepository
    {
        Task<Guid> AddAsync(HallDTO hall);
        Task<IEnumerable<HallDTO>> GetAllAsync();
    }
}
