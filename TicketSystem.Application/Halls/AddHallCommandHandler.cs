using MediatR;
using TicketSystem.Infrastructure.Entities;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Halls
{
    public record AddHallCommand(string Name, int TotalRows, int SeatsPerRow) : IRequest<Result<HallDTO>>;
    public class AddHallCommandHandler : IRequestHandler<AddHallCommand, Result<HallDTO>>
    {
        readonly IHallRepository _repository;
        public AddHallCommandHandler(IHallRepository repository)
        {
            _repository = repository;
        }
        public async Task<Result<HallDTO>> Handle(AddHallCommand request, CancellationToken cancellationToken)
        {
            var name = request.Name?.Trim();

            if (string.IsNullOrWhiteSpace(name))
            {
                return Result<HallDTO>.Fail("Nie można dodać sali bez nazwy", "Niepoprawny format danych");
            }
            if (request.TotalRows <= 0)
            {
                return Result<HallDTO>.Fail("Nie można dodać sali bez liczby rzędów", "Niepoprawny format danych");
            }
            if (request.SeatsPerRow <= 0)
            {
                return Result<HallDTO>.Fail("Nie można dodać sali bez liczby miejsc w rządzie", "Niepoprawny format danych");
            }
            var hall = new HallDTO
            {
                Name = name,
                TotalRows = request.TotalRows,
                SeatsPerRow = request.SeatsPerRow
            };
            var id = await _repository.AddAsync(hall);
            hall.Id = id;
            return Result<HallDTO>.Ok(hall, "Dodano nową salę");
        }
    }
}
