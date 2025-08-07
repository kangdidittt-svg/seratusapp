import mongoose, { Document, Schema } from 'mongoose';

export interface ISettings extends Document {
  siteName: string;
  siteDescription: string;
  portfolioGridColumns: number;
  profileImage: string;
  aboutContent: string;
  socialLinks: {
    instagram?: string;
    behance?: string;
    dribbble?: string;
    artstation?: string;
    email?: string;
  };
  contactInfo: {
    email: string;
    phone?: string;
    location?: string;
  };
  seoSettings: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>({
  siteName: {
    type: String,
    required: true,
    default: 'SERATUS STUDIO',
  },
  siteDescription: {
    type: String,
    required: true,
    default: 'Portfolio dan Toko Digital Ilustrasi',
  },
  portfolioGridColumns: {
    type: Number,
    required: true,
    min: 2,
    max: 6,
    default: 3,
  },
  profileImage: {
    type: String,
    default: '/images/profile.jpg',
  },
  aboutContent: {
    type: String,
    required: true,
    default: 'Saya adalah seorang ilustrator profesional dengan pengalaman bertahun-tahun dalam industri kreatif.',
  },
  socialLinks: {
    instagram: { type: String, default: '' },
    behance: { type: String, default: '' },
    dribbble: { type: String, default: '' },
    artstation: { type: String, default: '' },
    email: { type: String, default: '' },
  },
  contactInfo: {
    email: {
      type: String,
      required: true,
      default: 'hello@seratusstudio.com',
    },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
  },
  seoSettings: {
    metaTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    keywords: { type: [String], default: [] },
  },
}, {
  timestamps: true,
});

export default mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);