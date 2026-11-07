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

        public static string CreateToken(string role, int minutes = 5, string aud = "ticket-api", SymmetricSecurityKey? testKey = null, string sub = "test-user-id")
        {
            var descriptor = new SecurityTokenDescriptor
            {
                Issuer = TestIssuer,
                Audience = aud,
                Expires = DateTime.UtcNow.AddMinutes(minutes),
                SigningCredentials = new SigningCredentials(testKey ?? TestKey, SecurityAlgorithms.HmacSha256),
                Claims = new Dictionary<string, object>
                {
                    ["sub"] = sub,
                    ["roles"] = new[] { role }
                }
            };
            return new JsonWebTokenHandler().CreateToken(descriptor);
        }
    }
}
