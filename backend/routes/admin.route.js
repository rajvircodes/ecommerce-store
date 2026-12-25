import express from "express";
import { createProduct, deleteProduct, updateProduct } from "../controllers/product.controller.js";
import { listOrders, updateOrder } from "../controllers/order.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(requireAuth, requireAdmin);
router.post("/products", createProduct);
router.patch("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);
router.get("/orders", listOrders);
router.patch("/orders/:id", updateOrder);
export default router;
