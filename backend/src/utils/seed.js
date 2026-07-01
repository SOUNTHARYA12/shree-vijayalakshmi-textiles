require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const { Category, Coupon } = require('../models/index');

const seed = async () => {
  await connectDB();
  
  console.log('🌱 Seeding database...');

  // Clear existing data
  await Promise.all([Category.deleteMany(), Product.deleteMany(), Coupon.deleteMany()]);

  // Create admin
  const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (!adminExists) {
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL || 'admin@svt.com',
      password: 'Admin@123',
      role: 'admin',
      isVerified: true
    });
    console.log('✅ Admin created');
  }

  // Categories
  const categories = await Category.insertMany([
    { name: 'Kanchipuram Silk', slug: 'kanchipuram-silk', sortOrder: 1, description: 'Traditional Kanchipuram silk sarees from Tamil Nadu' },
    { name: 'Banarasi Silk', slug: 'banarasi-silk', sortOrder: 2, description: 'Exquisite Banarasi silk sarees from Varanasi' },
    { name: 'Cotton Sarees', slug: 'cotton-sarees', sortOrder: 3, description: 'Comfortable and elegant cotton sarees' },
    { name: 'Designer Sarees', slug: 'designer-sarees', sortOrder: 4, description: 'Modern designer sarees for special occasions' },
    { name: 'Bridal Collection', slug: 'bridal-collection', sortOrder: 5, description: 'Premium bridal sarees for your special day' },
    { name: 'Georgette Sarees', slug: 'georgette-sarees', sortOrder: 6, description: 'Flowing georgette sarees for every occasion' },
    { name: 'Patola Silk', slug: 'patola-silk', sortOrder: 7, description: 'Authentic double ikat Patola silk sarees' },
    { name: 'Chanderi Silk', slug: 'chanderi-silk', sortOrder: 8, description: 'Lightweight Chanderi silk sarees' }
  ]);

  console.log('✅ Categories created');

  // Products
  const products = [
    {
      name: 'Royal Gold Kanchipuram Silk Saree',
      description: 'Exquisite Kanchipuram silk saree with pure zari work. Features traditional temple border with intricate gold thread weaving. Perfect for weddings and grand celebrations.',
      shortDescription: 'Pure silk Kanchipuram with gold zari temple border',
      category: categories[0]._id,
      price: 18500,
      originalPrice: 24000,
      material: 'Pure Silk (Mulberry)',
      color: ['Gold', 'Red'],
      occasion: ['Wedding', 'Festival', 'Bridal'],
      length: '6.3 meters',
      blouseIncluded: true,
      blouseDetails: 'Matching contrast blouse piece included (0.8m)',
      careInstructions: 'Dry clean only. Store in a muslin cloth.',
      origin: 'Kanchipuram, Tamil Nadu',
      stock: 12,
      sku: 'KS-001',
      tags: ['kanchipuram', 'silk', 'wedding', 'bridal', 'zari'],
      isFeatured: true, isBridal: true, isBestseller: true,
      images: [
        { url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800', alt: 'Kanchipuram Silk Saree Front' }
      ]
    },
    {
      name: 'Crimson Banarasi Brocade Saree',
      description: 'Stunning deep crimson Banarasi saree with heavy brocade work. Rich meenakari motifs in gold and silver thread. Comes with a matching blouse piece.',
      shortDescription: 'Deep crimson Banarasi with heavy brocade and meenakari work',
      category: categories[1]._id,
      price: 15999,
      originalPrice: 20000,
      material: 'Banarasi Silk',
      color: ['Crimson', 'Gold'],
      occasion: ['Wedding', 'Reception', 'Festive'],
      length: '6.5 meters',
      blouseIncluded: true,
      stock: 8,
      sku: 'BS-001',
      tags: ['banarasi', 'brocade', 'wedding', 'silk'],
      isFeatured: true, isTrending: true,
      images: [
        { url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800', alt: 'Banarasi Saree' }
      ]
    },
    {
      name: 'Ivory Pure Cotton Handloom Saree',
      description: 'Soft handwoven pure cotton saree in pristine ivory with delicate zari border. Perfect for daily wear and office. Breathable and comfortable for all seasons.',
      shortDescription: 'Handwoven pure cotton in ivory with zari border',
      category: categories[2]._id,
      price: 2499,
      originalPrice: 3200,
      material: 'Pure Cotton',
      color: ['Ivory', 'Gold'],
      occasion: ['Daily Wear', 'Office', 'Casual'],
      length: '6 meters',
      blouseIncluded: false,
      careInstructions: 'Machine wash cold or hand wash. Do not bleach.',
      stock: 45,
      sku: 'CT-001',
      tags: ['cotton', 'handloom', 'daily wear', 'comfortable'],
      isNewArrival: true, isBestseller: true,
      images: [
        { url: 'https://images.unsplash.com/photo-1617627143233-4ce6d4ef1fba?w=800', alt: 'Cotton Handloom Saree' }
      ]
    },
    {
      name: 'Midnight Blue Patola Silk Saree',
      description: 'Authentic double ikat Patola silk saree from Patan, Gujarat. Geometric patterns in midnight blue with gold and white. A timeless heirloom piece.',
      shortDescription: 'Authentic Patan double ikat Patola in midnight blue',
      category: categories[6]._id,
      price: 35000,
      originalPrice: 42000,
      material: 'Patola Silk',
      color: ['Navy Blue', 'Gold', 'White'],
      occasion: ['Wedding', 'Special Occasion'],
      length: '6 meters',
      blouseIncluded: true,
      stock: 5,
      sku: 'PT-001',
      tags: ['patola', 'ikat', 'gujarat', 'premium', 'heirloom'],
      isFeatured: true, isBridal: true,
      images: [
        { url: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4a4e?w=800', alt: 'Patola Silk Saree' }
      ]
    },
    {
      name: 'Pastel Peach Georgette Party Saree',
      description: 'Elegant flowing georgette saree in soft pastel peach with embroidered border. Lightweight and graceful for parties and evening events.',
      shortDescription: 'Flowing pastel peach georgette with embroidery',
      category: categories[5]._id,
      price: 4999,
      originalPrice: 6500,
      material: 'Georgette',
      color: ['Peach', 'Gold'],
      occasion: ['Party', 'Evening', 'Festive'],
      length: '5.5 meters',
      blouseIncluded: false,
      stock: 25,
      sku: 'GG-001',
      tags: ['georgette', 'party', 'lightweight', 'embroidery'],
      isNewArrival: true, isTrending: true,
      images: [
        { url: 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?w=800', alt: 'Georgette Saree' }
      ]
    },
    {
      name: 'Grand Bridal Kanjivaram Silk Saree',
      description: 'Opulent bridal Kanjivaram saree with elaborate peacock and floral motifs in pure gold zari. The quintessential South Indian bridal saree. Made-to-order available.',
      shortDescription: 'Opulent bridal Kanjivaram with peacock gold zari motifs',
      category: categories[4]._id,
      price: 55000,
      originalPrice: 68000,
      material: 'Pure Silk with Gold Zari',
      color: ['Red', 'Gold'],
      occasion: ['Bridal', 'Wedding'],
      length: '6.3 meters',
      blouseIncluded: true,
      blouseDetails: 'Matching grand brocade blouse piece (1m)',
      stock: 6,
      sku: 'BC-001',
      tags: ['bridal', 'kanjivaram', 'gold zari', 'wedding', 'south indian'],
      isFeatured: true, isBridal: true,
      images: [
        { url: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=800', alt: 'Bridal Kanjivaram' }
      ]
    },
    {
      name: 'Emerald Green Chanderi Silk Saree',
      description: 'Lightweight and luxurious Chanderi silk saree in jewel-toned emerald green. Fine gold butti work throughout with elegant gold border. Perfect for festivals.',
      shortDescription: 'Emerald green Chanderi with gold butti and border',
      category: categories[7]._id,
      price: 8500,
      originalPrice: 11000,
      material: 'Chanderi Silk',
      color: ['Emerald Green', 'Gold'],
      occasion: ['Festival', 'Wedding Guest', 'Celebration'],
      length: '6 meters',
      blouseIncluded: false,
      stock: 18,
      sku: 'CH-001',
      tags: ['chanderi', 'silk', 'festival', 'butti', 'lightweight'],
      isTrending: true, isNewArrival: true,
      images: [
        { url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?w=800', alt: 'Chanderi Silk Saree' }
      ]
    },
    {
      name: 'Navy Blue Linen Cotton Saree',
      description: 'Contemporary linen-cotton blend saree in deep navy blue. Simple and sophisticated with a contrast ivory border. Ideal for everyday office wear.',
      shortDescription: 'Contemporary linen-cotton in navy with ivory border',
      category: categories[2]._id,
      price: 1999,
      originalPrice: 2800,
      material: 'Linen Cotton',
      color: ['Navy Blue', 'Ivory'],
      occasion: ['Office', 'Daily Wear', 'Casual'],
      length: '6 meters',
      blouseIncluded: false,
      stock: 60,
      sku: 'CT-002',
      tags: ['linen', 'cotton', 'office', 'casual', 'everyday'],
      isNewArrival: true,
      images: [
        { url: 'https://images.unsplash.com/photo-1617627143750-b7cf4a05b2ea?w=800', alt: 'Linen Cotton Saree' }
      ]
    }
  ];

  await Product.insertMany(products);
  console.log('✅ Products seeded');

  // Coupons
  await Coupon.insertMany([
    {
      code: 'WELCOME10',
      description: '10% off on your first order',
      type: 'percentage',
      value: 10,
      maxDiscount: 1000,
      minOrderAmount: 1000,
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      usageLimit: 1000
    },
    {
      code: 'FESTIVAL500',
      description: '₹500 off on orders above ₹5000',
      type: 'fixed',
      value: 500,
      minOrderAmount: 5000,
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      usageLimit: 500
    },
    {
      code: 'BRIDAL15',
      description: '15% off on bridal collection',
      type: 'percentage',
      value: 15,
      maxDiscount: 5000,
      minOrderAmount: 10000,
      endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      usageLimit: 200
    }
  ]);

  console.log('✅ Coupons seeded');
  console.log('🎉 Database seeded successfully!');
  process.exit(0);
};

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
