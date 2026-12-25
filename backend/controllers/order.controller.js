import mongoose from "mongoose";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";

const addressFields = ["name", "line1", "city", "postalCode", "country"];

export async function createOrder(req, res, next) {
  const decremented = [];
  try {
    const address = req.body.shippingAddress;
    if (!address || addressFields.some((field) => typeof address[field] !== "string" || !address[field].trim())) return res.status(400).json({ success: false, message: "Complete shippingAddress fields are required" });
    const user = await User.findById(req.user._id).populate("cartItems.product");
    if (!user.cartItems.length) return res.status(400).json({ success: false, message: "Cart is empty" });
    const items = [];
    for (const cartItem of user.cartItems) {
      const product = cartItem.product;
      if (!product) throw Object.assign(new Error("A cart product no longer exists"), { status: 409 });
      const updated = await Product.findOneAndUpdate({ _id: product._id, stock: { $gte: cartItem.quantity } }, { $inc: { stock: -cartItem.quantity } }, { new: true });
      if (!updated) throw Object.assign(new Error(`${product.name} does not have enough stock`), { status: 409 });
      decremented.push({ id: product._id, quantity: cartItem.quantity });
      items.push({ product: product._id, name: product.name, image: product.image, price: product.price, quantity: cartItem.quantity });
    }
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({ user: user._id, items, shippingAddress: address, total });
    user.cartItems = [];
    await user.save();
    return res.status(201).json({ success: true, order });
  } catch (error) {
    await Promise.all(decremented.map(({ id, quantity }) => Product.updateOne({ _id: id }, { $inc: { stock: quantity } }).catch(() => {})));
    return next(error);
  }
}

export async function listMyOrders(req, res, next) {
  try { const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }); return res.json({ success: true, orders }); }
  catch (error) { return next(error); }
}
export async function getMyOrder(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid order id" });
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    return res.json({ success: true, order });
  } catch (error) { return next(error); }
}
export async function cancelMyOrder(req, res, next) {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    if (order.status !== "pending" || order.paymentStatus === "paid") return res.status(409).json({ success: false, message: "Only unpaid pending orders can be cancelled" });
    order.status = "cancelled";
    await order.save();
    await Promise.all(order.items.map((item) => Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })));
    return res.json({ success: true, order });
  } catch (error) { return next(error); }
}

export async function listOrders(req, res, next) {
  try { const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(200); return res.json({ success: true, orders }); }
  catch (error) { return next(error); }
}
export async function updateOrder(req, res, next) {
  try {
    const { status, paymentStatus } = req.body;
    const changes = {};
    if (status !== undefined) {
      if (!["pending", "processing", "shipped", "delivered", "cancelled"].includes(status)) return res.status(400).json({ success: false, message: "Invalid order status" });
      changes.status = status;
    }
    if (paymentStatus !== undefined) {
      if (!["unpaid", "paid", "refunded"].includes(paymentStatus)) return res.status(400).json({ success: false, message: "Invalid payment status" });
      changes.paymentStatus = paymentStatus;
    }
    const order = await Order.findByIdAndUpdate(req.params.id, changes, { new: true, runValidators: true }).populate("user", "name email");
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    return res.json({ success: true, order });
  } catch (error) { return next(error); }
}
