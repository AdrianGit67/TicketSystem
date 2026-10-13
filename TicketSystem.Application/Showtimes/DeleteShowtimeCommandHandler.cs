using MediatR;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Showtimes
{
    public record DeleteShowtimeCommand(Guid ShowtimeId) : IRequest<Result<bool>>;
    public class DeleteShowtimeCommandHandler : IRequestHandler<DeleteShowtimeCommand, Result<bool>>
    {
        readonly IShowtimeRepository _repository;
        public DeleteShowtimeCommandHandler(IShowtimeRepository repository)
        {
            _repository = repository;
        }
        public async Task<Result<bool>> Handle(DeleteShowtimeCommand request, CancellationToken cancellationToken)
        {
            if(request.ShowtimeId == Guid.Empty)
            {
                return Result<bool>.Fail("Nie ma seansu o podanym ID", "Błąd ID");
            }
            var result = await _repository.DeleteShowtimeAsync(request.ShowtimeId);
            if(result)
            {
                return Result<bool>.Ok(true, "Seans został usunięty");
            }
            else
            {
                return Result<bool>.Fail("Nie udało się usunąć seansu", "Błąd usuwania");
            }
        }
    }
}
