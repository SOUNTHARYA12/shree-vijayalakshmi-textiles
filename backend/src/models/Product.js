const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, lowercase: true },
  description: { type: String, required: true },
  shortDescription: String,
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  subCategory: String,

  // Pricing
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 },
  discount: { type: Number, default: 0, min: 0, max: 100 },

  // Images
  images: [{
    url: { type: String, required: true },
    publicId: String,
    alt: String
  }],
  videoUrl: String,

  // Product Details
  material: String,
  color: [String],
  occasion: [String],
  careInstructions: String,
  blouseIncluded: { type: Boolean, default: false },
  blouseDetails: String,
  length: String,
  width: String,
  weight: String,
  origin: { type: String, default: 'India' },

  // Inventory
  stock: { type: Number, required: true, default: 0 },
  sku: { type: String, unique: true },

  // Tags & SEO
  tags: [String],
  metaTitle: String,
  metaDescription: String,

  // Stats
  ratings: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  soldCount: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },

  // Status
  isFeatured: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  isBestseller: { type: Boolean, default: false },
  isBridal: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Auto-generate slug from name
productSchema.pre('save', function(next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') + '-' + Date.now();
  }
  // Calculate discount price
  if (this.originalPrice && this.originalPrice > this.price) {
    this.discount = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  next();
});

// Index for search
productSchema.index({ name: 'text', description: 'text', tags: 'text', material: 'text' });
productSchema.index({ category: 1, price: 1, ratings: -1 });
productSchema.index({ isActive: 1, isFeatured: 1, createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);
