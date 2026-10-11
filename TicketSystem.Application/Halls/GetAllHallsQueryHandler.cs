using MediatR;
using TicketSystem.Infrastructure.Entities;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Halls
{
    public record GetAllHallsQuery : IRequest<Result<IEnumerable<HallDTO>>>;
    public class GetAllHallsQueryHandler : IRequestHandler<GetAllHallsQuery, Result<IEnumerable<HallDTO>>>
    {
        readonly IHallRepository _hallRepository;
        public GetAllHallsQueryHandler(IHallRepository hallRepository)
        {
            _hallRepository = hallRepository;
        }

        public async Task<Result<IEnumerable<HallDTO>>> Handle(GetAllHallsQuery request, CancellationToken cancellationToken)
        {
            var halls = await _hallRepository.GetAllAsync();
            return Result<IEnumerable<HallDTO>>.Ok(halls, "Pobrano sale");
        }
    }
}
