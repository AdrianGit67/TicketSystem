using System;
using System.Collections.Generic;
using System.Text;

namespace TicketSystem.Infrastructure.Models
{
    public class ShowtimeDetailsDTO
    {
        public Guid Id { get; set; }
        public Guid MovieId { get; set; }
        public Guid HallId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public double TicketPrice { get; set; } = 0;
        public bool HasTickets { get; set; } = false;
    }
}
