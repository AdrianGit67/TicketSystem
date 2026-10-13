using MediatR;
using TicketSystem.Infrastructure.Entities;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Showtimes
{
    public record GetShowtimesByDateQuery(DateOnly? Date) : IRequest<Result<IEnumerable<ShowtimeDetailsDTO>>>;
    public class GetShowtimesByDateQueryHandler : IRequestHandler<GetShowtimesByDateQuery, Result<IEnumerable<ShowtimeDetailsDTO>>>
    {
        readonly IShowtimeRepository _repository;
        public GetShowtimesByDateQueryHandler(IShowtimeRepository repository)
        {
            _repository = repository;
        }
        public async Task<Result<IEnumerable<ShowtimeDetailsDTO>>> Handle(GetShowtimesByDateQuery request, CancellationToken cancellationToken)
        {
            var showtimes = await _repository.GetShowtimesByDateAsync(request.Date);
            if(showtimes == null || !showtimes.Any())
            {
                return Result<IEnumerable<ShowtimeDetailsDTO>>.Fail("Brak seansów w podaną datę", "Brak danych");
            }
            return Result<IEnumerable<ShowtimeDetailsDTO>>.Ok(showtimes, "Pomyślnie pobrano seanse w podaną datę");
        }
    }
}
