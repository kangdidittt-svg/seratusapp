'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, CreditCardIcon, BanknotesIcon, DevicePhoneMobileIcon } from '@heroicons/react/24/outline';

interface Product {
  _id: string;
  name: string;
  price: number;
  images: string[];
}

interface PurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onSuccess: () => void;
}

const paymentMethods = [
  {
    id: 'bank_transfer',
    name: 'Transfer Bank',
    icon: BanknotesIcon,
    description: 'BCA, Mandiri, BNI, BRI'
  },
  {
    id: 'e_wallet',
    name: 'E-Wallet',
    icon: DevicePhoneMobileIcon,
    description: 'GoPay, OVO, DANA, ShopeePay'
  },
  {
    id: 'credit_card',
    name: 'Kartu Kredit',
    icon: CreditCardIcon,
    description: 'Visa, Mastercard'
  }
];

export default function PurchaseModal({ isOpen, onClose, product, onSuccess }: PurchaseModalProps) {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    paymentMethod: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Nama pembeli wajib diisi';
    }
    
    if (!formData.customerEmail.trim()) {
      newErrors.customerEmail = 'Email wajib diisi';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail)) {
      newErrors.customerEmail = 'Format email tidak valid';
    }
    
    if (!formData.paymentMethod) {
      newErrors.paymentMethod = 'Metode pembayaran wajib dipilih';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !product) return;
    
    setLoading(true);
    
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          productId: product._id,
          productName: product.name,
          productPrice: product.price,
          paymentMethod: formData.paymentMethod
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Order created:', data);
        
        // Reset form
        setFormData({
          customerName: '',
          customerEmail: '',
          paymentMethod: ''
        });
        setErrors({});
        
        onSuccess();
        onClose();
      } else {
        const errorData = await response.json();
        console.error('Error creating order:', errorData);
        alert('Gagal membuat pesanan. Silakan coba lagi.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (!product) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-gray-900 rounded-xl shadow-2xl border border-gray-700 w-full max-w-md max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold text-white">Beli Produk</h2>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            
            {/* Product Info */}
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center gap-4">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-white">{product.name}</h3>
                  <p className="text-2xl font-bold text-blue-400">{formatPrice(product.price)}</p>
                </div>
              </div>
            </div>
            
            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Customer Name */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nama Pembeli *
                </label>
                <input
                  type="text"
                  value={formData.customerName}
                  onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                  className={`w-full px-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    errors.customerName ? 'border-red-500' : 'border-gray-600'
                  }`}
                  placeholder="Masukkan nama lengkap"
                />
                {errors.customerName && (
                  <p className="text-red-400 text-sm mt-1">{errors.customerName}</p>
                )}
              </div>
              
              {/* Customer Email */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.customerEmail}
                  onChange={(e) => setFormData(prev => ({ ...prev, customerEmail: e.target.value }))}
                  className={`w-full px-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    errors.customerEmail ? 'border-red-500' : 'border-gray-600'
                  }`}
                  placeholder="contoh@email.com"
                />
                {errors.customerEmail && (
                  <p className="text-red-400 text-sm mt-1">{errors.customerEmail}</p>
                )}
              </div>
              
              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Metode Pembayaran *
                </label>
                <div className="space-y-3">
                  {paymentMethods.map((method) => {
                    const IconComponent = method.icon;
                    return (
                      <label
                        key={method.id}
                        className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                          formData.paymentMethod === method.id
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-gray-600 hover:border-gray-500'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.id}
                          checked={formData.paymentMethod === method.id}
                          onChange={(e) => setFormData(prev => ({ ...prev, paymentMethod: e.target.value }))}
                          className="sr-only"
                        />
                        <IconComponent className="h-6 w-6 text-gray-400 mr-3" />
                        <div className="flex-1">
                          <div className="font-medium text-white">{method.name}</div>
                          <div className="text-sm text-gray-400">{method.description}</div>
                        </div>
                        {formData.paymentMethod === method.id && (
                          <div className="w-4 h-4 bg-blue-500 rounded-full" />
                        )}
                      </label>
                    );
                  })}
                </div>
                {errors.paymentMethod && (
                  <p className="text-red-400 text-sm mt-1">{errors.paymentMethod}</p>
                )}
              </div>
              
              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
              >
                {loading ? 'Memproses...' : `Beli Sekarang - ${formatPrice(product.price)}`}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}