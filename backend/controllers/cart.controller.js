import mongoose from "mongoose";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";

export async function getCart(req, res, next) {
  try {
    const user = await User.findById(req.user._id).populate("cartItems.product");
    return res.json({ success: true, cartItems: user.cartItems.filter((item) => item.product) });
  } catch (error) { return next(error); }
}

export async function addToCart(req, res, next) {
  try {
    const { productId } = req.body;
    const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);
    if (!mongoose.isValidObjectId(productId) || !Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ success: false, message: "A valid productId and positive integer quantity are required" });
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    const user = await User.findById(req.user._id);
    const item = user.cartItems.find((entry) => entry.product.toString() === productId);
    const newQuantity = (item?.quantity || 0) + quantity;
    if (newQuantity > product.stock) return res.status(409).json({ success: false, message: "Requested quantity exceeds available stock" });
    if (item) item.quantity = newQuantity;
    else user.cartItems.push({ product: product._id, quantity });
    await user.save();
    await user.populate("cartItems.product");
    return res.json({ success: true, cartItems: user.cartItems });
  } catch (error) { return next(error); }
}

export async function updateCartItem(req, res, next) {
  try {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity);
    if (!mongoose.isValidObjectId(productId) || !Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ success: false, message: "A valid product id and positive integer quantity are required" });
    const user = await User.findById(req.user._id);
    const item = user.cartItems.find((entry) => entry.product.toString() === productId);
    if (!item) return res.status(404).json({ success: false, message: "Cart item not found" });
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    if (quantity > product.stock) return res.status(409).json({ success: false, message: "Requested quantity exceeds available stock" });
    item.quantity = quantity;
    await user.save();
    await user.populate("cartItems.product");
    return res.json({ success: true, cartItems: user.cartItems });
  } catch (error) { return next(error); }
}

export async function removeCartItem(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.productId)) return res.status(400).json({ success: false, message: "Invalid product id" });
    const user = await User.findById(req.user._id);
    user.cartItems = user.cartItems.filter((item) => item.product.toString() !== req.params.productId);
    await user.save();
    await user.populate("cartItems.product");
    return res.json({ success: true, cartItems: user.cartItems });
  } catch (error) { return next(error); }
}

export async function clearCart(req, res, next) {
  try { await User.findByIdAndUpdate(req.user._id, { $set: { cartItems: [] } }); return res.json({ success: true, cartItems: [] }); }
  catch (error) { return next(error); }
}
