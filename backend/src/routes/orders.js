import { Router } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Food from "../models/Food.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.post("/", protect, async (req, res, next) => {
  try {
    const { items, deliveryAddress } = req.body;
    if (!Array.isArray(items) || !items.length || !deliveryAddress?.trim())
      return res.status(400).json({ message: "Items and delivery address are required" });

    const normalized = [];
    for (const item of items) {
      if (!mongoose.isValidObjectId(item.food) || !Number.isInteger(item.quantity) || item.quantity < 1)
        return res.status(400).json({ message: "Invalid order item" });
      const food = await Food.findOne({ _id: item.food, available: true });
      if (!food) return res.status(400).json({ message: "A selected food item is unavailable" });
      normalized.push({ food: food._id, name: food.name, quantity: item.quantity, price: food.price });
    }
    const total = normalized.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({ customer: req.user.id, items: normalized, total, deliveryAddress });
    res.status(201).json(order);
  } catch (err) { next(err); }
});

router.get("/mine", protect, async (req, res, next) => {
  try { res.json(await Order.find({ customer: req.user.id }).sort({ createdAt: -1 })); }
  catch (err) { next(err); }
});

router.get("/", protect, adminOnly, async (_req, res, next) => {
  try { res.json(await Order.find().populate("customer", "name email").sort({ createdAt: -1 })); }
  catch (err) { next(err); }
});

router.patch("/:id/status", protect, adminOnly, async (req, res, next) => {
  try {
    const allowed = ["confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) { next(err); }
});

export default router;