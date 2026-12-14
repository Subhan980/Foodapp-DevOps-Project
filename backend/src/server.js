import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import catalogRoutes from "./routes/catalog.js";
import orderRoutes from "./routes/orders.js";
import Restaurant from "./models/Restaurant.js";
import Food from "./models/Food.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL?.split(",") || true }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
app.use("/api/auth", authRoutes);
app.use("/api", catalogRoutes);
app.use("/api/orders", orderRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

const port = process.env.PORT || 5000;
connectDB().then(async () => {
  if (process.env.SEED_DEMO === "true" && await Restaurant.countDocuments() === 0) {
    const restaurants = await Restaurant.insertMany([
      { name: "Spice Garden", cuisine: "Pakistani", description: "Traditional favourites" },
      { name: "Pizza Corner", cuisine: "Italian", description: "Freshly baked pizzas" },
      { name: "Green Bowl", cuisine: "Healthy", description: "Fresh and wholesome meals" }
    ]);
    await Food.insertMany([
      { restaurant: restaurants[0]._id, name: "Chicken Biryani", description: "Aromatic rice with chicken", price: 450 },
      { restaurant: restaurants[0]._id, name: "Chicken Karahi", description: "Traditional spicy chicken", price: 1200 },
      { restaurant: restaurants[1]._id, name: "Margherita Pizza", description: "Tomato, basil and cheese", price: 950 },
      { restaurant: restaurants[1]._id, name: "Chicken Fajita Pizza", description: "Chicken, peppers and cheese", price: 1250 },
      { restaurant: restaurants[2]._id, name: "Grilled Chicken Salad", description: "Fresh greens and grilled chicken", price: 700 }
    ]);
    console.log("Demo restaurant and food data inserted");
  }
  app.listen(port, "0.0.0.0", () => console.log(`FoodExpress API listening on ${port}`));
}).catch(err => { console.error("Startup failed:", err); process.exit(1); });