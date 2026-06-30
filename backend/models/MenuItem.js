const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    name: { type: String, required: [true, 'Item name required'], trim: true },
    description: { type: String, default: '', maxlength: 400 },
    price: { type: Number, required: [true, 'Price required'], min: 0 },
    category: { type: String, default: '' },
    image: { type: String, default: '' },
    isVeg: { type: Boolean, default: false },
    isPopular: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    calories: { type: Number, default: 0 },
    prepTime: { type: Number, default: 15 },
    rating: { type: Number, default: 4.0, min: 0, max: 5 },
    spiceLevel: { type: String, enum: ['none', 'mild', 'medium', 'hot', 'extra-hot'], default: 'none' },
    allergens: [{ type: String }],
  },
  { timestamps: true }
);

menuItemSchema.index({ restaurant: 1, isAvailable: 1 });

module.exports = mongoose.model('MenuItem', menuItemSchema);
