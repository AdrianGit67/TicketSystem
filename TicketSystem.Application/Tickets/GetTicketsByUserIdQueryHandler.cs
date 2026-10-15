using MediatR;
using TicketSystem.Infrastructure.Models;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Tickets
{
    public record GetTicketsByUserIdQuery(string UserId) : IRequest<Result<IEnumerable<UserTicketDetailsDTO>>>;
    public class GetTicketsByUserIdQueryHandler : IRequestHandler<GetTicketsByUserIdQuery, Result<IEnumerable<UserTicketDetailsDTO>>>
    {
        readonly ITicketRepository _ticketRepository;
        public GetTicketsByUserIdQueryHandler(ITicketRepository ticketRepository)
        {
            _ticketRepository = ticketRepository;
        }
        public async Task<Result<IEnumerable<UserTicketDetailsDTO>>> Handle(GetTicketsByUserIdQuery request, CancellationToken cancellationToken)
        {
            var tickets = await _ticketRepository.GetTicketsByUserIdAsync(request.UserId);
            if (tickets == null || !tickets.Any())
            {
                return Result<IEnumerable<UserTicketDetailsDTO>>.Fail("Brak biletów z podanym ID", "Brak danych");
            }
            return Result<IEnumerable<UserTicketDetailsDTO>>.Ok(tickets, "Pomyślnie pobrano bilety użytkownika");
        }
    }
}
