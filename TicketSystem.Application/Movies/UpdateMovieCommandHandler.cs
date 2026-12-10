using MediatR;
using TicketSystem.Infrastructure.Models;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Movies
{
    public record UpdateMovieCommand(Guid Id, string Title, int DurationMinutes, int AgeRestriction, string PosterUrl) : IRequest<Result<MovieDTO>>;
    public class UpdateMovieCommandHandler : IRequestHandler<UpdateMovieCommand, Result<MovieDTO>>
    {
        readonly IMovieRepository _repository;
        public UpdateMovieCommandHandler(IMovieRepository repository)
        {
            _repository = repository;
        }
        public async Task<Result<MovieDTO>> Handle(UpdateMovieCommand request, CancellationToken cancellationToken)
        {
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
            if (!request.PosterUrl.StartsWith("http://") && !request.PosterUrl.StartsWith("https://"))
            {
                return Result<MovieDTO>.Fail("Niepoprawny format danych dla adresu URL plakatu", "Niepoprawny format danych");
            }   
            var movie = new MovieDTO
            {
                Id = request.Id,
                Title = request.Title.Trim(),
                DurationMinutes = request.DurationMinutes,
                AgeRestriction = request.AgeRestriction,
                PosterUrl = request.PosterUrl
            };
            var updated = await _repository.UpdateMovieAsync(movie);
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
