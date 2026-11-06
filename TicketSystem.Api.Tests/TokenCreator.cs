using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace TicketSystem.Api.Tests
{
    public static class TokenCreator
    {
        public const string TestIssuer = "https://test-issuer";
        public static readonly SymmetricSecurityKey TestKey =
            new(Encoding.UTF8.GetBytes("klucz-testowy-tylko-do-testow-integracyjnych"));

        public static string CreateToken(string role)
        {
            var descriptor = new SecurityTokenDescriptor
            {
                Issuer = TestIssuer,
                Audience = "ticket-api",
                Expires = DateTime.UtcNow.AddMinutes(5),
                SigningCredentials = new SigningCredentials(TestKey, SecurityAlgorithms.HmacSha256),
                Claims = new Dictionary<string, object>
                {
                    ["sub"] = "test-user-id",
                    ["roles"] = new[] { role }
                }
            };
            return new JsonWebTokenHandler().CreateToken(descriptor);
        }
    }
}
