require("dotenv").config();

const { MongoClient } = require("mongodb");

const client = new MongoClient(process.env.MONGO_URI);

async function seedData() {
    try {
        await client.connect();

        console.log("Connected to MongoDB!");

        const db = client.db("mybackend");
        const collection = db.collection("products");

        const products = [
            {
                name: "Laptop",
                price: 15000,
                category: "Electronics"
            },
            {
                name: "Mouse",
                price: 500,
                category: "Accessories"
            },
            {
                name: "Keyboard",
                price: 1000,
                category: "Accessories"
            }
        ];

        await collection.deleteMany({});
        await collection.insertMany(products);

        console.log("Seed data inserted successfully!");

    } catch (error) {
        console.log("Seed Error:", error.message);

    } finally {
        await client.close();
    }
}

seedData();