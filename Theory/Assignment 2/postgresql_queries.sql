
-- Assignment 2: PostgreSQL as SQL + NoSQL using JSONB

-- Task 1: Create products table
CREATE TABLE products (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    attributes JSONB
);

-- Task 2: Insert five products
INSERT INTO products (name, category, price, attributes)
VALUES
('Clean Code', 'book', 499,
 '{"author":"Robert C. Martin","pages":464}'),
('The Pragmatic Programmer', 'book', 599,
 '{"author":"David Thomas","pages":352}'),
('HP Pavilion', 'laptop', 65000,
 '{"ram_gb":16,"cpu":"Intel Core i5"}'),
('Dell Inspiron', 'laptop', 72000,
 '{"ram_gb":32,"cpu":"Intel Core i7"}'),
('Wireless Mouse', 'accessory', 899,
 '{"color":"Black","wireless":true}');

-- Task 3A: Books query
SELECT name, attributes ->> 'author' AS author,
       attributes ->> 'pages' AS pages
FROM products
WHERE category = 'book'
  AND (attributes ->> 'pages')::int > 400;

-- Task 3B: Laptops query
SELECT name, attributes ->> 'cpu' AS cpu
FROM products
WHERE category = 'laptop'
  AND (attributes ->> 'ram_gb')::int >= 16;

-- Task 3C: Accessory query
SELECT name, attributes ->> 'color' AS color
FROM products
WHERE category = 'accessory'
  AND (attributes ->> 'wireless')::boolean = true;

-- Task 4: JSONB containment operator
SELECT name
FROM products
WHERE attributes @> '{"wireless": true}';

-- Task 5: Update JSONB attributes
UPDATE products
SET attributes = attributes || '{"discount_pct": 10}'
WHERE name = 'Wireless Mouse';

-- Task 6: Create GIN index
CREATE INDEX idx_products_attributes
ON products USING GIN (attributes);

-- Check query execution plan
EXPLAIN ANALYZE
SELECT name
FROM products
WHERE attributes @> '{"wireless": true}';
