using System;
using System.Collections.Generic;
using System.Text;

namespace TicketSystem.Infrastructure.Entities
{
    public class ShowtimeDetailsDTO
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public DateTime StartTime { get; set; }
        public double TicketPrice { get; set; } = 0;
    }
}
