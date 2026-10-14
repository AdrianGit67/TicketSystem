using System;
using System.Collections.Generic;
using System.Text;

namespace TicketSystem.Infrastructure.Entities
{
    public class TicketDetailsDTO
    {
        public Guid Id { get; set; }
        public Guid ShowtimeId { get; set; }
        public string UserId { get; set; } = string.Empty;
        public int RowNumber { get; set; }
        public int SeatNumber { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
