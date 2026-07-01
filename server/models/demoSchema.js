// models.js
import mongoose from "mongoose";
const { Schema } = mongoose;

// ── Address sub-document (embedded in User) ──────────────────────
const addressSchema = new Schema({
  label:    { type: String },           // "Home", "Work"
  line1:    { type: String },
  city:     { type: String },
  state:    { type: String },
  pincode:  { type: String },
  mobile:   { type: String },
}, { _id: true });

// ── User ─────────────────────────────────────────────────────────
const userSchema = new Schema({
  username:  { type: String, required: true },
  email:     { type: String, required: true, unique: true },
  password:  { type: String, required: true },
  phone:     { type: String },
  usertype:  { type: String, enum: ['user', 'admin'], default: 'user' },
  addresses: [addressSchema],
}, { timestamps: true });

// ── Category ─────────────────────────────────────────────────────
const categorySchema = new Schema({
  name:   { type: String, required: true },
  slug:   { type: String, required: true, unique: true },
  image:  { type: String },
  active: { type: Boolean, default: true },
});

// ── Product ──────────────────────────────────────────────────────
const productSchema = new Schema({
  userId:     { type: Schema.Types.ObjectId, ref: 'users', required: true },
  categoryId: { type: Schema.Types.ObjectId, ref: 'categories', required: true },
  title:       { type: String, required: true },
  description: { type: String },
  mainImg:     { type: String },
  carousel:    { type: [String], default: [] },
  sizes:       { type: [String], default: [] },
  units:       { type: String },
  gender:      { type: String, enum: ['men', 'women', 'unisex', 'kids'] },
  price:       { type: Number, required: true },
  discount:    { type: Number, default: 0 },
  active:      { type: Boolean, default: true },
}, { timestamps: true });

// ── Order ────────────────────────────────────────────────────────
// Stores a snapshot of address + price at the time of purchase.
// Product title/image are looked up via populate when needed.
const orderSchema = new Schema({
  userId:              { type: Schema.Types.ObjectId, ref: 'users', required: true },
  productId:           { type: Schema.Types.ObjectId, ref: 'products', required: true },
  addressSnapshot:     { type: addressSchema, required: true }, // frozen copy
  size:                { type: String },
  quantity:            { type: Number, required: true },
  priceAtPurchase:     { type: Number, required: true },  // price × quantity
  discountAtPurchase:  { type: Number, default: 0 },
  paymentMethod:       { type: String },
  orderStatus: {
    type: String,
    enum: ['order placed', 'processing', 'shipped', 'out for delivery', 'delivered', 'cancelled'],
    default: 'order placed',
  },
  deliveryDate: { type: Date },
}, { timestamps: true });

// ── Cart ─────────────────────────────────────────────────────────
const cartSchema = new Schema({
  userId:    { type: Schema.Types.ObjectId, ref: 'users', required: true },
  productId: { type: Schema.Types.ObjectId, ref: 'products', required: true },
  size:      { type: String },
  quantity:  { type: Number, default: 1 },
});

// ── FeedBack ─────────────────────────────────────────────────────
const feedBackSchema = new Schema({
  userId:        { type: Schema.Types.ObjectId, ref: 'users', required: true },
  productId:     { type: Schema.Types.ObjectId, ref: 'products', required: true },
  rating:        { type: Number, min: 1, max: 5, default: 0 },
  description:   { type: String },
  productImages: { type: [String], default: [] },
}, { timestamps: true });

// ── Admin config (singleton) ──────────────────────────────────────
const adminSchema = new Schema({
  banner:             { type: String },
  featuredCategories: [{ type: Schema.Types.ObjectId, ref: 'categories' }],
});

export const User       = mongoose.model('users', userSchema);
export const Category   = mongoose.model('categories', categorySchema);
export const Product    = mongoose.model('products', productSchema);
export const Orders     = mongoose.model('orders', orderSchema);
export const Cart       = mongoose.model('cart', cartSchema);
export const FeedBack   = mongoose.model('feedback', feedBackSchema);
export const Admin      = mongoose.model('admin', adminSchema);