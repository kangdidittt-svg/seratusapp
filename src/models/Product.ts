import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  images: string[];
  downloadLink: string;
  fileSize: string;
  fileFormat: string;
  tags: string[];
  featured: boolean;
  isOnSale: boolean;
  salePercentage?: number;
  totalSold: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  originalPrice: {
    type: Number,
    min: 0,
  },
  category: {
    type: String,
    required: true,
    enum: ['brush', 'action', 'texture', 'preset', 'template', 'other'],
  },
  images: {
    type: [String],
    required: true,
    validate: {
      validator: function(v: string[]) {
        return v && v.length > 0;
      },
      message: 'At least one image is required'
    }
  },
  downloadLink: {
    type: String,
    required: true,
  },
  fileSize: {
    type: String,
    required: true,
  },
  fileFormat: {
    type: String,
    required: true,
  },
  tags: {
    type: [String],
    default: [],
  },
  featured: {
    type: Boolean,
    default: false,
  },
  isOnSale: {
    type: Boolean,
    default: false,
  },
  salePercentage: {
    type: Number,
    min: 0,
    max: 100,
  },
  totalSold: {
    type: Number,
    default: 0,
    min: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Indexes for performance
ProductSchema.index({ category: 1, isActive: 1 });
ProductSchema.index({ featured: -1, createdAt: -1 });
ProductSchema.index({ totalSold: -1 });
ProductSchema.index({ isOnSale: -1, salePercentage: -1 });

export default mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);