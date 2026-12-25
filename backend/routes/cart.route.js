import express from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { addToCart, clearCart, getCart, removeCartItem, updateCartItem } from "../controllers/cart.controller.js";

const router = express.Router();
router.use(requireAuth);
router.get("/", getCart);
router.post("/items", addToCart);
router.patch("/items/:productId", updateCartItem);
router.delete("/items/:productId", removeCartItem);
router.delete("/", clearCart);
export default router;
