using FluentAssertions;
using MediatR;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using System;
using System.Collections.Generic;
using System.Net;
using System.Net.Http.Headers;
using System.Text;
using TicketSystem.Application;
using TicketSystem.Application.Tickets;
using TicketSystem.Infrastructure.Models;

namespace TicketSystem.Api.Tests
{
    public class TicketEndpointsTests : IClassFixture<TestApiFactory>
    {
        readonly TestApiFactory _factory;
        public TicketEndpointsTests(TestApiFactory factory)
        {
            _factory = factory;
        }
        [Fact]
        public async Task GetTickets_Return200_ShouldUseUserIdFromToken()
        {
            var senderMock = new Mock<ISender>();
            senderMock.Setup(sender => sender.Send(It.IsAny<GetTicketsByUserIdQuery>(), It.IsAny<CancellationToken>())).ReturnsAsync(
                Result<IEnumerable<UserTicketDetailsDTO>>.Ok(new List<UserTicketDetailsDTO>(), "Pomyślnie pobrano bilety użytkownika"));
            using var factory = _factory.WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.AddSingleton(senderMock.Object);
                });
            });
            var client = factory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", TokenCreator.CreateToken("client", sub: "abc-123"));
            var response = await client.GetAsync("/users/me/tickets");
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            senderMock.Verify(sender => sender.Send(It.Is<GetTicketsByUserIdQuery>(q => q.UserId == "abc-123"), It.IsAny<CancellationToken>()), Times.Once);
        }
    }
}
