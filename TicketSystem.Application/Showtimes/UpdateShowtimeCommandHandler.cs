using MediatR;
using TicketSystem.Infrastructure.Models;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Showtimes
{
    public record UpdateShowtimeCommand(Guid MovieId, Guid HallId, DateTime StartTime, double TicketPrice, Guid ShowtimeId) : IRequest<Result<ShowtimeDTO>>;
    public class UpdateShowtimeCommandHandler : IRequestHandler<UpdateShowtimeCommand, Result<ShowtimeDTO>>
    {
        readonly IShowtimeRepository _showtimeRepository;
        readonly IMovieRepository _movieRepository;
        readonly IHallRepository _hallRepository;
        public UpdateShowtimeCommandHandler(IShowtimeRepository showtimeRepository, IMovieRepository movieRepository, IHallRepository hallRepository)
        {
            _showtimeRepository = showtimeRepository;
            _movieRepository = movieRepository;
            _hallRepository = hallRepository;
        }
        public async Task<Result<ShowtimeDTO>> Handle(UpdateShowtimeCommand request, CancellationToken cancellationToken)
        {
            if (request.TicketPrice < 0)
            {
                return Result<ShowtimeDTO>.Fail("Cena nie może być ujemna.", "Błąd danych");
            }
            if (request.StartTime < DateTime.UtcNow)
            {
                return Result<ShowtimeDTO>.Fail("Czas rozpoczęcia nie może być w przeszłości.", "Błąd danych");
            }
            var showtime = await _showtimeRepository.GetShowtimeByIdAsync(request.ShowtimeId);
            if (showtime == null)
            {
                return Result<ShowtimeDTO>.Fail("Nie znaleziono seansu o podanym Id.", "Błąd danych");
            }
            var movie = await _movieRepository.GetMovieByIdAsync(request.MovieId);
            var doesHallExist = await _hallRepository.IdExistsAsync(request.HallId);
            if (movie == null)
            {
                return Result<ShowtimeDTO>.Fail("Nie znaleziono filmu o podanym Id.", "Błąd danych");
            }
            if (!doesHallExist)
            {
                return Result<ShowtimeDTO>.Fail("Nie znaleziono sali o podanym Id.", "Błąd danych");
            }
            var cleaningTimeBufor = 15;
            var showTimeEnd = request.StartTime.AddMinutes(movie.DurationMinutes + cleaningTimeBufor);
            var isHallOccupied = await _showtimeRepository.HasOverlappingShowtimeAsync(request.HallId, request.StartTime, showTimeEnd, request.ShowtimeId);
            if (isHallOccupied)
            {
                return Result<ShowtimeDTO>.Fail("W tym czasie w tej sali odbywa się już seans.", "Błąd danych");
            }
            var updatedShowtime = new ShowtimeDTO
            {
                Id = request.ShowtimeId,    
                MovieId = request.MovieId,
                HallId = request.HallId,
                StartTime = request.StartTime,
                EndTime = showTimeEnd,
                TicketPrice = request.TicketPrice
            };
            var isUpdated = await _showtimeRepository.UpdateShowtimeAsync(updatedShowtime);
            if (!isUpdated)
            {
                return Result<ShowtimeDTO>.Fail("Nie można edytować seansu, na który kupiono bilet.", "Błąd operacji");
            }
            return Result<ShowtimeDTO>.Ok(updatedShowtime, "Pomyślnie zaktualizowano seans.");
        }
    }
}
