using MediatR;
using TicketSystem.Infrastructure.Models;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Movies
{
    public record UpdateMovieCommand(Guid Id, string Title, int DurationMinutes, int AgeRestriction, string PosterUrl, string Description) : IRequest<Result<MovieDTO>>;
    public class UpdateMovieCommandHandler : IRequestHandler<UpdateMovieCommand, Result<MovieDTO>>
    {
        readonly IMovieRepository _movieRepository;
        readonly IShowtimeRepository _showtimeRepository;
        public UpdateMovieCommandHandler(IMovieRepository repository, IShowtimeRepository showtimeRepository)
        {
            _movieRepository = repository;
            _showtimeRepository = showtimeRepository;
        }
        public async Task<Result<MovieDTO>> Handle(UpdateMovieCommand request, CancellationToken cancellationToken)
        {
            var description = request.Description?.Trim();
            if (string.IsNullOrWhiteSpace(request.Title))
            {
                return Result<MovieDTO>.Fail("Tytuł filmu nie może być pusty", "Niepoprawny format danych");
            }

            if (request.DurationMinutes <= 0)
            {
                return Result<MovieDTO>.Fail("Czas trwania musi być większy niż 0", "Niepoprawny format danych");
            }

            if (request.AgeRestriction is not (0 or 7 or 12 or 16 or 18))
            {
                return Result<MovieDTO>.Fail("Niepoprawna kategoria wiekowa", "Niepoprawny format danych");
            }
            if (request.PosterUrl.Length > 255)
            {
                return Result<MovieDTO>.Fail("Adres URL plakatu jest zbyt długi", "Niepoprawny format danych");
            }
            if (string.IsNullOrWhiteSpace(request.PosterUrl) || (!request.PosterUrl.StartsWith("http://") && !request.PosterUrl.StartsWith("https://")))
            {
                return Result<MovieDTO>.Fail("Niepoprawny format danych dla adresu URL plakatu", "Niepoprawny format danych");
            }   
            if (string.IsNullOrWhiteSpace(description))
            {
                return Result<MovieDTO>.Fail("Opis nie może być pusty", "Niepoprawny format danych");
            }
            if (description.Length > 1000)
            {
                return Result<MovieDTO>.Fail("Opis jest zbyt długi", "Niepoprawny format danych");
            }
            var oldMovie = await _movieRepository.GetMovieByIdAsync(request.Id);
            if (oldMovie == null)
            {
                return Result<MovieDTO>.Fail("Nie znaleziono filmu o podanym identyfikatorze", "Niepoprawny format danych");
            }
            var showtimes = await _showtimeRepository.GetShowtimesByMovieIdAsync(request.Id);
            if (showtimes.Any() && (request.DurationMinutes != oldMovie.DurationMinutes))
            {
                return Result<MovieDTO>.Fail("Nie można zmienić czasu trwania filmu, który ma seanse", "Niepoprawny format danych");
            }
            var movie = new MovieDTO
            {
                Id = request.Id,
                Title = request.Title.Trim(),
                DurationMinutes = request.DurationMinutes,
                AgeRestriction = request.AgeRestriction,
                PosterUrl = request.PosterUrl,
                Description = description
            };
            var updated = await _movieRepository.UpdateMovieAsync(movie);
            if(updated)
            {
                return Result<MovieDTO>.Ok(movie, "Film został zaktualizowany");
            }
            else
            {
                return Result<MovieDTO>.Fail("Nie udało się zaktualizować filmu", "Błąd podczas aktualizacji danych");
            }
        }
    }
}
