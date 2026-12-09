using MediatR;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Halls
{
    public record DeleteHallCommand(Guid HallId) : IRequest<Result<bool>>;
    public class DeleteHallCommandHandler : IRequestHandler<DeleteHallCommand, Result<bool>>
    {
        readonly IHallRepository _repository;
        public DeleteHallCommandHandler(IHallRepository repository)
        {
            _repository = repository;
        }
        public async Task<Result<bool>> Handle(DeleteHallCommand request, CancellationToken cancellationToken)
        {
            if (request.HallId == Guid.Empty)
            {
                return Result<bool>.Fail("ID sali nie może być puste", "Błąd ID");
            }
            var exists = await _repository.IdExistsAsync(request.HallId);
            if (!exists)
            {
                return Result<bool>.Fail("Sala o podanym ID nie istnieje", "Błąd ID");
            }
            var deleted = await _repository.DeleteHallAsync(request.HallId);
            if (deleted)
            {
                return Result<bool>.Ok(true, "Sala została usunięta");
            }
            else
            {
                return Result<bool>.Fail("Nie można usunąć sali, która ma zaplanowane seanse", "Błąd danych");
            }
        }
    }
}
