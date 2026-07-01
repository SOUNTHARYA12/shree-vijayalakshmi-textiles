const Product = require('../models/Product');
const { Category } = require('../models/index');

// @desc    Get all products with filtering, sorting, pagination
// @route   GET /api/products
const getProducts = async (req, res) => {
  try {
    const {
      keyword, category, color, material, occasion,
      minPrice, maxPrice, sort, page = 1, limit = 12,
      isFeatured, isNewArrival, isTrending, isBridal, isBestseller
    } = req.query;

    const query = { isActive: true };

    // Search
    if (keyword) {
      query.$text = { $search: keyword };
    }

    // Filters
    if (category) query.category = category;
    if (color) query.color = { $in: color.split(',') };
    if (material) query.material = { $regex: material, $options: 'i' };
    if (occasion) query.occasion = { $in: occasion.split(',') };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (isFeatured === 'true') query.isFeatured = true;
    if (isNewArrival === 'true') query.isNewArrival = true;
    if (isTrending === 'true') query.isTrending = true;
    if (isBridal === 'true') query.isBridal = true;
    if (isBestseller === 'true') query.isBestseller = true;

    // Sort
    let sortObj = { createdAt: -1 };
    switch (sort) {
      case 'price_asc': sortObj = { price: 1 }; break;
      case 'price_desc': sortObj = { price: -1 }; break;
      case 'rating': sortObj = { ratings: -1 }; break;
      case 'popular': sortObj = { soldCount: -1 }; break;
      case 'newest': sortObj = { createdAt: -1 }; break;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortObj)
      .skip(skip)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product
// @route   GET /api/products/:slug
const getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ 
      $or: [{ slug: req.params.slug }, { _id: req.params.slug }],
      isActive: true 
    }).populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Increment view count
    await Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1 } });

    // Related products
    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true
    }).limit(8).select('name price images ratings slug discount originalPrice');

    res.json({ success: true, product, related });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create product (Admin)
// @route   POST /api/products
const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product removed.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get homepage collections
// @route   GET /api/products/home
const getHomeProducts = async (req, res) => {
  try {
    const [featured, newArrivals, trending, bridal, bestsellers] = await Promise.all([
      Product.find({ isFeatured: true, isActive: true }).limit(8).select('name price images ratings slug discount originalPrice isBridal'),
      Product.find({ isNewArrival: true, isActive: true }).sort({ createdAt: -1 }).limit(8).select('name price images ratings slug discount originalPrice'),
      Product.find({ isTrending: true, isActive: true }).limit(8).select('name price images ratings slug discount originalPrice'),
      Product.find({ isBridal: true, isActive: true }).limit(8).select('name price images ratings slug discount originalPrice'),
      Product.find({ isBestseller: true, isActive: true }).limit(8).select('name price images ratings slug discount originalPrice')
    ]);

    res.json({ success: true, featured, newArrivals, trending, bridal, bestsellers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getHomeProducts };
