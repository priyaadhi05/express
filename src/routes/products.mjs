import Router from "express";
import { products } from "../utils/constants.mjs";
import { getParamsId } from "../utils/middleware.mjs";

const router = Router();

router.get("/api/products", (req, res) => {
  req.session.visited = true;
  console.log(req.sessionID);
  const {
    query: { filter, value },
  } = req;
  console.log(filter, value);
  if (!filter || !value) {
    return res.send(products);
  }

  const filteredProduct = products.filter((product) => {
    return product[filter]?.toLowerCase().includes(value?.toLowerCase());
  });
  res.send(filteredProduct);
});

router.post("/api/products", (req, res) => {
  console.log(req.body);
  const { body } = req;
  const newProd = { id: products[products.length - 1].id + 1, ...body };
  products.push(newProd);
  return res.status(201).send(req.body);
});

router.get("/api/products/:id", getParamsId, (req, res) => {
  const id = req.id;
  const product = products.find((product) => product.id === id);

  if (product) {
    return res.send(product);
  }
  return res.send("product not found");
});

export default router;
