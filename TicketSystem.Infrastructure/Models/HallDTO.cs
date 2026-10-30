using System;
using System.Collections.Generic;
using System.Text;

namespace TicketSystem.Infrastructure.Models
{
    public class HallDTO
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int TotalRows { get; set; } = 0;
        public int SeatsPerRow { get; set; } = 0;
    }
}
