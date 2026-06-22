import Router from "express";
import productRouter from "../routes/products.mjs";
import userrouter from "../routes/users.mjs";
const router = Router();

router.use(productRouter);
router.use(userrouter);
export default router;
