'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingCartIcon, StarIcon, FireIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';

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

interface FeaturedProductsProps {
  limit?: number;
}

export default function FeaturedProducts({ limit = 4 }: FeaturedProductsProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await fetch(`/api/products?featured=true&limit=${limit}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, [limit]);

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

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="aspect-square bg-gray-700 rounded-lg mb-4" />
            <div className="h-4 bg-gray-700 rounded mb-2" />
            <div className="h-3 bg-gray-700 rounded mb-4 w-3/4" />
            <div className="h-6 bg-gray-700 rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">Belum ada produk unggulan yang tersedia.</p>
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
              <Link
                href={`/products/${product._id}`}
                className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-full transition-colors duration-200 flex items-center gap-2"
              >
                <ShoppingCartIcon className="h-4 w-4" />
                Lihat Detail
              </Link>
            </div>
          </div>
          
          <div className="p-6">
            <div className="mb-2">
              <span className="text-xs text-purple-400 font-medium uppercase tracking-wide">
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
    </div>
  );
}