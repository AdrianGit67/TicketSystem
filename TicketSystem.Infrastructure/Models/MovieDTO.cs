
namespace TicketSystem.Infrastructure.Models
{
    public class MovieDTO
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public int DurationMinutes { get; set; } = 0;
        public int AgeRestriction { get; set; } = 0;
        public string PosterUrl { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;

    }
}
