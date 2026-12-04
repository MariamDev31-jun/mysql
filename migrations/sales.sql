CREATE TABLE sales (
    id SERIAL PRIMARY KEY ,
    product_id INT REFERENCES products(id) NOT NULL ,
    quantity_sold INT CHECK(quantity_sold > 0) NOT NULL,
    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
INSERT INTO sales (product_id, quantity_sold)
VALUES
    (1, 2),
    (2, 5);
