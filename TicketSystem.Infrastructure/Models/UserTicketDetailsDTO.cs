using System;
using System.Collections.Generic;
using System.Text;

namespace TicketSystem.Infrastructure.Models
{
    public class UserTicketDetailsDTO
    {
        public Guid TicketId { get; set; }
        public string MovieTitle { get; set; } = string.Empty;
        public string HallName { get; set; } = string.Empty;
        public DateTime StartTime { get; set; }
        public int RowNumber { get; set; }
        public int SeatNumber { get; set; }
        public string Status { get; set; } = string.Empty;
    }
}
