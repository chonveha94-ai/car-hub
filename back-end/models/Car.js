const mongoose = require('mongoose');

const carSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    brand: { type: String, required: true, trim: true, index: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    price: { type: Number, required: true, min: 0 },
    topSpeed: { type: String, required: true, trim: true },
    horsepower: { type: String, required: true, trim: true },
    engine: { type: String, default: 'Performance Powertrain' },
    acceleration: { type: String, default: '0-100 km/h — N/A' },
    transmission: { type: String, default: 'Automatic' },
    drivetrain: { type: String, default: 'AWD' },
    weight: { type: String, default: 'N/A' },
    mileage: { type: String, default: '0 km' },
    category: { type: String, default: 'Supercar' },
    origin: { type: String, default: 'Europe' },
    production: { type: String, default: 'Series Production' },
    condition: { type: String, default: 'Certified' },
    isNewArrival: { type: Boolean, default: false },
    image: { type: String, default: '' },
    images: { type: [String], default: [] },
    description: { type: String, default: '' },
    isCustomListing: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Car', carSchema);
