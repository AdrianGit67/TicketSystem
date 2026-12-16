using MediatR;
using TicketSystem.Infrastructure.Models;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Movies
{
    public record AddMovieCommand(string Title, int DurationMinutes, int AgeRestriction, string PosterUrl, string Description) : IRequest<Result<MovieDTO>>;
    public class AddMovieCommandHandler : IRequestHandler<AddMovieCommand, Result<MovieDTO>>
    {
        readonly IMovieRepository _repository;
        public AddMovieCommandHandler(IMovieRepository repository)
        {
            _repository = repository;
        }
        public async Task<Result<MovieDTO>> Handle(AddMovieCommand request, CancellationToken cancellationToken)
        {
            var title = request.Title?.Trim();
            if (string.IsNullOrWhiteSpace(title))
            {
                return Result<MovieDTO>.Fail("Nie można dodać filmu bez tytułu", "Niepoprawny format danych");
            }
            if (request.DurationMinutes <= 0)
            {
                return Result<MovieDTO>.Fail("Nie można dodać filmu o czasie trwania mniejszym lub równym 0 minut", "Niepoprawny format danych");
            }
            if (request.AgeRestriction is not (0 or 7 or 12 or 16 or 18))
            {
                return Result<MovieDTO>.Fail("Niepoprawna wartość ograniczenia wiekowego", "Niepoprawny format danych");
            }
            if (string.IsNullOrWhiteSpace(request.PosterUrl) || (!request.PosterUrl.StartsWith("http://") && !request.PosterUrl.StartsWith("https://")))
            {
                return Result<MovieDTO>.Fail("Niepoprawny format danych dla adresu URL plakatu", "Niepoprawny format danych");
            }
            if (request.PosterUrl.Length > 255)
            {
                return Result<MovieDTO>.Fail("Adres URL plakatu jest zbyt długi", "Niepoprawny format danych");
            }
            var description = request.Description?.Trim();
            if (string.IsNullOrWhiteSpace(description))
            {
                return Result<MovieDTO>.Fail("Nie można dodać filmu bez opisu", "Niepoprawny format danych");
            }
            if (description.Length > 1000)
            {
                return Result<MovieDTO>.Fail("Opis jest zbyt długi", "Niepoprawny format danych");
            }
            var movie = new MovieDTO
            { 
                Title = title,
                DurationMinutes = request.DurationMinutes,
                AgeRestriction = request.AgeRestriction,
                PosterUrl = request.PosterUrl,
                Description = description
            };
            var id = await _repository.AddAsync(movie);
            movie.Id = id;
            return Result<MovieDTO>.Ok(movie, "Dodano nowy film");

        }
    }
}
