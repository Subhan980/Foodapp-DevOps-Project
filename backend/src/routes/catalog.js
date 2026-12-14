import { Router } from "express";
import Restaurant from "../models/Restaurant.js";
import Food from "../models/Food.js";

const router = Router();

router.get("/restaurants", async (_req, res, next) => {
  try { res.json(await Restaurant.find({ isOpen: true }).sort({ name: 1 })); }
  catch (err) { next(err); }
});

router.get("/restaurants/:id/foods", async (req, res, next) => {
  try {
    const foods = await Food.find({ restaurant: req.params.id, available: true }).populate("restaurant", "name");
    res.json(foods);
  } catch (err) { next(err); }
});

router.get("/foods", async (_req, res, next) => {
  try { res.json(await Food.find({ available: true }).populate("restaurant", "name")); }
  catch (err) { next(err); }
});

export default router;