using MediatR;
using TicketSystem.Infrastructure.Models;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Showtimes
{
    public record AddShowtimeCommand(Guid MovieId, Guid HallId, DateTime StartTime, double TicketPrice) : IRequest<Result<ShowtimeDTO>>;
    public class AddShowtimeCommandHandler : IRequestHandler<AddShowtimeCommand, Result<ShowtimeDTO>>
    {
        readonly IShowtimeRepository _showtimeRepository;
        readonly IMovieRepository _movieRepository;
        readonly IHallRepository _hallRepository;
        public AddShowtimeCommandHandler(IShowtimeRepository showtimeRepository, IMovieRepository movieRepository, IHallRepository hallRepository)
        {
            _showtimeRepository = showtimeRepository;
            _movieRepository = movieRepository;
            _hallRepository = hallRepository;
        }
        public async Task<Result<ShowtimeDTO>> Handle(AddShowtimeCommand request, CancellationToken cancellationToken)
        {
            if(request.TicketPrice < 0)
            {
                return Result<ShowtimeDTO>.Fail("Cena nie może być ujemna.", "Błąd danych");
            }
            if(request.StartTime < DateTime.UtcNow)
            {
                return Result<ShowtimeDTO>.Fail("Czas rozpoczęcia nie może być w przeszłości.", "Błąd danych");
            }
            var movie = await _movieRepository.GetMovieByIdAsync(request.MovieId);
            var doesHallExist = await _hallRepository.IdExistsAsync(request.HallId);
            if(movie == null)
            {
                return Result<ShowtimeDTO>.Fail("Nie znaleziono filmu o podanym Id.", "Błąd danych");
            }
            if(!doesHallExist)
            {
                return Result<ShowtimeDTO>.Fail("Nie znaleziono sali o podanym Id.", "Błąd danych");
            }
            var cleaningTimeBufor = 15;
            var showTimeEnd = request.StartTime.AddMinutes(movie.DurationMinutes + cleaningTimeBufor);
            var isHallOccupied = await _showtimeRepository.HasOverlappingShowtimeAsync(request.HallId, request.StartTime, showTimeEnd, Guid.Empty);
            if(isHallOccupied)
            {
                return Result<ShowtimeDTO>.Fail("W tym czasie w tej sali odbywa się już seans.", "Błąd danych");
            }
            var showtime = new ShowtimeDTO
            {
                MovieId = request.MovieId,
                HallId = request.HallId,
                StartTime = request.StartTime,
                EndTime = showTimeEnd,
                TicketPrice = request.TicketPrice
            };
            var showtimeId = await _showtimeRepository.AddAsync(showtime);
            showtime.Id = showtimeId;
            return Result<ShowtimeDTO>.Ok(showtime, "Pomyślnie dodano seans.");
        }
    }
}
