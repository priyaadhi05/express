import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
  product_name: {
    type: String,
  },
  cost: {
    type: Number,
  },
  description: {
    type: String,
  },

  image: {
    type: String,
  },
});

export const Products = mongoose.model("Products", ProductSchema);
