using MediatR;
using TicketSystem.Infrastructure.Models;
using TicketSystem.Infrastructure.Interfaces;
using Microsoft.Extensions.Logging;

namespace TicketSystem.Application.Showtimes
{
    public record SeatSelection(int RowNumber, int SeatNumber);
    public record ReserveSeatsCommand(Guid ShowtimeId, string UserId, List<SeatSelection> SeatsToReserve) : IRequest<Result<bool>>;
    public record ReserveSeatsRequest(string UserId, List<SeatSelection> SeatsToReserve);
    public class ReserveSeatsCommandHandler : IRequestHandler<ReserveSeatsCommand, Result<bool>>
    {
        readonly IHallRepository _hallRepository;
        readonly ITicketRepository _ticketRepository;
        readonly IShowtimeRepository _showtimeRepository;
        readonly ILogger<ReserveSeatsCommandHandler> _logger;
        public ReserveSeatsCommandHandler(IHallRepository hallRepository, ITicketRepository ticketRepository, 
            IShowtimeRepository showtimeRepository, ILogger<ReserveSeatsCommandHandler> logger)
        {
            _hallRepository = hallRepository;
            _ticketRepository = ticketRepository;
            _showtimeRepository = showtimeRepository;
            _logger = logger;
        }
        public async Task<Result<bool>> Handle(ReserveSeatsCommand request, CancellationToken cancellationToken)
        {
            var showtime = await _showtimeRepository.GetShowtimeById(request.ShowtimeId);
            if (showtime == null)
            {
                _logger.LogWarning("Nie znaleziono seansu o Id {ShowtimeId}", request.ShowtimeId);
                return Result<bool>.Fail("Nie znaleziono seansu", "Błąd danych");
            }
            if (showtime.StartTime <= DateTime.UtcNow)
            {
                _logger.LogWarning("Użytkownik {UserId} próbował zarezerwować miejsca na seans {ShowtimeId}, który już się rozpoczął.", request.UserId, request.ShowtimeId);
                return Result<bool>.Fail("Wybrany seans już trwa", "Błąd danych");
            }
            if (request.SeatsToReserve == null || !request.SeatsToReserve.Any())
            {
                _logger.LogWarning("Użytkownik {UserId} przesłał puste żądanie rezerwacji na seans {ShowtimeId}.", request.UserId, request.ShowtimeId);
                return Result<bool>.Fail("Brak miejsc do rezerwacji", "Błąd danych");
            }
            var hall = await _hallRepository.GetHallByShowtimeIdAsync(request.ShowtimeId);
            if (hall == null)
            {
                _logger.LogWarning("Nie znaleziono sali dla seansu {ShowtimeId}. Żądanie odrzucone.", request.ShowtimeId);
                return Result<bool>.Fail("Nie znaleziono sali dla podanego seansu", "Błąd danych");
            }
            var takenTickets = await _ticketRepository.GetTicketsByShowtimeIdAsync(request.ShowtimeId);
            var newTickets = new List<TicketDetailsDTO>();
            var distinctSeats = request.SeatsToReserve.Distinct().ToList();
            if (distinctSeats.Count != request.SeatsToReserve.Count)
            {
                _logger.LogWarning("Użytkownik {UserId} przesłał zduplikowane miejsca w jednym żądaniu.", request.UserId);
                return Result<bool>.Fail("Przesłano zduplikowane miejsca w jednym żądaniu", "Błąd danych");
            }
            foreach (var seat in request.SeatsToReserve)
            {
                if (seat.RowNumber <= 0 || seat.RowNumber > hall.TotalRows || seat.SeatNumber <= 0 || seat.SeatNumber > hall.SeatsPerRow)
                {
                    _logger.LogWarning("Użytkownik {UserId} próbował wybrać nieistniejące miejsce: Rząd {Row}," +
                        " Miejsce {Seat}.", request.UserId, seat.RowNumber, seat.SeatNumber);
                    return Result<bool>.Fail($"Wybrano nieistniejące miejsce", "Błąd danych");
                }
                if (takenTickets.Any(t => t.RowNumber == seat.RowNumber && t.SeatNumber == seat.SeatNumber))
                {
                    _logger.LogWarning("Odrzucono rezerwację. Miejsce (Rząd: {Row}, Fotel: {Seat}) " +
                        "na seans {ShowtimeId} było już zajęte.", seat.RowNumber, seat.SeatNumber, request.ShowtimeId);
                    return Result<bool>.Fail($"Miejsce w rzędzie {seat.RowNumber}, numerze {seat.SeatNumber} jest już zajęte", "Błąd danych");
                }
                newTickets.Add(new TicketDetailsDTO
                {
                    Id = Guid.NewGuid(),
                    ShowtimeId = request.ShowtimeId,
                    UserId = request.UserId,
                    RowNumber = seat.RowNumber,
                    SeatNumber = seat.SeatNumber,
                    Status = "Kupiony",
                    CreatedAt = DateTime.UtcNow
                });
            }
            try
            {
                await _ticketRepository.AddTicketsAsync(newTickets);
                _logger.LogInformation("Użytkownik {UserId} pomyślnie kupił {Count} biletów na " +
                    "seans {ShowtimeId}.", request.UserId, newTickets.Count, request.ShowtimeId);
                return Result<bool>.Ok(true, "Miejsca zostały zarezerwowane pomyślnie");
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("23505") || ex.Message.Contains("uq_tickets_showtime_seat"))
                {
                    _logger.LogWarning("Wyścig rezerwacji (Race Condition)! Ktoś ubiegł użytkownika {UserId} w ostatniej milisekundzie.", request.UserId);
                    return Result<bool>.Fail("Ktoś już zajął to miejsce. Spróbuj ponownie", "Błąd rezerwacji");
                }
                _logger.LogError(ex, "Krytyczny błąd bazy danych podczas zapisu biletów dla użytkownika {UserId}.", request.UserId);
                return Result<bool>.Fail("Błąd kupowania biletu", "Błąd rezerwacji");
            }

        }
    }
}
