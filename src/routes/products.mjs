import Router from "express";
import { Products } from "../mongoose/schema/product.mjs";

const router = Router();

router.get("/api/products", async (req, res) => {
  try {
    const { filter, value } = req.query;
    if (!filter || !value) {
      const allProducts = await Products.find();
      return res.send(allProducts);
    }
    const allProducts = await Products.find();
    const filteredProduct = allProducts.filter((product) =>
      product[filter]?.toLowerCase().includes(value?.toLowerCase())
    );
    return res.send(filteredProduct);
  } catch (error) {
    return res.status(500).send(error.message);
  }
});

router.post("/api/products", async (req, res) => {
  try {
    const newProduct = new Products(req.body);
    const savedProduct = await newProduct.save();
    return res.status(201).send(savedProduct);
  } catch (error) {
    return res.status(500).send(error.message);
  }
});

router.get("/api/products/:id", async (req, res) => {
  try {
    const product = await Products.findById(req.params.id);
    if (!product) {
      return res.status(404).send("product not found");
    }
    return res.status(200).send(product);
  } catch (error) {
    return res.status(500).send(error.message);
  }
});

export default router;