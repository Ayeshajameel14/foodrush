const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: [true, 'Restaurant name required'], trim: true },
    description: { type: String, required: [true, 'Description required'], maxlength: 500 },
    cuisine: [{ type: String }],
    categories: [{ type: String }],
    address: { type: String, required: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    logo: { type: String, default: '' },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    deliveryTime: { type: String, default: '30-45' },
    deliveryFee: { type: Number, default: 2.99 },
    minimumOrder: { type: Number, default: 10 },
    isOpen: { type: Boolean, default: true },
    isApproved: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    tags: [{ type: String }],
    openingHours: {
      open: { type: String, default: '10:00' },
      close: { type: String, default: '22:00' },
    },
  },
  { timestamps: true }
);

restaurantSchema.index({ name: 'text', description: 'text' });
restaurantSchema.index({ cuisine: 1 });
restaurantSchema.index({ isApproved: 1, isOpen: 1 });

module.exports = mongoose.model('Restaurant', restaurantSchema);
