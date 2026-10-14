using MediatR;
using TicketSystem.Infrastructure.Entities;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Showtimes
{
    public record GetSeatsByShowtimeIdQuery(Guid ShowtimeId) : IRequest<Result<SeatMapDTO>>;
    public class GetSeatsByShowtimeIdQueryHandler : IRequestHandler<GetSeatsByShowtimeIdQuery, Result<SeatMapDTO>>
    {
        readonly IHallRepository _hallRepository;
        readonly ITicketRepository _ticketRepository;
        public GetSeatsByShowtimeIdQueryHandler(IHallRepository hallRepository, ITicketRepository ticketRepository)
        {
            _hallRepository = hallRepository;
            _ticketRepository = ticketRepository;
        }
        public async Task<Result<SeatMapDTO>> Handle(GetSeatsByShowtimeIdQuery request, CancellationToken cancellationToken)
        {
            var hall = await _hallRepository.GetHallByShowtimeIdAsync(request.ShowtimeId);
            if (hall == null)
            {
                return Result<SeatMapDTO>.Fail("Nie znaleziono sali", "Błąd danych");
            }
            var tickets = await _ticketRepository.GetTicketsByShowtimeIdAsync(request.ShowtimeId);
            var seatMap = new SeatMapDTO();
            for (int row = 1; row <= hall.TotalRows; row++)
            {
                for (int seat = 1; seat <= hall.SeatsPerRow; seat++)
                {
                    var existingTicket = tickets.FirstOrDefault(t => t.RowNumber == row && t.SeatNumber == seat);
                    if (existingTicket != null)
                    {
                        seatMap.Tickets.Add(new TicketDTO
                        {
                            Id = existingTicket.Id,
                            RowNumber = existingTicket.RowNumber,
                            SeatNumber = existingTicket.SeatNumber,
                            Status = existingTicket.Status
                        });
                    }
                    else
                    {
                        seatMap.Tickets.Add(new TicketDTO
                        {
                            Id = Guid.Empty,
                            RowNumber = row,
                            SeatNumber = seat,
                            Status = "Available"
                        });
                    }
                }
            }
            return Result<SeatMapDTO>.Ok(seatMap, "Mapa miejsc została pobrana pomyślnie");
        }
    }
}