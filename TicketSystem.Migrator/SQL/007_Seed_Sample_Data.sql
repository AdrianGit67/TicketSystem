INSERT INTO halls (id, name, totalrows, seatsperrow)
SELECT * FROM (VALUES
    ('11111111-0000-0000-0000-000000000001'::uuid, 'Sala 1', 8, 12),
    ('11111111-0000-0000-0000-000000000002', 'Sala 2', 6, 10)
) AS v
WHERE NOT EXISTS (SELECT 1 FROM halls);

INSERT INTO movies (id, title, durationminutes, agerestriction, posterurl, description)
SELECT * FROM (VALUES
    ('22222222-0000-0000-0000-000000000001'::uuid, 'Diuna: Część druga', 166, 12,
     'https://placehold.co/400x600/png?text=Diuna',
     'Paul Atryda łączy siły z Fremenami, by pomścić swój ród i powstrzymać Harkonnenów. Na pustynnej planecie Arrakis musi wybierać między miłością do Chani a przyszłością, którą widzi w swoich wizjach.'),
    ('22222222-0000-0000-0000-000000000002', 'W głowie się nie mieści 2', 96, 0,
     'https://placehold.co/400x600/png?text=W+g%C5%82owie+si%C4%99+nie+mie%C5%9Bci+2',
     'Riley wchodzi w wiek nastoletni, a w centrali jej umysłu pojawiają się nowe emocje z Niepokojem na czele. Radość, Smutek i reszta ekipy muszą odnaleźć się w zupełnie nowej sytuacji.'),
    ('22222222-0000-0000-0000-000000000003', 'Oppenheimer', 180, 16,
     'https://placehold.co/400x600/png?text=Oppenheimer',
     'Historia J. Roberta Oppenheimera, fizyka, który pokierował projektem Manhattan. Film opowiada o wyścigu z czasem przy budowie bomby atomowej i o cenie, jaką naukowiec zapłacił za swoje odkrycie.'),
    ('22222222-0000-0000-0000-000000000004', 'Spider-Man: Poprzez multiwersum', 140, 7,
     'https://placehold.co/400x600/png?text=Spider-Man',
     'Miles Morales trafia do multiwersum, gdzie spotyka społeczność Spider-Ludzi strzegących równowagi między światami. Gdy ich zasady stają w sprzeczności z tym, co uważa za słuszne, musi sam wybrać, kim chce być.')
) AS v
WHERE NOT EXISTS (SELECT 1 FROM movies);

INSERT INTO showtimes (id, movieid, hallid, starttime, endtime, ticketprice)
SELECT
    gen_random_uuid(),
    p.movieid,
    p.hallid,
    (current_date + d + p.godzina) AT TIME ZONE 'Europe/Warsaw',
    ((current_date + d + p.godzina) AT TIME ZONE 'Europe/Warsaw') + interval '1 minute' * (m.durationminutes + 15),
    p.cena
FROM (VALUES
    ('22222222-0000-0000-0000-000000000001'::uuid, '11111111-0000-0000-0000-000000000001'::uuid, time '15:00', 28.00),
    ('22222222-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', '19:00', 22.00),
    ('22222222-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000002', '16:00', 28.00),
    ('22222222-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000002', '20:00', 25.00)
) AS p(movieid, hallid, godzina, cena)
JOIN movies m ON m.id = p.movieid
JOIN halls h ON h.id = p.hallid
CROSS JOIN generate_series(1, 3) AS d
WHERE NOT EXISTS (SELECT 1 FROM showtimes);
