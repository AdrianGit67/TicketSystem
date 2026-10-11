using MediatR;
using TicketSystem.Infrastructure.Entities;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Movies
{
    public record GetMovieByIdQuery(Guid MovieId) : IRequest<Result<MovieDTO>>;
    public class GetMovieByIdQueryHandler : IRequestHandler<GetMovieByIdQuery, Result<MovieDTO>>
    {
        readonly IMovieRepository _repository;
        public GetMovieByIdQueryHandler(IMovieRepository repository)
        {
            _repository = repository;
        }
        public async Task<Result<MovieDTO>> Handle(GetMovieByIdQuery request, CancellationToken cancellationToken)
        {
            var movie = await _repository.GetMovieByIdAsync(request.MovieId);
            if (movie == null)
            {
                return Result<MovieDTO>.Fail("Nie znaleziono filmu o podanym ID w repertuarze", "Błąd ID");
            }
            return Result<MovieDTO>.Ok(movie, "Pobrano film z repertuaru");
        }
    }
}
