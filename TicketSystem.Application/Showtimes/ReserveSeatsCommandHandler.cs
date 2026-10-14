using MediatR;
using Microsoft.VisualBasic;
using System;
using System.Collections.Generic;
using System.Text;
using TicketSystem.Infrastructure.Entities;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Showtimes
{
    public record SeatSelection(int RowNumber, int SeatNumber);
    public record ReserveSeatsCommand(Guid ShowtimeId, string UserId, List<SeatSelection> SeatsToReserve) : IRequest<Result<bool>>;
    public record ReserveSeatsRequest(string UserId, List<SeatSelection> SeatsToReserve);
    public class ReserveSeatsCommandHandler : IRequestHandler<ReserveSeatsCommand, Result<bool>>
    {
        readonly IHallRepository _hallRepository;
        readonly ITicketRepository _ticketRepository;
        public ReserveSeatsCommandHandler(IHallRepository hallRepository, ITicketRepository ticketRepository)
        {
            _hallRepository = hallRepository;
            _ticketRepository = ticketRepository;
        }
        public async Task<Result<bool>> Handle(ReserveSeatsCommand request, CancellationToken cancellationToken)
        {
            if (request.SeatsToReserve == null || !request.SeatsToReserve.Any())
            {
                return Result<bool>.Fail("Brak miejsc do rezerwacji", "Błąd danych");
            }
            var hall = await _hallRepository.GetHallByShowtimeIdAsync(request.ShowtimeId);
            if (hall == null)
            {
                return Result<bool>.Fail("Nie znaleziono sali dla podanego seansu", "Błąd danych");
            }
            var takenTickets = await _ticketRepository.GetTicketsByShowtimeIdAsync(request.ShowtimeId);
            var newTickets = new List<TicketDetailsDTO>();
            foreach (var seat in request.SeatsToReserve)
            {
                if (seat.RowNumber <= 0 || seat.RowNumber > hall.TotalRows || seat.SeatNumber <= 0 || seat.SeatNumber > hall.SeatsPerRow)
                {
                    return Result<bool>.Fail($"Wybrano nieistniejące miejsce", "Błąd danych");
                }
                if (takenTickets.Any(t => t.RowNumber == seat.RowNumber && t.SeatNumber == seat.SeatNumber))
                {
                    return Result<bool>.Fail($"Miejsce w rzędzie {seat.RowNumber}, numerze {seat.SeatNumber} jest już zajęte", "Błąd danych");
                }
                newTickets.Add(new TicketDetailsDTO
                {
                    Id = Guid.NewGuid(),
                    ShowtimeId = request.ShowtimeId,
                    UserId = request.UserId.ToString(),
                    RowNumber = seat.RowNumber,
                    SeatNumber = seat.SeatNumber,
                    Status = "Kupiony",
                    CreatedAt = DateTime.UtcNow
                });
            }
            await _ticketRepository.AddTicketsAsync(newTickets);
            return Result<bool>.Ok(true, "Miejsca zostały zarezerwowane pomyślnie");

        }
    }
}
