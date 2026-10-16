using Xunit;
using FluentAssertions;
using Microsoft.Extensions.Logging;
using Moq;
using TicketSystem.Application.Showtimes;
using TicketSystem.Infrastructure.Interfaces;
using TicketSystem.Infrastructure.Models;
using System.ComponentModel.DataAnnotations;
using System.Collections.Immutable;

namespace TicketSystem.Application.Tests
{
    public class ReserveSeatsCommandHandlerTests
    {
        [Fact]
        public async Task Handle_ShouldReturnFail_WhenSeatsListIsEmpty()
        {
            var hallRepoMock = new Mock<IHallRepository>();
            var ticketRepoMock = new Mock<ITicketRepository>();
            var showtimeRepoMock = new Mock<IShowtimeRepository>();
            var loggerMock = new Mock<ILogger<ReserveSeatsCommandHandler>>();
            showtimeRepoMock.Setup(repo => repo.GetShowtimeById(It.IsAny<Guid>())).ReturnsAsync(new ShowtimeDTO { StartTime = DateTime.UtcNow.AddDays(1) });

            var handler = new ReserveSeatsCommandHandler(hallRepoMock.Object, ticketRepoMock.Object, showtimeRepoMock.Object, loggerMock.Object);

            var command = new ReserveSeatsCommand(
                ShowtimeId: Guid.NewGuid(),
                UserId: "test_user",
                SeatsToReserve: new List<SeatSelection>());

            var result = await handler.Handle(command, CancellationToken.None);

            result.Success.Should().BeFalse();
            result.Message.Should().Be("Brak miejsc do rezerwacji");
        }
        [Fact]
        public async Task Handle_ShouldReturnFail_WhenSeatIsAleadyTaken()
        {
            var hallRepoMock = new Mock<IHallRepository>();
            var ticketRepoMock = new Mock<ITicketRepository>();
            var showtimeRepoMock = new Mock<IShowtimeRepository>();
            var loggerMock = new Mock<ILogger<ReserveSeatsCommandHandler>>();

            var showtimeId = Guid.NewGuid();

            showtimeRepoMock.Setup(repo => repo.GetShowtimeById(It.IsAny<Guid>())).ReturnsAsync(new ShowtimeDTO { Id = showtimeId, StartTime = DateTime.UtcNow.AddDays(1) });
            hallRepoMock.Setup(repo => repo.GetHallByShowtimeIdAsync(It.IsAny<Guid>())).ReturnsAsync(new HallDTO { TotalRows = 10, SeatsPerRow = 10 });
            var existingTickets = new List<TicketDTO>
            {
                new TicketDTO {RowNumber = 5, SeatNumber = 5, Status = "Kupiony"}
            };
            ticketRepoMock.Setup(repo => repo.GetTicketsByShowtimeIdAsync(It.IsAny<Guid>())).ReturnsAsync(existingTickets);

            var handler = new ReserveSeatsCommandHandler(hallRepoMock.Object, ticketRepoMock.Object, showtimeRepoMock.Object, loggerMock.Object);

            var command = new ReserveSeatsCommand(
                ShowtimeId: Guid.NewGuid(),
                UserId: "test_user",
                SeatsToReserve: new List<SeatSelection> { new SeatSelection(5, 5) });

            var result = await handler.Handle(command, CancellationToken.None);

            result.Success.Should().BeFalse();
            result.Message.Should().Contain("już zajęte");
        }
    }
}
