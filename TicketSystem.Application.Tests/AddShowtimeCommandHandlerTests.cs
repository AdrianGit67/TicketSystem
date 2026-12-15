using FluentAssertions;
using Moq;
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using TicketSystem.Application.Showtimes;
using TicketSystem.Infrastructure.Interfaces;
using TicketSystem.Infrastructure.Models;

namespace TicketSystem.Application.Tests
{
    public class AddShowtimeCommandHandlerTests
    {
        readonly Mock<IShowtimeRepository> _showtimeRepoMock = new();
        readonly Mock<IMovieRepository> _movieRepoMock = new();
        readonly Mock<IHallRepository> _hallRepoMock = new();
        readonly AddShowtimeCommandHandler _handler;
        readonly Guid _movieId = Guid.NewGuid();
        readonly Guid _hallId = Guid.NewGuid();
        readonly DateTime _startTime = DateTime.UtcNow.AddDays(1);

        public AddShowtimeCommandHandlerTests()
        {
            _movieRepoMock.Setup(repo => repo.GetMovieByIdAsync(_movieId)).ReturnsAsync(new MovieDTO { Id = _movieId, Title = "Diuna", DurationMinutes = 120 });
            _hallRepoMock.Setup(repo => repo.IdExistsAsync(_hallId)).ReturnsAsync(true);
            _showtimeRepoMock.Setup(repo => repo.HasOverlappingShowtimeAsync(It.IsAny<Guid>(), It.IsAny<DateTime>(), It.IsAny<DateTime>(), It.IsAny<Guid>())).ReturnsAsync(false);
            _handler = new AddShowtimeCommandHandler(_showtimeRepoMock.Object, _movieRepoMock.Object, _hallRepoMock.Object);
        }
        AddShowtimeCommand ValidCommand() => new(_movieId, _hallId, _startTime, 25.00);
        [Fact]
        public async Task Handle_ShouldReturnFail_WhenStartTimeIsInPast()
        {
            var command = ValidCommand() with { StartTime = DateTime.UtcNow.AddDays(-1) };
            var result = await _handler.Handle(command, CancellationToken.None);

            result.Success.Should().BeFalse();
            result.Message.Should().Contain("być w przeszłości");
            _showtimeRepoMock.Verify(repo => repo.AddAsync(It.IsAny<ShowtimeDTO>()), Times.Never);
        }
        [Fact]
        public async Task Handle_ShouldReturnFail_WhenMovieDoesNotExist()
        {
            var command = ValidCommand() with { MovieId = Guid.NewGuid() };
            var result = await _handler.Handle(command, CancellationToken.None);

            result.Success.Should().BeFalse();
            result.Message.Should().Contain("filmu o podanym Id");
            _showtimeRepoMock.Verify(repo => repo.AddAsync(It.IsAny<ShowtimeDTO>()), Times.Never);
        }
        [Fact]
        public async Task Handle_ShouldReturnFail_WhenHallDoesNotExists()
        {
            var command = ValidCommand() with { HallId = Guid.NewGuid() };
            var result = await _handler.Handle(command, CancellationToken.None);

            result.Success.Should().BeFalse();
            result.Message.Should().Contain("sali o podanym Id");
            _showtimeRepoMock.Verify(repo => repo.AddAsync(It.IsAny<ShowtimeDTO>()), Times.Never);
        }
        [Fact]
        public async Task Handle_ShouldReturnFail_WhenHallIsOccupied()
        {
            var command = ValidCommand();
            _showtimeRepoMock.Setup(repo => repo.HasOverlappingShowtimeAsync(It.IsAny<Guid>(), It.IsAny<DateTime>(), It.IsAny<DateTime>(), It.IsAny<Guid>())).ReturnsAsync(true);
            var result = await _handler.Handle(command, CancellationToken.None);

            result.Success.Should().BeFalse();
            result.Message.Should().Contain("sali odbywa się już seans");
            _showtimeRepoMock.Verify(repo => repo.AddAsync(It.IsAny<ShowtimeDTO>()), Times.Never);
        }
        [Fact]
        public async Task Handle_ShouldAddShowtime_WhenEndTimeIncludingCleaningBuffer()
        {
            var newId = Guid.NewGuid();
            _showtimeRepoMock.Setup(repo => repo.AddAsync(It.IsAny<ShowtimeDTO>())).ReturnsAsync(newId);
            var expectedEndTime = _startTime.AddMinutes(120 + 15); 
            var result = await _handler.Handle(ValidCommand(), CancellationToken.None);

            result.Success.Should().BeTrue();
            result.Data!.Id.Should().Be(newId);
            result.Data.EndTime.Should().Be(expectedEndTime);
            _showtimeRepoMock.Verify(repo => repo.HasOverlappingShowtimeAsync(_hallId, _startTime, expectedEndTime, Guid.Empty), Times.Once);
            _showtimeRepoMock.Verify(repo => repo.AddAsync(It.IsAny<ShowtimeDTO>()), Times.Once);
        }
        [Fact]
        public async Task Handle_ShouldAllowFreeShowtime_WhenPriceIsZero()
        {
            var command = ValidCommand() with { TicketPrice = 0.00 };
            var result = await _handler.Handle(command, CancellationToken.None);

            result.Success.Should().BeTrue();
        }
    }
}
