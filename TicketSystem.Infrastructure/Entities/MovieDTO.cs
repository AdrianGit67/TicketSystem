
namespace TicketSystem.Infrastructure.Entities
{
    public class MovieDTO
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public int DurationMinutes { get; set; } = 0;
        public int AgeRestriction { get; set; } = 0;

    }
}
