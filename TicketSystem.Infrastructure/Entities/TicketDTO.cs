using System;
using System.Collections.Generic;
using System.Text;

namespace TicketSystem.Infrastructure.Entities
{
    public class TicketDTO
    {
        public Guid Id { get; set; }
        public int RowNumber { get; set; }
        public int SeatNumber { get; set; }
        public string Status { get; set; } = string.Empty;
    }
}
