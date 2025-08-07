import { Suspense } from 'react';
import Hero from '@/components/Hero';
import PortfolioGrid from '@/components/portfolio/PortfolioGrid';
import FeaturedProducts from '@/components/products/FeaturedProducts';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navigation />
      
      {/* Hero Section */}
      <Hero />
      
      {/* Portfolio Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Portfolio Terbaru
            </h2>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto">
              Koleksi karya ilustrasi terbaru yang telah saya kerjakan dengan penuh dedikasi dan kreativitas.
            </p>
          </div>
          <Suspense fallback={<div className="text-center py-8">Loading portfolio...</div>}>
            <PortfolioGrid limit={6} />
          </Suspense>
        </div>
      </section>
      
      {/* Featured Products Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Produk Digital Unggulan
            </h2>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto">
              Dapatkan brush, action, texture, dan aset digital berkualitas tinggi untuk meningkatkan karya Anda.
            </p>
          </div>
          <Suspense fallback={<div className="text-center py-8">Loading products...</div>}>
            <FeaturedProducts limit={4} />
          </Suspense>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}
