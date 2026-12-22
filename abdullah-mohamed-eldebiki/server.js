const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config();

const app = express();
const client = new MongoClient(process.env.MONGO_URI);

app.use(express.json());
app.use(express.static("public"));

async function start() {
    try {
        await client.connect();

        console.log("MongoDB Connected!");

        const db = client.db("mybackend");
        const collection = db.collection("products");

        // GET: Show all products
        app.get("/data", async (req, res) => {
            try {
                const data = await collection.find({}).toArray();
                res.json(data);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // POST: Add new product
        app.post("/data", async (req, res) => {
            try {
                const { name, price, category } = req.body;

                if (
                    typeof name !== "string" || !name.trim() ||
                    price === undefined || price === null ||
                    price === "" || !Number.isFinite(Number(price)) ||
                    typeof category !== "string" || !category.trim()
                ) {
                    return res.status(400).json({
                        error: "All fields are required"
                    });
                }

                const product = {
                    name: name.trim(),
                    price: Number(price),
                    category: category.trim()
                };

                const result = await collection.insertOne(product);

                res.status(201).json({
                    message: "Product added successfully",
                    product: {
                        ...product,
                        _id: result.insertedId
                    }
                });

            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // PATCH: Edit product
        app.patch("/data/:id", async (req, res) => {
            try {
                const { id } = req.params;

                if (!/^[0-9a-fA-F]{24}$/.test(id)) {
                    return res.status(400).json({
                        error: "Wrong product ID"
                    });
                }

                const updates = {};
                const { name, price, category } = req.body;

                if (name !== undefined) {
                    if (typeof name !== "string" || !name.trim()) {
                        return res.status(400).json({
                            error: "Invalid name"
                        });
                    }
                    updates.name = name.trim();
                }

                if (price !== undefined) {
                    if (
                        price === "" ||
                        !Number.isFinite(Number(price))
                    ) {
                        return res.status(400).json({
                            error: "Invalid price"
                        });
                    }
                    updates.price = Number(price);
                }

                if (category !== undefined) {
                    if (
                        typeof category !== "string" ||
                        !category.trim()
                    ) {
                        return res.status(400).json({
                            error: "Invalid category"
                        });
                    }
                    updates.category = category.trim();
                }

                if (Object.keys(updates).length === 0) {
                    return res.status(400).json({
                        error: "No valid fields to update"
                    });
                }

                const result = await collection.updateOne(
                    { _id: new ObjectId(id) },
                    { $set: updates }
                );

                if (result.matchedCount === 0) {
                    return res.status(404).json({
                        error: "Product not found"
                    });
                }

                const updatedProduct = await collection.findOne({
                    _id: new ObjectId(id)
                });

                res.json({
                    message: "Product updated successfully",
                    product: updatedProduct
                });

            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // DELETE: Delete product
        app.delete("/data/:id", async (req, res) => {
            try {
                const { id } = req.params;

                if (!/^[0-9a-fA-F]{24}$/.test(id)) {
                    return res.status(400).json({
                        error: "Wrong product ID"
                    });
                }

                const result = await collection.deleteOne({
                    _id: new ObjectId(id)
                });

                if (result.deletedCount === 0) {
                    return res.status(404).json({
                        error: "Product not found"
                    });
                }

                res.json({
                    message: "Product deleted successfully"
                });

            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        app.listen(3000, () => {
            console.log("Server running on port 3000");
        });

    } catch (error) {
        console.log("Connection Error:", error);
    }
}

start();