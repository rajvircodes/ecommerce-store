import express from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { cancelMyOrder, createOrder, getMyOrder, listMyOrders } from "../controllers/order.controller.js";

const router = express.Router();
router.use(requireAuth);
router.post("/", createOrder);
router.get("/", listMyOrders);
router.get("/:id", getMyOrder);
router.patch("/:id/cancel", cancelMyOrder);
export default router;
