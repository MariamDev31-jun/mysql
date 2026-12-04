CREATE TABLE products(
    id SERIAL PRIMARY KEY ,
    name TEXT NOT NULL ,
    price NUMERIC(10,2) CHECK(price>0) NOT NULL,
    stock INT NOT NULL CHECK(stock>= 0),
    supplier_id int REFERENCES suppliers(id)  ON DELETE CASCADE
);
--Q5.1
ALTER TABLE products ADD COLUMN category VARCHAR(255);
--Q5.2
ALTER TABLE products DROP COLUMN category;
--Q5.4
ALTER TABLE suppliers ALTER COLUMN name SET NOT NULL;