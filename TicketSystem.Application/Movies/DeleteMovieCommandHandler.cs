using MediatR;
using TicketSystem.Infrastructure.Interfaces;

namespace TicketSystem.Application.Movies
{
    public record DeleteMovieCommand(Guid MovieId) : IRequest<Result<bool>>;
    public class DeleteMovieCommandHandler : IRequestHandler<DeleteMovieCommand, Result<bool>>
    {
        readonly IMovieRepository _repository;
        public DeleteMovieCommandHandler(IMovieRepository repository)
        {
            _repository = repository;
        }

        public async Task<Result<bool>> Handle(DeleteMovieCommand request, CancellationToken cancellationToken)
        {
            if (request.MovieId == Guid.Empty)
            {
                return Result<bool>.Fail("ID filmu nie może być puste", "Błąd ID");
            }
            var deleted = await _repository.DeleteMovieAsync(request.MovieId);
            if (deleted)
            {
                return Result<bool>.Ok(true, "Film został usunięty z repertuaru");
            }
            else
            {
                return Result<bool>.Fail("Nie znaleziono filmu o podanym ID", "Błąd ID");
            }
        }
    }
}
