'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingCartIcon, StarIcon, FireIcon, EyeIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import PurchaseModal from './PurchaseModal';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  images: string[];
  fileSize: string;
  fileFormat: string;
  tags: string[];
  featured: boolean;
  isOnSale: boolean;
  salePercentage?: number;
  totalSold: number;
}

interface ProductGridProps {
  category?: string;
  sortBy?: string;
  sortOrder?: string;
  viewMode?: 'grid' | 'list';
  limit?: number;
}

export default function ProductGrid({ 
  category, 
  sortBy = 'createdAt', 
  sortOrder = 'desc', 
  viewMode = 'grid',
  limit 
}: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (sortBy) params.append('sortBy', sortBy);
      if (sortOrder) params.append('sortOrder', sortOrder);
      if (limit) params.append('limit', limit.toString());
      
      const response = await fetch(`/api/products?${params}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, [category, sortBy, sortOrder, limit]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleBuyNow = (product: Product) => {
    setSelectedProduct(product);
    setShowPurchaseModal(true);
  };

  const handlePurchaseSuccess = () => {
    alert('Pesanan berhasil dibuat! Silakan tunggu konfirmasi dari admin.');
  };

  const handleCloseModal = () => {
    setShowPurchaseModal(false);
    setSelectedProduct(null);
  };

  if (loading) {
    const skeletonCount = viewMode === 'grid' ? 8 : 6;
    return (
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6' : 'space-y-6'}>
        {[...Array(skeletonCount)].map((_, i) => (
          <div key={i} className={viewMode === 'grid' ? 'bg-gray-800 rounded-lg p-6 animate-pulse' : 'bg-gray-800 rounded-lg p-6 animate-pulse flex gap-6'}>
            <div className={viewMode === 'grid' ? 'aspect-square bg-gray-700 rounded-lg mb-4' : 'w-48 h-32 bg-gray-700 rounded-lg flex-shrink-0'} />
            <div className="flex-1">
              <div className="h-4 bg-gray-700 rounded mb-2" />
              <div className="h-3 bg-gray-700 rounded mb-4 w-3/4" />
              <div className="h-6 bg-gray-700 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShoppingCartIcon className="h-12 w-12 text-gray-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-400 mb-2">Tidak ada produk ditemukan</h3>
        <p className="text-gray-500">Coba ubah filter atau kategori untuk melihat produk lainnya.</p>
      </div>
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        {products.map((product, index) => (
          <motion.div
            key={product._id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-lg overflow-hidden hover:bg-gray-800/70 transition-all duration-300 border border-gray-700/50"
          >
            <div className="flex flex-col md:flex-row">
              <div className="relative md:w-64 h-48 md:h-auto overflow-hidden">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 256px"
                />
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                  {product.featured && (
                    <div className="flex items-center gap-1 bg-yellow-600/90 text-white text-xs font-semibold px-2 py-1 rounded-full">
                      <StarSolidIcon className="h-3 w-3" />
                      Featured
                    </div>
                  )}
                  {product.isOnSale && product.salePercentage && (
                    <div className="flex items-center gap-1 bg-red-600/90 text-white text-xs font-semibold px-2 py-1 rounded-full">
                      <FireIcon className="h-3 w-3" />
                      -{product.salePercentage}%
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex-1 p-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between h-full">
                  <div className="flex-1 mb-4 md:mb-0 md:pr-6">
                    <div className="mb-2">
                      <span className="text-xs text-blue-400 font-medium uppercase tracking-wide">
                        {product.category}
                      </span>
                    </div>
                    
                    <h3 className="font-semibold text-xl text-white mb-3">
                      {product.name}
                    </h3>
                    
                    <p className="text-gray-400 mb-4 line-clamp-2">
                      {product.description}
                    </p>
                    
                    {/* Product info */}
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                      <span>{product.fileFormat}</span>
                      <span>•</span>
                      <span>{product.fileSize}</span>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <StarIcon className="h-4 w-4" />
                        {product.totalSold} terjual
                      </div>
                    </div>
                    
                    {/* Tags */}
                    {product.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {product.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 bg-gray-700/50 text-gray-300 text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col items-end">
                    {/* Price */}
                    <div className="text-right mb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-white">
                          {formatPrice(product.price)}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="text-lg text-gray-500 line-through">
                            {formatPrice(product.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Actions */}
                    <div className="flex gap-2">
                      <Link
                        href={`/products/${product._id}`}
                        className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center gap-2"
                      >
                        <EyeIcon className="h-4 w-4" />
                        Detail
                      </Link>
                      <button
                        onClick={() => handleBuyNow(product)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center gap-2"
                      >
                        <ShoppingCartIcon className="h-4 w-4" />
                        Beli Sekarang
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product, index) => (
        <motion.div
          key={product._id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-lg overflow-hidden hover:bg-gray-800/70 transition-all duration-300 group border border-gray-700/50"
        >
          <div className="relative aspect-square overflow-hidden">
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-110"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
            
            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {product.featured && (
                <div className="flex items-center gap-1 bg-yellow-600/90 text-white text-xs font-semibold px-2 py-1 rounded-full">
                  <StarSolidIcon className="h-3 w-3" />
                  Featured
                </div>
              )}
              {product.isOnSale && product.salePercentage && (
                <div className="flex items-center gap-1 bg-red-600/90 text-white text-xs font-semibold px-2 py-1 rounded-full">
                  <FireIcon className="h-3 w-3" />
                  -{product.salePercentage}%
                </div>
              )}
            </div>
            
            {/* Quick buy overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <button
                onClick={() => handleBuyNow(product)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-full transition-colors duration-200 flex items-center gap-2"
              >
                <ShoppingCartIcon className="h-4 w-4" />
                Beli Sekarang
              </button>
            </div>
          </div>
          
          <div className="p-6">
            <div className="mb-2">
              <span className="text-xs text-blue-400 font-medium uppercase tracking-wide">
                {product.category}
              </span>
            </div>
            
            <h3 className="font-semibold text-lg text-white mb-2 line-clamp-2">
              {product.name}
            </h3>
            
            <p className="text-gray-400 text-sm mb-4 line-clamp-2">
              {product.description}
            </p>
            
            {/* Product info */}
            <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
              <span>{product.fileFormat}</span>
              <span>{product.fileSize}</span>
            </div>
            
            {/* Tags */}
            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-4">
                {product.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-gray-700/50 text-gray-300 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            
            {/* Price and stats */}
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-white">
                    {formatPrice(product.price)}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-sm text-gray-500 line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <StarIcon className="h-3 w-3" />
                  {product.totalSold} terjual
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
      
      {/* Purchase Modal */}
      <PurchaseModal
        isOpen={showPurchaseModal}
        onClose={handleCloseModal}
        product={selectedProduct}
        onSuccess={handlePurchaseSuccess}
      />
    </div>
  );
}