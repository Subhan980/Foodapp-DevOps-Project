import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{
    food: { type: mongoose.Schema.Types.ObjectId, ref: "Food", required: true },
    name: String,
    quantity: { type: Number, min: 1, required: true },
    price: { type: Number, min: 0, required: true }
  }],
  total: { type: Number, required: true },
  deliveryAddress: { type: String, required: true },
  status: { type: String, enum: ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"], default: "pending" }
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);