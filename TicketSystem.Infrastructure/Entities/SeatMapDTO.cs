using System;
using System.Collections.Generic;
using System.Text;

namespace TicketSystem.Infrastructure.Entities
{
    public class SeatMapDTO
    {
        public List<TicketDTO> Tickets { get; set; } = new List<TicketDTO>();
    }
}
