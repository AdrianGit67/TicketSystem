using FluentAssertions;
using Microsoft.IdentityModel.Tokens;
using System.Net;
using System.Net.Http.Headers;
using System.Security.Cryptography;

namespace TicketSystem.Api.Tests
{
    public class TokenValidationTests : IClassFixture<TestApiFactory>
    {
        readonly TestApiFactory _factory;
        public TokenValidationTests(TestApiFactory factory)
        {
            _factory = factory;
        }

        [Fact]
        public async Task GetTickets_ShouldReturn401_WhenTokenExpired()
        {
            var client = _factory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", TokenCreator.CreateToken("client", minutes: -10));
            var response = await client.GetAsync("/users/me/tickets");
            response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        }
        [Fact]
        public async Task Request_ShouldReturn401_WhenAudienceIsInvalid()
        {
            var client = _factory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", TokenCreator.CreateToken("client", aud: "invalid-audience"));
            var response = await client.GetAsync("/users/me/tickets");
            response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        }
        [Fact]
        public async Task Request_ShouldReturn401_WhenTestKeyIsInvalid()
        {
            var client = _factory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", TokenCreator.CreateToken("client", testKey: new SymmetricSecurityKey(RandomNumberGenerator.GetBytes(32))));
            var response = await client.GetAsync("/users/me/tickets");
            response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        }
    }
}
