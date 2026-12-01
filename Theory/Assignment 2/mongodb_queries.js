
// Assignment 2: PostgreSQL as SQL + NoSQL using JSONB
// MongoDB Implementation

// Select database
db = db.getSiblingDB("assignment2_db");

// Task 1: Insert five products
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

// Task 2A: Find books with more than 400 pages
db.products.find(
    {
        category: "book",
        "attributes.pages": { $gt: 400 }
    },
    {
        _id: 0,
        name: 1,
        "attributes.author": 1,
        "attributes.pages": 1
    }
);

// Task 2B: Find laptops with at least 16 GB RAM
db.products.find(
    {
        category: "laptop",
        "attributes.ram_gb": { $gte: 16 }
    },
    {
        _id: 0,
        name: 1,
        "attributes.cpu": 1,
        "attributes.ram_gb": 1
    }
);

// Task 2C: Find wireless accessories
db.products.find(
    {
        category: "accessory",
        "attributes.wireless": true
    },
    {
        _id: 0,
        name: 1,
        "attributes.color": 1
    }
);

// Task 3: Create indexes
db.products.createIndex({ attributes: 1 });
db.products.createIndex({ "attributes.ram_gb": 1 });

// Task 4: Analyze query performance
db.products.find(
    {
        category: "laptop",
        "attributes.ram_gb": { $gte: 16 }
    }
).explain("executionStats");
