import mongoose from 'mongoose';
import categories from '../shared/categories.js';

// A "schema" describes what every item saved in the database looks like
const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    itemType: { type: String, required: true, enum: categories }, // must be in the list
    brandName: String,
    modelType: String,
    itemQuantity: { type: Number, min: 1, default: 1 },
    itemEstimatedValue: String,
    itemDurationOfUsage: String,
    itemDefects: String,
    itemRegion: { type: String, required: true },
    itemCityZone: String,
    itemSubcityWoreda: String,
    itemSpecificArea: String,
    itemsWillingToAccept: String,
    // Which user uploaded it (stores that user's id)
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // The photo itself
    file: {
      data: Buffer,
      contentType: String,
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

export default mongoose.model('Item', itemSchema);
