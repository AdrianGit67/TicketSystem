using TicketSystem.Infrastructure.Models;

namespace TicketSystem.Infrastructure.Interfaces
{
    public interface ITicketRepository
    {
        Task<IEnumerable<TicketDTO>> GetTicketsByShowtimeIdAsync(Guid showtimeId);
        Task<int> AddTicketsAsync(IEnumerable<TicketDetailsDTO> tickets);
        Task<IEnumerable<UserTicketDetailsDTO>> GetTicketsByUserIdAsync(string userId);
        Task<bool> DeleteTicketAsync(Guid ticketId, string userId);
    }
}
