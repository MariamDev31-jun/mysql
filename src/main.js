//part two in schema.png file
//part3
//Q1 in migrations/product
//Q2 in migrations/supplier
//Q3 in migrations/sales

const {config} = require('dotenv');
config();
const express = require('express');
const app = express();
//Q1
const {Pool} = require('pg');
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
});
app.use(express.json());
app.get('/health', async (req, res, next) => {
    try {
        const {rows} = await pool.query('SELECT 1+1 AS result');

        res.status(200).json({
            message: "Database is connected", data: rows[0]
        });
    } catch (error) {
        next(error);
    }
});

//Q2.1
app.post('/products', async (req, res, next) => {
    try {
        const {name, price, stock, supplier_id} = req.body;

        const {rows} = await pool.query(`INSERT INTO products (name, price, stock, supplier_id)
                                         VALUES ($1, $2, $3, $4) RETURNING *`, [name, price, stock, supplier_id]);
        res.status(201).json({
            message: "Product Added", data: rows[0]
        });

    } catch (error) {
        next(error);
    }
});


//Q2.2
app.get('/products', async (req, res, next) => {
    try {
        const {rows} = await pool.query(`SELECT *
                                         FROM products`);
        res.status(200).json({
            message: "Products retrieved successfully", data: rows
        });
    } catch (error) {
        next(error);
    }
});


//Q2.3
app.get('/products/:id', async (req, res, next) => {
    try {
        const {id} = req.params;
        const {rows} = await pool.query('select * from products where id=$1', [id]);
        if (rows.length === 0) {
            const error = new Error('Product not found');
            error.cause = 404;
            throw error;
        }
        res.status(200).json({
            message: "Product retrieved successfully", data: rows[0]
        });
    } catch (error) {
        next(error);
    }
});
app.patch('/products/:id', async (req, res, next) => {
    try {
        const {id} = req.params;
        const {name, price, stock, supplier_id} = req.body;
        const {rows} = await pool.query(`update products
                                         SET name=$1,
                                             price=$2,
                                             stock=$3,
                                             supplier_id=$4
                                         where id = $5 RETURNING *`, [name, price, stock, supplier_id, id]);
        if (rows.length === 0) {
            const error = new Error('Product not found');
            error.cause = 404;
            throw error;
        }
        res.status(200).json({message: "Product Updated successfully", Data: rows[0]});
    } catch (error) {
        next(error);
    }
});
//Q2.5
app.delete('/products/:id', async (req, res, next) => {
    try {
        const {id} = req.params;
        const {rows} = await pool.query(`delete
                                         from products
                                         where id = $1 RETURNING *`, [id]);
        if (rows.length === 0) {
            const error = new Error('Product not found');
            error.cause = 404;
            throw error;
        }
        res.status(200).json({message: "Product Deleted successfully", Data: rows[0]});
    } catch (error) {
        next(error);
    }
})
// Q3.1 - Create Supplier
app.post('/suppliers', async (req, res, next) => {
    try {
        const {name, number} = req.body;
        const {rows} = await pool.query('INSERT INTO suppliers (name,number)VALUES($1,$2)RETURNING *', [name, number]);
        res.status(201).json({message: "done", data: rows[0]});
    } catch (error) {
        next(error);
    }

});
//Q3.2- Retrieve All Suppliers
app.get('/suppliers', async (req, res, next) => {
    try {
        const {rows} = await pool.query('SELECT * FROM suppliers');
        res.status(200).json({message: "Suppliers retrieved successfully", data: rows});
    } catch (error) {
        next(error);
    }
})
// Q3.3 - Update Supplier
app.patch('/suppliers/:id', async (req, res, next) => {
    try {
        const {id} = req.params;
        const {name, number} = req.body;
        const {rows} = await pool.query('UPDATE suppliers SET name=$1,number=$2 WHERE id=$3 RETURNING *', [name, number, id]);
        if (rows.length === 0) {
            const error = new Error('Supllier not found');
            error.cause = 404;
            throw error;
        }
        res.status(200).json({message: "Supplier Updated successfully", data: rows[0]});
    } catch (error) {
        next(error);
    }
});
// Q3.4 - Delete Supplier
app.delete('/suppliers/:id', async (req, res, next) => {
    try {
        const {id} = req.params;
        const {rows} = await pool.query('DELETE FROM suppliers WHERE id=$1 RETURNING *', [id]);
        if (rows.length === 0) {
            const error = new Error('Supplier not found');
            error.cause = 404;
            throw error;
        }
        res.status(200).json({message: "Supplier Deleted successfully", data: rows[0]});
    } catch (error) {
        next(error);
    }
});

//Q4.1 Record a sale
app.post('/sales', async (req, res, next) => {
    try {
        const {product_id, quantity_sold} = req.body;
        const {rows} = await pool.query('INSERT INTO sales (product_id,quantity_sold) VALUES($1,$2)RETURNING *', [product_id, quantity_sold]);
        res.status(201).json({message: "Sales Added", data: rows[0]});
    } catch (error) {
        next(error);
    }

});
//Q4.2
app.get('/sales', async (req, res, next) => {
    try {
        const {rows} = await pool.query('SELECT * FROM sales');
        res.status(200).json({
            message: "Sales retrieved successfully", data: rows
        });
    } catch (error) {
        next(error);
    }
})
//Q4.3 retrieve sales for a specific product.
app.get('/sales/:product_id', async (req, res, next) => {
    try {
        const {product_id} = req.params;
        const {rows} = await pool.query('SELECT *FROM sales WHERE product_id=$1', [product_id]);
        if (rows.length === 0) {
            const error = new Error('No sales found for this product');
            error.cause = 404;
            throw error;
        }
        res.status(200).json({message: "Sales Record ", data: rows});
    } catch (error) {
        next(error);
    }
});
//Q5.1 ,Q5.2 ,Q5.4in migrations/product.sql
//Q5.3 in migrations/supplier.sql
//Q6
app.post('/initialize', async (req, res, next) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1 Add supplier
        const {rows: supplierRows} = await client.query(`INSERT INTO suppliers (name, number)
                                                         VALUES ($1, $2) RETURNING id`, ['FreshFoods', '01001234567']);
        // 2. Add products
        const {rows: productRows} = await client.query(`INSERT INTO products (name, price, stock, supplier_id)
                                                        VALUES ($1, $2, $3, $4),
                                                               ($5, $6, $7, $4),
                                                               ($8, $9, $10,
                                                                $4) RETURNING *`, ['Milk', 15.00, 50, supplierRows[0].id, 'Bread', 10.00, 30, 'Eggs', 20.00, 40]);
        // 3. Add sale for Milk
        const milk = productRows.find(product => product.name === 'Milk');
        const {rows: saleRows} = await client.query(`INSERT INTO sales (product_id, quantity_sold, sale_date)
                                                     VALUgit remote add origin https://github.com/MariamDev31-jun/Node-js-route-ass4.gitES ($1, $2, $3) RETURNING *`, [milk.id, 2, '2025-05-20']);

        await client.query('COMMIT');

        res.status(201).json({
            message: "Initialization completed successfully",
            supplier: supplierRows[0],
            products: productRows,
            sale: saleRows[0]
        });

    } catch (error) {
        await client.query('ROLLBACK');
        next(error);

    } finally {
        client.release();
    }
});
//Q7
app.patch('/product/price', async (req, res, next) => {
    try {
        const {price, name} = req.body;
        const {rows} = await pool.query('UPDATE products SET price=$1 WHERE name =$2 RETURNING *', [price, name]);
        if (rows.length === 0) {
            const error = new Error(' product not found');
            error.cause = 404;
            throw error;
        }
        res.status(200).json({message: "Product Updated successfully", data: rows[0]});
    } catch (error) {
        next(error);
    }
});
//Q8
app.delete('/product/name', async (req, res, next) => {
    try {
        const {name} = req.body;

        const {rows} = await pool.query(`DELETE
                                         FROM products
                                         WHERE name = $1 RETURNING *`, [name]);

        if (rows.length === 0) {
            const error = new Error('Product not found');
            error.cause = 404;
            throw error;
        }

        res.status(200).json({
            message: "Product Deleted successfully", data: rows[0]
        });

    } catch (error) {
        next(error);
    }
});
//Q9
//Mentor Notes
// * Task 9 - Missing Product Name : (SELECT p.id AS ProductID, p.name AS ProductName, COALESCE(SUM(s.QuantitySold), 0) AS total_quantity_sold FROM products p LEFT JOIN sales s ON p.id = s.productId GROUP BY p.id, p.name)
//
//
// * Missing API Endpoints for User Management
// app.get('/reports/sales', async (req, res, next) => {
//     try {
//         const {rows} = await pool.query(`
//             SELECT product_id, SUM(quantity_sold) AS total_quantity_sold
//             FROM sales
//             GROUP BY product_id
//             order by product_id
//         `);
//         res.status(200).json({
//             message: "Sales report retrieved successfully", data: rows
//         });
//     } catch (error) {
//         next(error);
//     }
// });
app.get('/reports/sales', async (req, res, next) => {
    try {
        const { rows } = await pool.query(`
            SELECT 
                p.id AS product_id,
                p.name AS product_name,
                COALESCE(SUM(s.quantity_sold), 0) AS total_quantity_sold
            FROM products p
            LEFT JOIN sales s
                ON p.id = s.product_id
            GROUP BY p.id, p.name
            ORDER BY p.id
        `);

        res.status(200).json({
            message: "Sales report retrieved successfully",
            data: rows
        });

    } catch (error) {
        next(error);
    }
});
//Q10
app.get('/reports/highest-stock', async (req, res, next) => {
    try {
        const {rows} = await pool.query(`
            SELECT *
            FROM products
            WHERE stock = (SELECT MAX(stock) FROM products)
        `);
        res.status(200).json({
            message: "Highest stock product retrieved successfully", data: rows
        });

    } catch (error) {
        next(error);
    }
});
//Q11
app.get('/reports/supplier_F', async (req, res, next) => {
    try {
        const {rows} = await pool.query(`
            SELECT *
            FROM suppliers
            WHERE name LIKE 'F%'`)
        if (rows.length === 0) {
            const error = new Error('  not found');
            error.cause = 404;
            throw error;
        }
        res.status(200).json({data: rows});
    } catch (error) {
        next(error);
    }
});
//Q12
app.get('/reports/notsold', async (req, res, next) => {
    try {
        const {rows} = await pool.query(`
            SELECT *
            FROM products p
            WHERE NOT EXISTS (SELECT 1
                              FROM sales s
                              WHERE s.product_id = p.id)
        `);

        if (rows.length === 0) {
            const error = new Error('All products have been sold');
            error.cause = 404;
            throw error;
        }

        res.status(200).json({
            message: "Products that have never been sold", data: rows
        });
    } catch (error) {
        next(error);
    }
});
//Q13
app.get('/reports/sales-details', async (req, res, next) => {
    try {
        const {rows} = await pool.query(`
            SELECT p.name AS product_name,
                   s.quantity_sold,
                   s.sale_date
            FROM sales s
                     INNER JOIN products p
                                ON s.product_id = p.id
        `);
        res.status(200).json({
            message: "Sales report retrieved successfully", data: rows
        });

    } catch (error) {
        next(error);
    }
});
//Q14,15,16 IN migratiosn/permmisions.sql
app.use((error, req, res, next) => {
    res.status(error.cause || 500).json({message: error.message});
});
app.listen(3000);