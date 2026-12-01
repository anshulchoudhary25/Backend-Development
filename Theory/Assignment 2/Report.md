# Assignment 2: PostgreSQL as SQL + NoSQL using JSONB

## Learning Objective

To understand how PostgreSQL's `JSONB` data type combines relational SQL features with flexible document-style data storage, and to compare this approach with MongoDB.

## Tools and Technologies Used

- PostgreSQL 19
- pgAdmin 4
- MongoDB 8.2.2
- MongoDB Shell (`mongosh`)
- Visual Studio Code

---

# Part A – Conceptual Questions

## Q1. What is `jsonb` in PostgreSQL? How is it different from `json`?

PostgreSQL provides two data types, `json` and `jsonb`, to store JSON (JavaScript Object Notation) data. Both allow structured information to be stored in key-value format, but they differ in how the data is stored and processed.

The `json` data type stores JSON data as plain text. It preserves the original formatting, including spaces and the order of keys. However, PostgreSQL needs to parse the text whenever it processes the JSON value, which can make repeated operations less efficient.

On the other hand, `jsonb` stores JSON data in a decomposed binary format. It does not preserve the original formatting or key order, but it makes searching, filtering, and indexing more efficient. Inserting data into `jsonb` may take slightly more time because PostgreSQL processes the JSON before storing it.

**SQL Example:**

```sql
CREATE TABLE product_data (
    id SERIAL PRIMARY KEY,
    details JSON,
    attributes JSONB
);
```

Here, `details` stores JSON as text, while `attributes` stores it in binary form. PostgreSQL also supports GIN indexes on `jsonb`, which can speed up many JSON-based searches.

Therefore, `jsonb` is generally preferred when JSON data is frequently queried or filtered, while `json` can be useful when preserving the original JSON text is important.

## Q2. How can PostgreSQL work as both SQL and NoSQL in the same table?

PostgreSQL can support both SQL and NoSQL-style features within the same table by combining traditional relational columns with the `JSONB` data type. Relational columns store structured information with fixed data types, while a `JSONB` column stores flexible attributes in key-value format.

For example, an online product catalog may contain different categories such as books, laptops, and accessories. All products have common details like product ID, name, category, and price. However, each category has different attributes. Books have author and page count, laptops have RAM and processor details, and accessories may have color and connectivity information.

PostgreSQL can store common details in normal SQL columns and category-specific information in a single `JSONB` column.

**SQL Example:**

```sql
CREATE TABLE products (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    attributes JSONB
);
```

A product can then be inserted with flexible attributes:

```sql
INSERT INTO products (name, category, price, attributes)
VALUES (
    'HP Pavilion',
    'laptop',
    65000,
    '{"ram_gb":16,"cpu":"Intel Core i5"}'
);
```

This approach provides relational database features, such as constraints and SQL queries, along with flexible document-style data storage. PostgreSQL can therefore manage structured and semi-structured data together without requiring separate databases.

## Q3. Explain the PostgreSQL JSONB operators `->`, `->>`, `@>` and `?`. What is the difference between `->` and `->>`?

PostgreSQL provides several JSONB operators that help users access, search, and filter JSON data stored in a table. These operators make it easier to work with semi-structured data using SQL queries.

The `->` operator extracts a JSON object field or array element and returns the result as JSON or JSONB. The `->>` operator also extracts a field, but returns its value as text. This is the main difference between these two operators.

**Examples:**

```sql
-- Returns a JSON/JSONB value
SELECT attributes -> 'ram_gb'
FROM products;

-- Returns a text value
SELECT attributes ->> 'ram_gb'
FROM products;
```

The `@>` operator checks whether a JSONB value contains a specified JSON structure.

```sql
SELECT name
FROM products
WHERE attributes @> '{"wireless": true}';
```

This query finds products whose attributes contain `"wireless": true`.

The `?` operator checks whether a specified top-level key exists in a JSONB object.

```sql
SELECT name
FROM products
WHERE attributes ? 'author';
```

This query finds products having an `author` key.

Therefore, these operators provide flexible ways to extract values, check key existence, and search JSONB data directly through SQL.

## Q4. How does a GIN index improve query performance on JSONB data? Which queries can it speed up, and give one example of a query it may not help.

A GIN (Generalized Inverted Index) is an index type in PostgreSQL that is useful when a column contains multiple values or complex data, such as JSONB documents. Instead of treating the complete JSONB document as one ordinary value, a GIN index stores searchable keys and values so PostgreSQL can locate matching rows more efficiently.

For JSONB, the default GIN operator class supports operations such as containment (`@>`) and key-existence operators (`?`, `?|`, and `?&`). This can reduce the number of table rows PostgreSQL needs to examine when searching for a particular key or JSON structure.

**SQL Example:**

```sql
CREATE INDEX idx_products_attributes
ON products USING GIN (attributes);

SELECT name
FROM products
WHERE attributes @> '{"wireless": true}';
```

The index can help PostgreSQL find products whose JSONB attributes contain the specified key-value pair. It is particularly useful when a table contains many rows and JSONB searches are frequent.

However, a GIN index on the complete JSONB column may not help every query. For example, a numeric range condition that extracts and casts a value, such as `(attributes ->> 'ram_gb')::int >= 16`, may need a suitable expression index instead. The PostgreSQL query planner may also choose a sequential scan for a very small table because that can be cheaper than using an index.

## Q5. Where could PostgreSQL with JSONB replace MongoDB, and where might MongoDB be a better choice?

PostgreSQL with JSONB can be a suitable alternative to MongoDB when an application needs both relational data and flexible document-style attributes in one database. For example, an e-commerce application can store common product details in normal columns and category-specific information in JSONB. PostgreSQL is especially useful when the application also needs SQL joins, relational constraints, and transactions across related tables.

PostgreSQL can reduce the need to operate separate relational and document databases. It also allows developers to query JSONB data using SQL and create indexes for supported JSONB operations.

MongoDB may be a better choice for applications that are designed primarily around documents and frequently work with nested document structures. Its document model naturally represents related information together, and its built-in sharding capabilities can be useful for distributing large workloads across multiple servers.

However, MongoDB also supports transactions, and PostgreSQL can be scaled using different architectures and extensions. Therefore, the choice should not be based on the assumption that one database cannot perform the other's functions.

In general, PostgreSQL with JSONB is a strong option when relational consistency, joins, and flexible attributes are all important. MongoDB can be preferable when a document-oriented data model and its ecosystem fit the application's access patterns and scaling requirements.

**SQL Example:**

```sql
SELECT name, attributes ->> 'cpu' AS processor
FROM products
WHERE category = 'laptop';
```

---

# Part B – Practical Implementation

## 1. PostgreSQL: Create the products table

A `products` table was created with relational columns for common product information and a `JSONB` column for category-specific attributes.

```sql
CREATE TABLE products (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    attributes JSONB
);
```

## 2. PostgreSQL: Insert five products

Five products from three categories—books, laptops, and accessories—were inserted. Each category uses different attributes in the `JSONB` column.

```sql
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
```

## 3. PostgreSQL: Category-specific JSONB queries

**Books with more than 400 pages:**

```sql
SELECT name, attributes ->> 'author' AS author,
       attributes ->> 'pages' AS pages
FROM products
WHERE category = 'book'
  AND (attributes ->> 'pages')::int > 400;
```

Expected matching product: `Clean Code`.

**Laptops with at least 16 GB RAM:**

```sql
SELECT name, attributes ->> 'cpu' AS cpu
FROM products
WHERE category = 'laptop'
  AND (attributes ->> 'ram_gb')::int >= 16;
```

Expected matching products: `HP Pavilion` and `Dell Inspiron`.

**Wireless accessories:**

```sql
SELECT name, attributes ->> 'color' AS color
FROM products
WHERE category = 'accessory'
  AND (attributes ->> 'wireless')::boolean = true;
```

Expected matching product: `Wireless Mouse`.

## 4. PostgreSQL: JSONB containment

The containment operator `@>` was used to find products whose attributes contain `"wireless": true`.

```sql
SELECT name
FROM products
WHERE attributes @> '{"wireless": true}';
```

Expected matching product: `Wireless Mouse`.

## 5. PostgreSQL: Update JSONB data

A `discount_pct` attribute was added to the Wireless Mouse product using the JSONB concatenation operator `||`.

```sql
UPDATE products
SET attributes = attributes || '{"discount_pct": 10}'
WHERE name = 'Wireless Mouse';
```

The updated attributes were checked and included `color`, `wireless`, and `discount_pct`.

## 6. PostgreSQL: Create and examine a GIN index

A GIN index was created on the `attributes` column.

```sql
CREATE INDEX idx_products_attributes
ON products USING GIN (attributes);

EXPLAIN ANALYZE
SELECT name
FROM products
WHERE attributes @> '{"wireless": true}';
```

Because the sample table contains only five rows, PostgreSQL initially selected a sequential scan. To demonstrate the available index path, sequential scans were temporarily disabled for the session:

```sql
SET enable_seqscan = OFF;

EXPLAIN ANALYZE
SELECT name
FROM products
WHERE attributes @> '{"wireless": true}';

SET enable_seqscan = ON;
```

The execution plan then showed a `Bitmap Heap Scan` and a `Bitmap Index Scan` using `idx_products_attributes`. This demonstrates that the GIN index can support the containment query. The planner's choice on a larger table may differ.

## 7. MongoDB: Insert equivalent product documents

The same five products were inserted into the `products` collection in the `assignment2_db` database.

```javascript
db.products.insertMany([
    {
        name: "Clean Code",
        category: "book",
        price: 499,
        attributes: {
            author: "Robert C. Martin",
            pages: 464
        }
    },
    {
        name: "The Pragmatic Programmer",
        category: "book",
        price: 599,
        attributes: {
            author: "David Thomas",
            pages: 352
        }
    },
    {
        name: "HP Pavilion",
        category: "laptop",
        price: 65000,
        attributes: {
            ram_gb: 16,
            cpu: "Intel Core i5"
        }
    },
    {
        name: "Dell Inspiron",
        category: "laptop",
        price: 72000,
        attributes: {
            ram_gb: 32,
            cpu: "Intel Core i7"
        }
    },
    {
        name: "Wireless Mouse",
        category: "accessory",
        price: 899,
        attributes: {
            color: "Black",
            wireless: true
        }
    }
]);
```

## 8. MongoDB: Category-specific queries

**Books with more than 400 pages:**

```javascript
db.products.find(
    { category: "book", "attributes.pages": { $gt: 400 } },
    { _id: 0, name: 1, "attributes.author": 1, "attributes.pages": 1 }
);
```

**Laptops with at least 16 GB RAM:**

```javascript
db.products.find(
    { category: "laptop", "attributes.ram_gb": { $gte: 16 } },
    { _id: 0, name: 1, "attributes.cpu": 1, "attributes.ram_gb": 1 }
);
```

**Wireless accessories:**

```javascript
db.products.find(
    { category: "accessory", "attributes.wireless": true },
    { _id: 0, name: 1, "attributes.color": 1 }
);
```

The queries returned the expected matching products: `Clean Code`, both laptops, and `Wireless Mouse`, respectively.

## 9. MongoDB: Indexing and query performance

An index was first created on the complete `attributes` field:

```javascript
db.products.createIndex({ attributes: 1 });
```

The laptop query on the nested field `attributes.ram_gb` did not use that index. Its execution plan showed `COLLSCAN`, returned two documents, examined five documents, and examined zero index keys.

A specific index was then created on the nested RAM field:

```javascript
db.products.createIndex({ "attributes.ram_gb": 1 });
```

The query was analysed again:

```javascript
db.products.find(
    {
        category: "laptop",
        "attributes.ram_gb": { $gte: 16 }
    }
).explain("executionStats");
```

The new execution plan showed `IXSCAN` using the `attributes.ram_gb_1` index, followed by `FETCH`. It returned two documents, examined two documents, and examined two index keys.

The execution time reported by the small test dataset can vary between runs. Therefore, the execution plan and the number of documents and keys examined provide more useful evidence of index usage than the milliseconds alone.

---

# PostgreSQL JSONB and MongoDB: Practical Comparison

| Feature | PostgreSQL with JSONB | MongoDB |
|---|---|---|
| Data model | Relational tables with JSONB columns | Document-oriented collections |
| Flexible attributes | Stored in JSONB | Stored as nested document fields |
| Query language | SQL and JSONB operators | MongoDB query language |
| Indexing | GIN and other suitable indexes | Indexes on fields, including nested fields |
| Relationships | SQL joins and relational constraints | Embedded documents and references |
| Transactions | ACID transactions | Supports ACID transactions |
| Practical observation | GIN index demonstrated for JSONB containment | Nested-field index demonstrated with `IXSCAN` |

## Conclusion

This assignment demonstrated how PostgreSQL can combine relational SQL features with flexible JSONB data in the same table. A product catalog was created with common relational columns and category-specific JSONB attributes. JSONB operators, containment, updates, and GIN indexing were practised.

The same product data was also inserted into MongoDB, where equivalent category-based queries and nested-field indexing were performed. The execution plans showed how indexes can reduce the number of documents examined for suitable queries.

Overall, PostgreSQL with JSONB and MongoDB both support flexible data storage, but they provide different data models and query approaches. The appropriate choice depends on the application's data relationships, query patterns, consistency requirements, and scaling needs.

---

## Project Files

- `postgresql_queries.sql` – PostgreSQL commands used for the practical implementation.
- `mongodb_queries.js` – MongoDB commands used for document insertion, queries, indexing, and performance analysis.
- `screenshots/` – Screenshots of practical execution outputs.
