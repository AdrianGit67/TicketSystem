using MediatR;
using System;
using System.Collections.Generic;
using System.Net.Http.Headers;
using System.Text;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Tickets
{
    public record CancelTicketCommand(Guid TicketId, string UserId) : IRequest<Result<bool>>;
    public class CancelTicketCommandHandler : IRequestHandler<CancelTicketCommand, Result<bool>>
    {
        readonly ITicketRepository _ticketRepostory;
        public CancelTicketCommandHandler(ITicketRepository ticketRepository)
        {
            _ticketRepostory = ticketRepository;
        }
        public async Task<Result<bool>> Handle(CancelTicketCommand request, CancellationToken cancellationToken)
        {
            if (request.TicketId == Guid.Empty)
            {
                return Result<bool>.Fail("Nie ma biletu o podanym ID", "Błąd ID");
            }
            var result = await _ticketRepostory.DeleteTicketAsync(request.TicketId, request.UserId);
            if (result)
            {
                return Result<bool>.Ok(result, "Pomyślnie usunięto bilet");
            }
            return Result<bool>.Fail("Nie udało się usunąć biletu", "Błąd usuwania");
        }
    }
}
