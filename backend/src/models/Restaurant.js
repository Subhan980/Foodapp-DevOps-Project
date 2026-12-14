import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  cuisine: { type: String, default: "Various" },
  description: String,
  image: String,
  isOpen: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Restaurant", restaurantSchema);