// ==================== CART ROUTES ====================
const express = require('express');
const { protect, adminOnly } = require('../middleware/auth');
const { Cart } = require('../models/index');
const Product = require('../models/Product');

const cartRouter = express.Router();
cartRouter.use(protect);

cartRouter.get('/', async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name images price stock slug');
    res.json({ success: true, cart: cart || { items: [] } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

cartRouter.post('/add', async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product || !product.isActive) return res.status(404).json({ success: false, message: 'Product not found.' });
    if (product.stock < quantity) return res.status(400).json({ success: false, message: 'Insufficient stock.' });

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const idx = cart.items.findIndex(i => i.product.toString() === productId);
    if (idx >= 0) {
      cart.items[idx].quantity = Math.min(cart.items[idx].quantity + quantity, product.stock);
    } else {
      cart.items.push({ product: productId, quantity, price: product.price });
    }
    await cart.save();
    await cart.populate('items.product', 'name images price stock slug');
    res.json({ success: true, cart });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

cartRouter.put('/item/:productId', async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found.' });
    const item = cart.items.find(i => i.product.toString() === req.params.productId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not in cart.' });
    if (quantity <= 0) {
      cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
    } else {
      item.quantity = quantity;
    }
    await cart.save();
    await cart.populate('items.product', 'name images price stock slug');
    res.json({ success: true, cart });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

cartRouter.delete('/item/:productId', async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found.' });
    cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
    await cart.save();
    res.json({ success: true, message: 'Item removed.' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

cartRouter.delete('/clear', async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ success: true, message: 'Cart cleared.' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ==================== ORDER ROUTES ====================
const orderRouter = express.Router();
const { createOrder, getUserOrders, getOrder, cancelOrder } = require('../controllers/orderController');
orderRouter.use(protect);
orderRouter.post('/', createOrder);
orderRouter.get('/', getUserOrders);
orderRouter.get('/:id', getOrder);
orderRouter.put('/:id/cancel', cancelOrder);

// ==================== PAYMENT ROUTES ====================
const paymentRouter = express.Router();
const { createRazorpayOrder, verifyRazorpayPayment, validateCoupon } = require('../controllers/orderController');
paymentRouter.use(protect);
paymentRouter.post('/razorpay/create', createRazorpayOrder);
paymentRouter.post('/razorpay/verify', verifyRazorpayPayment);
paymentRouter.post('/coupon/validate', validateCoupon);

// ==================== REVIEW ROUTES ====================
const reviewRouter = express.Router();
const { Review } = require('../models/index');
reviewRouter.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId, isApproved: true })
      .populate('user', 'name avatar').sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
reviewRouter.post('/', protect, async (req, res) => {
  try {
    const existing = await Review.findOne({ product: req.body.product, user: req.user._id });
    if (existing) return res.status(400).json({ success: false, message: 'Already reviewed.' });
    const review = await Review.create({ ...req.body, user: req.user._id });
    await review.populate('user', 'name avatar');
    res.status(201).json({ success: true, review });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ==================== CATEGORY ROUTES ====================
const categoryRouter = express.Router();
const { Category } = require('../models/index');
categoryRouter.get('/', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1 });
    res.json({ success: true, categories });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
categoryRouter.post('/', protect, adminOnly, async (req, res) => {
  try {
    const cat = await Category.create(req.body);
    res.status(201).json({ success: true, category: cat });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
categoryRouter.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, category: cat });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ==================== UPLOAD ROUTES ====================
const uploadRouter = express.Router();
const { upload, cloudinary } = require('../config/cloudinary');
uploadRouter.post('/product-images', protect, adminOnly, upload.array('images', 10), async (req, res) => {
  try {
    const images = req.files.map(f => ({ url: f.path, publicId: f.filename }));
    res.json({ success: true, images });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
uploadRouter.delete('/image', protect, adminOnly, async (req, res) => {
  try {
    await cloudinary.uploader.destroy(req.body.publicId);
    res.json({ success: true, message: 'Image deleted.' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ==================== ADMIN ROUTES ====================
const adminRouter = express.Router();
const { getDashboard, getOrders: adminGetOrders, updateOrderStatus, getUsers, toggleBlockUser, createCoupon, getCoupons, updateCoupon, deleteCoupon } = require('../controllers/adminController');
adminRouter.use(protect, adminOnly);
adminRouter.get('/dashboard', getDashboard);
adminRouter.get('/orders', adminGetOrders);
adminRouter.put('/orders/:id/status', updateOrderStatus);
adminRouter.get('/users', getUsers);
adminRouter.put('/users/:id/block', toggleBlockUser);
adminRouter.get('/coupons', getCoupons);
adminRouter.post('/coupons', createCoupon);
adminRouter.put('/coupons/:id', updateCoupon);
adminRouter.delete('/coupons/:id', deleteCoupon);

// ==================== USER ROUTES ====================
const userRouter = express.Router();
userRouter.use(protect);
userRouter.get('/profile', async (req, res) => {
  try {
    const user = await require('../models/User').findById(req.user._id);
    res.json({ success: true, user });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
userRouter.put('/profile', async (req, res) => {
  try {
    const { name, mobile, preferences } = req.body;
    const user = await require('../models/User').findByIdAndUpdate(req.user._id, { name, mobile, preferences }, { new: true });
    res.json({ success: true, user });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
userRouter.get('/addresses', async (req, res) => {
  try {
    const user = await require('../models/User').findById(req.user._id).select('addresses');
    res.json({ success: true, addresses: user.addresses });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
userRouter.post('/addresses', async (req, res) => {
  try {
    const user = await require('../models/User').findById(req.user._id);
    if (req.body.isDefault) user.addresses.forEach(a => a.isDefault = false);
    user.addresses.push(req.body);
    await user.save({ validateBeforeSave: false });
    res.status(201).json({ success: true, addresses: user.addresses });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
userRouter.delete('/addresses/:addressId', async (req, res) => {
  try {
    const user = await require('../models/User').findById(req.user._id);
    user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.addressId);
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, addresses: user.addresses });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ==================== WISHLIST ROUTES ====================
const wishlistRouter = express.Router();
wishlistRouter.use(protect);
wishlistRouter.get('/', async (req, res) => {
  try {
    const user = await require('../models/User').findById(req.user._id).populate('wishlist', 'name images price ratings slug discount originalPrice');
    res.json({ success: true, wishlist: user.wishlist });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
wishlistRouter.post('/toggle', async (req, res) => {
  try {
    const { productId } = req.body;
    const user = await require('../models/User').findById(req.user._id);
    const idx = user.wishlist.indexOf(productId);
    let added;
    if (idx >= 0) { user.wishlist.splice(idx, 1); added = false; }
    else { user.wishlist.push(productId); added = true; }
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, added, wishlist: user.wishlist });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ==================== COUPON ROUTES (public) ====================
const couponRouter = express.Router();
couponRouter.post('/validate', protect, async (req, res) => {
  try {
    const { code, amount } = req.body;
    const { Coupon } = require('../models/index');
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon || coupon.endDate < Date.now()) return res.status(400).json({ success: false, message: 'Invalid or expired coupon.' });
    if (coupon.usedCount >= coupon.usageLimit) return res.status(400).json({ success: false, message: 'Coupon limit reached.' });
    if (amount < coupon.minOrderAmount) return res.status(400).json({ success: false, message: `Minimum order ₹${coupon.minOrderAmount} required.` });
    let discount = coupon.type === 'percentage' ? Math.min((amount * coupon.value) / 100, coupon.maxDiscount || Infinity) : coupon.value;
    res.json({ success: true, discount: Math.round(discount), coupon: { code: coupon.code, description: coupon.description } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = { cartRouter, orderRouter, paymentRouter, reviewRouter, categoryRouter, uploadRouter, adminRouter, userRouter, wishlistRouter, couponRouter };
