// MongoDB initialization script
db = db.getSiblingDB('seratus_studio');

// Create collections
db.createCollection('users');
db.createCollection('portfolios');
db.createCollection('products');
db.createCollection('orders');
db.createCollection('settings');

// Create admin user
db.users.insertOne({
  email: 'admin@seratusstudio.com',
  name: 'Admin',
  role: 'admin',
  password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6hsxq5S/kS', // password: admin123
  createdAt: new Date(),
  updatedAt: new Date()
});

// Create initial settings
db.settings.insertOne({
  siteName: 'SERATUS STUDIO',
  siteDescription: 'Portfolio dan Toko Digital Ilustrasi',
  portfolioGridColumns: 3,
  profileImage: '/images/profile.jpg',
  aboutContent: 'Saya adalah seorang ilustrator profesional dengan pengalaman bertahun-tahun dalam industri kreatif.',
  createdAt: new Date(),
  updatedAt: new Date()
});

console.log('Database initialized successfully!');