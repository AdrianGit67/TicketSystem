using MediatR;
using TicketSystem.Infrastructure.Entities;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Movies
{
    public record GetAllMoviesQuery : IRequest<Result<IEnumerable<MovieDTO>>>;
    public class GetAllMoviesQueryHandler : IRequestHandler<GetAllMoviesQuery, Result<IEnumerable<MovieDTO>>>
    {
        readonly IMovieRepository _repository;
        public GetAllMoviesQueryHandler(IMovieRepository repository)
        {
            _repository = repository;
        }
        public async Task<Result<IEnumerable<MovieDTO>>> Handle(GetAllMoviesQuery request, CancellationToken cancellationToken)
        {
            var movies = await _repository.GetAllAsync();
            return Result<IEnumerable<MovieDTO>>.Ok(movies, "Pobrano repertuar");
        }
    }
}
