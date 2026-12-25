import mongoose from "mongoose";
import Product from "../models/product.model.js";

export async function getAllProducts(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const filter = {};
    if (req.query.category) filter.category = String(req.query.category).trim();
    if (req.query.featured === "true") filter.isFeatured = true;
    if (req.query.search) filter.$text = { $search: String(req.query.search).trim() };
    if (req.query.minPrice !== undefined || req.query.maxPrice !== undefined) {
      filter.price = {};
      if (req.query.minPrice !== undefined) filter.price.$gte = Math.max(0, Number(req.query.minPrice));
      if (req.query.maxPrice !== undefined) filter.price.$lte = Math.max(0, Number(req.query.maxPrice));
      if (Object.values(filter.price).some(Number.isNaN)) return res.status(400).json({ success: false, message: "Price filters must be numeric" });
    }
    const sortMap = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, name: { name: 1 } };
    const sort = sortMap[req.query.sort] || { createdAt: -1 };
    const [products, total] = await Promise.all([
      Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit), Product.countDocuments(filter),
    ]);
    return res.json({ success: true, products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { return next(error); }
}

export async function getProduct(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid product id" });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    return res.json({ success: true, product });
  } catch (error) { return next(error); }
}

export async function createProduct(req, res, next) {
  try { const product = await Product.create(req.body); return res.status(201).json({ success: true, product }); }
  catch (error) { return next(error); }
}
export async function updateProduct(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid product id" });
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    return res.json({ success: true, product });
  } catch (error) { return next(error); }
}
export async function deleteProduct(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid product id" });
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    return res.json({ success: true, message: "Product deleted" });
  } catch (error) { return next(error); }
}
