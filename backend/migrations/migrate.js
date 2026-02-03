const { MongoClient } = require('mongodb');

const uri = 'mongodb://localhost:27017';
const dbName = 'restaurant_menu';

async function runMigration() {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('Connected to MongoDB');

        const db = client.db(dbName);

        // Create admin user
        console.log('Creating admin user...');
        await db.collection('users').insertOne({
            username: 'admin',
            passwordHash: '$2a$10$AF7TpAwQwlZDytWFE57tIOCSUz5wmobp.sXv9DLMyuEu3xoiD6bfu', // hashed "admin123"
            role: 'admin',
            isApproved: true,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        console.log('Admin user created successfully');

        // Create categories
        console.log('Creating categories...');
        const categories = [
            {
                name: 'Appetizers',
                imageUrl: 'https://example.com/appetizers.jpg',
                enabled: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                name: 'Main Course',
                imageUrl: 'https://example.com/main-course.jpg',
                enabled: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                name: 'Desserts',
                imageUrl: 'https://example.com/desserts.jpg',
                enabled: true,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        const categoryResult = await db.collection('categories').insertMany(categories);
        console.log(`Created ${categoryResult.insertedCount} categories`);

        // Create menu items
        console.log('Creating menu items...');
        const items = [
            // Appetizers
            {
                categoryId: categoryResult.insertedIds[0],
                name: 'Garlic Bread',
                description: 'Freshly baked garlic bread with herbs',
                imageUrl: 'https://example.com/garlic-bread.jpg',
                price: 5.99,
                enabled: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                categoryId: categoryResult.insertedIds[0],
                name: 'Caesar Salad',
                description: 'Classic Caesar salad with croutons and parmesan',
                imageUrl: 'https://example.com/caesar-salad.jpg',
                price: 7.99,
                enabled: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            // Main Course
            {
                categoryId: categoryResult.insertedIds[1],
                name: 'Grilled Salmon',
                description: 'Fresh salmon fillet with lemon butter sauce',
                imageUrl: 'https://example.com/grilled-salmon.jpg',
                price: 19.99,
                enabled: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                categoryId: categoryResult.insertedIds[1],
                name: 'Beef Steak',
                description: 'Premium cut beef steak with mushroom sauce',
                imageUrl: 'https://example.com/beef-steak.jpg',
                price: 24.99,
                enabled: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            // Desserts
            {
                categoryId: categoryResult.insertedIds[2],
                name: 'Chocolate Cake',
                description: 'Rich chocolate cake with ganache',
                imageUrl: 'https://example.com/chocolate-cake.jpg',
                price: 6.99,
                enabled: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                categoryId: categoryResult.insertedIds[2],
                name: 'Ice Cream',
                description: 'Vanilla ice cream with chocolate sauce',
                imageUrl: 'https://example.com/ice-cream.jpg',
                price: 4.99,
                enabled: true,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        const itemResult = await db.collection('items').insertMany(items);
        console.log(`Created ${itemResult.insertedCount} menu items`);

        console.log('Migration completed successfully!');
    } catch (error) {
        console.error('Error during migration:', error);
    } finally {
        await client.close();
        console.log('Disconnected from MongoDB');
    }
}

runMigration(); 