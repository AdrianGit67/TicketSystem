ALTER TABLE tickets 
ADD CONSTRAINT uq_tickets_showtime_seat 
UNIQUE (showtimeid, rownumber, seatnumber);