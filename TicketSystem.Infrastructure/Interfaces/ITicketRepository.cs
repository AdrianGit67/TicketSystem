using TicketSystem.Infrastructure.Entities;

namespace TicketSystem.Infrastructure.Interfaces
{
    public interface ITicketRepository
    {
        Task<IEnumerable<TicketDTO>> GetTicketsByShowtimeIdAsync(Guid showtimeId);
        Task<int> AddTicketsAsync(IEnumerable<TicketDetailsDTO> tickets);
    }
}
