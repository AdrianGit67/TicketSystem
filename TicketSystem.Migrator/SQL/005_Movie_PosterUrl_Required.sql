UPDATE movies SET posterurl = 'brak plakatu' WHERE posterurl IS NULL;
ALTER TABLE movies ALTER COLUMN posterurl SET NOT NULL;