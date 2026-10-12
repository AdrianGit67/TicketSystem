using MediatR;
using TicketSystem.Infrastructure.Entities;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Showtimes
{
    public record GetShowtimeByMovieIdQuery(Guid MovieId) : IRequest<Result<IEnumerable<ShowtimeDetailsDTO>>>;
    internal class GetShowtimeByMovieIdQueryHandler : IRequestHandler<GetShowtimeByMovieIdQuery, Result<IEnumerable<ShowtimeDetailsDTO>>>
    {
        readonly IShowtimeRepository _repository;
        public GetShowtimeByMovieIdQueryHandler(IShowtimeRepository repository)
        {
            _repository = repository;
        }
        public async Task<Result<IEnumerable<ShowtimeDetailsDTO>>> Handle(GetShowtimeByMovieIdQuery request, CancellationToken cancellationToken)
        {
            var showtimes = await _repository.GetShowtimesByMovieIdAsync(request.MovieId);
            if(showtimes == null || !showtimes.Any())
            {
                return Result<IEnumerable<ShowtimeDetailsDTO>>.Fail("Nie znaleziono seansów dla podanego ID filmu.", "Błąd ID");
            }
            return Result<IEnumerable<ShowtimeDetailsDTO>>.Ok(showtimes, "Pomyślnie pobrano seanse dla podanego ID filmu.");
        }
    }
}
