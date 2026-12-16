using FluentAssertions;
using Moq;
using System.ComponentModel.DataAnnotations;
using TicketSystem.Application.Movies;
using TicketSystem.Infrastructure.Interfaces;
using TicketSystem.Infrastructure.Models;

namespace TicketSystem.Application.Tests
{
    public class AddMovieCommandHandlerTests
    {
        readonly Mock<IMovieRepository> _repoMock = new();
        readonly AddMovieCommandHandler _handler;
        public AddMovieCommandHandlerTests()
        {
            _handler = new AddMovieCommandHandler(_repoMock.Object);
        }

        [Theory]
        [InlineData("")]
        [InlineData("   ")]
        [InlineData(null)]
        public async Task Handle_ShouldReturnFail_WhenTitleIsEmpty(string? title)
        {
            var command = new AddMovieCommand(title!, 120, 12, "https://example.com/poster.jpg", "opis");
            var result  = await _handler.Handle(command, CancellationToken.None);

            result.Success.Should().BeFalse();
            result.Message.Should().Contain("filmu bez tytułu");
            _repoMock.Verify(repo => repo.AddAsync(It.IsAny<MovieDTO>()), Times.Never);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-10)]
        public async Task Handle_ShouldReturnFail_WhenDurationIsNotPositive(int duration)
        {
            var command = new AddMovieCommand("Diuna", duration, 12, "https://example.com/poster.jpg", "opis");
            var result = await _handler.Handle(command, CancellationToken.None); 
            
            result.Success.Should().BeFalse();
            result.Message.Should().Contain("czasie trwania mniejszym");
            _repoMock.Verify(repo => repo.AddAsync(It.IsAny<MovieDTO>()), Times.Never);
        }

        [Theory]
        [InlineData(3)]
        [InlineData(15)]
        [InlineData(21)]
        public async Task Handle_ShouldReturnFail_WhenAgeRestricionIsInvalid(int age)
        {
            var command = new AddMovieCommand("Diuna", 155, age, "https://example.com/poster.jpg", "opis");
            var result = await _handler.Handle(command, CancellationToken.None);
            
            result.Success.Should().BeFalse();
            result.Message.Should().Contain("ograniczenia wiekowego");
            _repoMock.Verify(repo => repo.AddAsync(It.IsAny<MovieDTO>()), Times.Never);
        }
        [Theory]
        [InlineData("   ")]
        [InlineData("ftp://x.pl/a.jpg")]
        [InlineData("plakat.jpg")]
        public async Task Handle_ShouldReturnFail_WhenPosterUrlIsInvalid(string url)
        {
            var command = new AddMovieCommand("Diuna", 155, 12, url, "opis");
            var result = await _handler.Handle(command, CancellationToken.None);

            result.Success.Should().BeFalse();
            result.Message.Should().Contain("adresu URL plakatu");
            _repoMock.Verify(repo => repo.AddAsync(It.IsAny<MovieDTO>()), Times.Never);
        }

        [Fact]
        public async Task Handle_ShouldAddMovie_WhenDataIsValid()
        {
            var newId = Guid.NewGuid();
            _repoMock.Setup(repo => repo.AddAsync(It.IsAny<MovieDTO>())).ReturnsAsync(newId);
            var command  = new AddMovieCommand("    Diuna   ", 155, 12, "https://example.com/poster.jpg", "opis");
            var result = await _handler.Handle(command, CancellationToken.None);

            result.Success.Should().BeTrue();
            result.Data!.Id.Should().Be(newId);
            result.Data.Title.Should().Be("Diuna");
            _repoMock.Verify(repo => repo.AddAsync(It.IsAny<MovieDTO>()), Times.Once);
        }
        
    }
}
