const Razorpay = require('razorpay');
const crypto = require('crypto');
const { Order, Cart, Coupon } = require('../models/index');
const Product = require('../models/Product');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// ==================== ORDERS ====================

// @desc    Create order
// @route   POST /api/orders
const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, payment, couponCode } = req.body;

    // Validate stock and prices
    let subtotal = 0;
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: `Product ${item.product} not available.` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `${product.name} is out of stock.` });
      }
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0]?.url,
        price: product.price,
        quantity: item.quantity
      });
      subtotal += product.price * item.quantity;
    }

    // Apply coupon
    let couponDiscount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon && coupon.endDate > Date.now() && coupon.usedCount < coupon.usageLimit && subtotal >= coupon.minOrderAmount) {
        if (coupon.type === 'percentage') {
          couponDiscount = Math.min((subtotal * coupon.value) / 100, coupon.maxDiscount || Infinity);
        } else {
          couponDiscount = coupon.value;
        }
        appliedCoupon = coupon._id;
      }
    }

    const shipping = subtotal > 999 ? 0 : 99;
    const tax = Math.round(subtotal * 0.05); // 5% GST
    const total = subtotal - couponDiscount + shipping + tax;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      pricing: { subtotal, discount: 0, couponDiscount, shipping, tax, total },
      coupon: appliedCoupon,
      couponCode,
      payment: { method: payment.method, status: payment.method === 'cod' ? 'pending' : 'pending' },
      statusHistory: [{ status: 'placed', message: 'Order placed successfully' }]
    });

    // Deduct stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, soldCount: item.quantity }
      });
    }

    // Increment coupon usage
    if (appliedCoupon) {
      await Coupon.findByIdAndUpdate(appliedCoupon, { $inc: { usedCount: 1 } });
    }

    // Clear cart
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], appliedCoupon: null, couponCode: null });

    res.status(201).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders
const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'name images');
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product', 'name images slug');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (!['placed', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Order cannot be cancelled now.' });
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date();
    order.cancellationReason = req.body.reason || 'Cancelled by user';
    order.statusHistory.push({ status: 'cancelled', message: req.body.reason || 'Cancelled by user' });
    await order.save();

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity, soldCount: -item.quantity } });
    }

    res.json({ success: true, message: 'Order cancelled successfully.', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== PAYMENTS ====================

// @desc    Create Razorpay order
// @route   POST /api/payment/razorpay/create
const createRazorpayOrder = async (req, res) => {
  try {
    const { amount, orderId } = req.body;
    const options = {
      amount: Math.round(amount * 100), // paise
      currency: 'INR',
      receipt: `svt_${orderId}_${Date.now()}`,
      notes: { orderId }
    };

    const razorpayOrder = await razorpay.orders.create(options);
    res.json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Payment initialization failed.' });
  }
};

// @desc    Verify Razorpay payment
// @route   POST /api/payment/razorpay/verify
const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature.' });
    }

    await Order.findByIdAndUpdate(orderId, {
      'payment.status': 'paid',
      'payment.razorpayOrderId': razorpayOrderId,
      'payment.razorpayPaymentId': razorpayPaymentId,
      'payment.razorpaySignature': razorpaySignature,
      'payment.paidAt': new Date(),
      status: 'confirmed',
      $push: { statusHistory: { status: 'confirmed', message: 'Payment received. Order confirmed.' } }
    });

    res.json({ success: true, message: 'Payment verified. Order confirmed.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Validate coupon
// @route   POST /api/payment/coupon/validate
const validateCoupon = async (req, res) => {
  try {
    const { code, amount } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

    if (!coupon || coupon.endDate < Date.now()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired coupon.' });
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached.' });
    }
    if (amount < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount ₹${coupon.minOrderAmount} required.`
      });
    }

    let discount = coupon.type === 'percentage'
      ? Math.min((amount * coupon.value) / 100, coupon.maxDiscount || Infinity)
      : coupon.value;

    res.json({
      success: true,
      discount: Math.round(discount),
      coupon: { code: coupon.code, type: coupon.type, value: coupon.value, description: coupon.description }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createOrder, getUserOrders, getOrder, cancelOrder, createRazorpayOrder, verifyRazorpayPayment, validateCoupon };
