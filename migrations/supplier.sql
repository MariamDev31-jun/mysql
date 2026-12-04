CREATE TABLE suppliers (
    id SERIAL  PRIMARY KEY ,
    name TEXT NOT NULL ,
    number TEXT  NOT NULL
);
--Q5.3
ALTER TABLE suppliers ALTER COLUMN number TYPE VARCHAR(15);
