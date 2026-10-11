CREATE TABLE movies (
    id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    durationminutes INT NOT NULL,
    agerestriction INT NOT NULL DEFAULT 0,
    createdat TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE halls (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    totalrows INT NOT NULL,
    seatsperrow INT NOT NULL
);

CREATE TABLE showtimes (
    id UUID PRIMARY KEY,
    movieid UUID NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
    hallid UUID NOT NULL REFERENCES halls(id) ON DELETE CASCADE,
    starttime TIMESTAMP WITH TIME ZONE NOT NULL,
    endtime TIMESTAMP WITH TIME ZONE NOT NULL,
    ticketprice DECIMAL(10, 2) NOT NULL
);

CREATE TABLE tickets (
    id UUID PRIMARY KEY,
    showtimeid UUID NOT NULL REFERENCES showtimes(id) ON DELETE CASCADE,
    userid VARCHAR(255) NOT NULL,
    rownumber INT NOT NULL,
    seatnumber INT NOT NULL,
    status VARCHAR(50) NOT NULL,
    createdat TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_showtime_seat UNIQUE (showtimeid, rownumber, seatnumber)
);