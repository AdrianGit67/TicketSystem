using System;
using System.Collections.Generic;
using System.Text;

namespace TicketSystem.Infrastructure.Entities
{
    public class ShowtimeDTO
    {
        public Guid Id { get; set; }
        public Guid MovieId { get; set; }
        public Guid HallId { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public double TicketPrice { get; set; } = 0;
    }
}
