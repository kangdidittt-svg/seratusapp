'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { EyeIcon } from '@heroicons/react/24/outline';

interface Portfolio {
  _id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  tags: string[];
  featured: boolean;
}

interface PortfolioGridProps {
  limit?: number;
  category?: string;
}

export default function PortfolioGrid({ limit, category }: PortfolioGridProps) {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<Portfolio | null>(null);

  const fetchPortfolios = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (limit) params.append('limit', limit.toString());
      if (category) params.append('category', category);
      
      const response = await fetch(`/api/portfolio?${params}`);
      if (response.ok) {
        const data = await response.json();
        setPortfolios(data.portfolios || []);
      }
    } catch (error) {
      console.error('Error fetching portfolios:', error);
    } finally {
      setLoading(false);
    }
  }, [limit, category]);

  useEffect(() => {
    fetchPortfolios();
  }, [fetchPortfolios]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="aspect-square bg-gray-800 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (portfolios.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">Belum ada portfolio yang tersedia.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {portfolios.map((portfolio, index) => (
          <motion.div
            key={portfolio._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="group relative aspect-square overflow-hidden rounded-lg bg-gray-800 cursor-pointer"
            onClick={() => setSelectedImage(portfolio)}
          >
            <Image
              src={portfolio.image}
              alt={portfolio.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-110"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div className="text-center text-white p-4">
                <EyeIcon className="h-8 w-8 mx-auto mb-2" />
                <h3 className="font-semibold text-lg mb-1">{portfolio.title}</h3>
                <p className="text-sm text-gray-300">{portfolio.category}</p>
                {portfolio.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2 justify-center">
                    {portfolio.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-purple-600/80 text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            {/* Featured badge */}
            {portfolio.featured && (
              <div className="absolute top-3 left-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
                Featured
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Modal for enlarged view */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-4xl max-h-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 text-xl font-bold"
            >
              ✕
            </button>
            <Image
              src={selectedImage.image}
              alt={selectedImage.title}
              width={800}
              height={600}
              className="max-w-full max-h-full object-contain rounded-lg"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 rounded-b-lg">
              <h3 className="text-white text-xl font-bold mb-2">{selectedImage.title}</h3>
              {selectedImage.description && (
                <p className="text-gray-300 mb-3">{selectedImage.description}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {selectedImage.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-purple-600/80 text-white text-sm rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}