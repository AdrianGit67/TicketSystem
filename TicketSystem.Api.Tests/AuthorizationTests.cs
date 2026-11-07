using FluentAssertions;
using MediatR;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using TicketSystem.Application;
using TicketSystem.Application.Movies;
using TicketSystem.Application.Tickets;
using TicketSystem.Infrastructure.Models;
namespace TicketSystem.Api.Tests
{
    public class AuthorizationTests : IClassFixture<TestApiFactory>
    {
        readonly TestApiFactory _factory;
        public AuthorizationTests(TestApiFactory factory)
        {
            _factory = factory;
        }

        [Fact]
        public async Task AddMovie_ShouldReturn401_WhenNoToken()
        {
            var movie = new { title = "Diuna", durationMinutes = 155, ageRestriction = 12 };
            var client = _factory.CreateClient();
            var response = await client.PostAsJsonAsync("/movies", movie);

            response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        }
        [Fact]
        public async Task GetMovies_ShouldReturn200_WhenNoToken()
        {
            var senderMock = new Mock<ISender>();
            senderMock.Setup(sender => sender.Send(It.IsAny<GetAllMoviesQuery>(), It.IsAny<CancellationToken>())).ReturnsAsync(
                Result<IEnumerable<MovieDTO>>.Ok(new List<MovieDTO>(), "Pobrano repertuar"));
            using var factory = _factory.WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.AddSingleton(senderMock.Object);
                });

            });
            var client = factory.CreateClient();
            var response = await client.GetAsync("/movies");

            response.StatusCode.Should().Be(HttpStatusCode.OK);
            senderMock.Verify(sender => sender.Send(It.IsAny<GetAllMoviesQuery>(), It.IsAny<CancellationToken>()), Times.Once);
        }
        [Fact]
        public async Task AddMovie_ShouldReturn403_WhenTokenHasWrongRole()
        {
            var client = _factory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", TokenCreator.CreateToken("client"));
            var movie = new { title = "Diuna", durationMinutes = 155, ageRestriction = 12 };
            var response = await client.PostAsJsonAsync("/movies", movie);
            response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        }
        [Fact]
        public async Task AddMovie_ShouldReturn200_WhenUserIsAdmin()
        {
            var senderMock = new Mock<ISender>();
            senderMock.Setup(sender => sender.Send(It.IsAny<AddMovieCommand>(), It.IsAny<CancellationToken>())).ReturnsAsync(
                Result<MovieDTO>.Ok(new MovieDTO(), "Dodano nowy film"));
            using var factory = _factory.WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.AddSingleton(senderMock.Object);
                });
            });
            var client = factory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", TokenCreator.CreateToken("admin"));
            var movie = new { title = "Diuna", durationMinutes = 155, ageRestriction = 12 };
            var response = await client.PostAsJsonAsync("/movies", movie);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            senderMock.Verify(sender => sender.Send(It.IsAny<AddMovieCommand>(), It.IsAny<CancellationToken>()), Times.Once);
        }
        [Fact]
        public async Task GetTickets_ShouldReturn403_WhenTokenHasWrongRole()
        {
            var client = _factory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", TokenCreator.CreateToken("admin"));
            var response = await client.GetAsync("/users/me/tickets");
            response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        }
    }
}
