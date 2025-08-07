'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeftIcon, PhotoIcon, PlusIcon, XMarkIcon, CurrencyDollarIcon, CloudArrowUpIcon, LinkIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

interface FormData {
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  featured: boolean;
  images: string[];
  thumbnailUrl: string;
  downloadUrl: string;
  downloadFiles: { name: string; url: string; platform: string }[];
  fileSize: string;
  fileFormat: string[];
  requirements: string;
}

const categories = [
  'custom-brush',
  'photoshop-action',
  'texture-pack',
  'preset',
  'template',
  'other'
];

const fileFormats = [
  'PSD',
  'AI',
  'EPS',
  'PNG',
  'JPG',
  'SVG',
  'PDF',
  'ABR',
  'ATN',
  'ASL',
  'PAT'
];

export default function AddProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    price: 0,
    originalPrice: undefined,
    category: 'custom-brush',
    featured: false,
    images: ['', '', ''],
    thumbnailUrl: '',
    downloadUrl: '',
    downloadFiles: [],
    fileSize: '',
    fileFormat: [],
    requirements: ''
  });
  const [newDownloadFile, setNewDownloadFile] = useState({ name: '', url: '', platform: 'direct' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              type === 'number' ? parseFloat(value) || 0 : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const addDownloadFile = () => {
    if (newDownloadFile.name.trim() && newDownloadFile.url.trim()) {
      setFormData(prev => ({
        ...prev,
        downloadFiles: [...prev.downloadFiles, { ...newDownloadFile }]
      }));
      setNewDownloadFile({ name: '', url: '', platform: 'direct' });
    }
  };

  const removeDownloadFile = (index: number) => {
    setFormData(prev => ({
      ...prev,
      downloadFiles: prev.downloadFiles.filter((_, i) => i !== index)
    }));
  };

  const updateImage = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.map((img, i) => i === index ? value : img)
    }));
  };

  const toggleFileFormat = (format: string) => {
    setFormData(prev => ({
      ...prev,
      fileFormat: prev.fileFormat.includes(format)
        ? prev.fileFormat.filter(f => f !== format)
        : [...prev.fileFormat, format]
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nama produk wajib diisi';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Deskripsi produk wajib diisi';
    }

    if (formData.price <= 0) {
      newErrors.price = 'Harga harus lebih dari 0';
    }

    if (formData.originalPrice && formData.originalPrice <= formData.price) {
      newErrors.originalPrice = 'Harga asli harus lebih tinggi dari harga jual';
    }

    if (!formData.category) {
      newErrors.category = 'Kategori wajib dipilih';
    }

    // Validate images or thumbnail
    const validImages = formData.images.filter(img => img.trim());
    if (validImages.length === 0 && !formData.thumbnailUrl.trim()) {
      newErrors.images = 'Minimal satu gambar produk atau thumbnail URL wajib diisi';
    }

    // Validate download files or URL
    if (!formData.downloadUrl.trim() && formData.downloadFiles.length === 0) {
      newErrors.downloadUrl = 'URL download atau file download wajib diisi';
    }

    // File size and requirements are now optional
    // if (!formData.fileSize.trim()) {
    //   newErrors.fileSize = 'Ukuran file wajib diisi';
    // }

    // if (!formData.requirements.trim()) {
    //   newErrors.requirements = 'Persyaratan sistem wajib diisi';
    // }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      // Clean up images array (remove empty strings)
      const cleanedImages = formData.images.filter(img => img.trim());
      
      const productData = {
        ...formData,
        images: cleanedImages
      };

      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error Response:', errorData);
        throw new Error(errorData.error || errorData.message || 'Gagal menyimpan produk');
      }

      // Redirect to admin page on success
      router.push('/admin');
    } catch (error) {
      console.error('Error saving product:', error);
      setErrors({ 
        submit: error instanceof Error ? error.message : 'Terjadi kesalahan saat menyimpan produk' 
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-6">
            <Link
              href="/admin"
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-200"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              Kembali ke Dashboard
            </Link>
          </div>
          
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Tambah Produk Baru
          </h1>
          <p className="text-gray-400 mt-2">
            Buat produk digital baru untuk dijual
          </p>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-gray-800 rounded-lg p-6"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Product Name */}
              <div className="md:col-span-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 bg-gray-700 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 ${
                    errors.name ? 'border-red-500' : 'border-gray-600'
                  }`}
                  placeholder="Masukkan nama produk"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-400">{errors.name}</p>
                )}
              </div>

              {/* Price */}
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-300 mb-2">
                  Harga Jual *
                </label>
                <div className="relative">
                  <CurrencyDollarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0"
                    step="1000"
                    className={`w-full pl-10 pr-4 py-3 bg-gray-700 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 ${
                      errors.price ? 'border-red-500' : 'border-gray-600'
                    }`}
                    placeholder="0"
                  />
                </div>
                {formData.price > 0 && (
                  <p className="mt-1 text-sm text-green-400">{formatCurrency(formData.price)}</p>
                )}
                {errors.price && (
                  <p className="mt-1 text-sm text-red-400">{errors.price}</p>
                )}
              </div>

              {/* Original Price */}
              <div>
                <label htmlFor="originalPrice" className="block text-sm font-medium text-gray-300 mb-2">
                  Harga Asli (Opsional)
                </label>
                <div className="relative">
                  <CurrencyDollarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="number"
                    id="originalPrice"
                    name="originalPrice"
                    value={formData.originalPrice || ''}
                    onChange={handleInputChange}
                    min="0"
                    step="1000"
                    className={`w-full pl-10 pr-4 py-3 bg-gray-700 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 ${
                      errors.originalPrice ? 'border-red-500' : 'border-gray-600'
                    }`}
                    placeholder="0"
                  />
                </div>
                {formData.originalPrice && formData.originalPrice > 0 && (
                  <p className="mt-1 text-sm text-gray-400">{formatCurrency(formData.originalPrice)}</p>
                )}
                {errors.originalPrice && (
                  <p className="mt-1 text-sm text-red-400">{errors.originalPrice}</p>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
                Deskripsi *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className={`w-full px-4 py-3 bg-gray-700 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 resize-none ${
                  errors.description ? 'border-red-500' : 'border-gray-600'
                }`}
                placeholder="Deskripsikan produk Anda"
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-400">{errors.description}</p>
              )}
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-300 mb-2">
                Kategori
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1).replace('-', ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Thumbnail */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Thumbnail Produk (Opsional)
              </label>
              
              <div className="border border-gray-600 rounded-lg p-4 bg-gray-800/50">
                <div className="flex items-center gap-3 mb-3">
                  <PhotoIcon className="h-5 w-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-300">Thumbnail</span>
                </div>
                
                {/* File Upload Button */}
                <div className="mb-3">
                  <input
                    type="file"
                    id="thumbnail-upload"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        // Create object URL for preview
                        const imageUrl = URL.createObjectURL(file);
                        setFormData(prev => ({ ...prev, thumbnailUrl: imageUrl }));
                      }
                    }}
                    className="hidden"
                  />
                  <label
                    htmlFor="thumbnail-upload"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg cursor-pointer transition-colors duration-200"
                  >
                    <CloudArrowUpIcon className="h-4 w-4" />
                    Upload Thumbnail
                  </label>
                </div>
                
                {/* URL Input Alternative */}
                <div className="mb-3">
                  <label className="block text-xs text-gray-400 mb-1">Atau masukkan URL thumbnail:</label>
                  <input
                    type="url"
                    value={formData.thumbnailUrl}
                    onChange={(e) => setFormData(prev => ({ ...prev, thumbnailUrl: e.target.value }))}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 text-sm"
                    placeholder="https://example.com/thumbnail.jpg"
                  />
                </div>
                
                {/* Preview */}
                {formData.thumbnailUrl && (
                  <div className="relative">
                    <img
                      src={formData.thumbnailUrl}
                      alt="Thumbnail preview"
                      className="w-32 h-24 object-cover rounded-lg border border-gray-600"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, thumbnailUrl: '' }))}
                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition-colors duration-200"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              
              <p className="text-gray-400 text-xs mt-1">Gambar thumbnail untuk preview produk</p>
            </div>

            {/* Images */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Gambar Produk (Maksimal 3)
              </label>
              
              <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 mb-4">
                <h4 className="text-blue-300 font-medium mb-2">📸 Rekomendasi Gambar:</h4>
                <ul className="text-blue-200 text-sm space-y-1">
                  <li>• Ukuran: 800x600px atau 1200x900px</li>
                  <li>• Resolusi: 72-150 DPI</li>
                  <li>• Format: JPG, PNG, WebP</li>
                  <li>• Ukuran file: Maksimal 2MB per gambar</li>
                  <li>• Rasio aspek: 4:3 atau 16:9 untuk hasil terbaik</li>
                </ul>
              </div>
              
              <div className="space-y-4">
                {formData.images.map((image, index) => (
                  <div key={index} className="border border-gray-600 rounded-lg p-4 bg-gray-800/50">
                    <div className="flex items-center gap-3 mb-3">
                      <PhotoIcon className="h-5 w-5 text-gray-400" />
                      <span className="text-sm font-medium text-gray-300">Gambar {index + 1}</span>
                    </div>
                    
                    {/* File Upload Button */}
                    <div className="mb-3">
                      <input
                        type="file"
                        id={`image-upload-${index}`}
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            // Create object URL for preview
                            const imageUrl = URL.createObjectURL(file);
                            updateImage(index, imageUrl);
                          }
                        }}
                        className="hidden"
                      />
                      <label
                        htmlFor={`image-upload-${index}`}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg cursor-pointer transition-colors duration-200"
                      >
                        <CloudArrowUpIcon className="h-4 w-4" />
                        Upload Gambar
                      </label>
                    </div>
                    
                    {/* URL Input Alternative */}
                    <div className="mb-3">
                      <label className="block text-xs text-gray-400 mb-1">Atau masukkan URL gambar:</label>
                      <input
                        type="url"
                        value={image}
                        onChange={(e) => updateImage(index, e.target.value)}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 text-sm"
                        placeholder={`https://example.com/image${index + 1}.jpg`}
                      />
                    </div>
                    
                    {/* Image Preview */}
                    {image && (
                      <div className="mt-3">
                        <label className="block text-xs text-gray-400 mb-2">Preview:</label>
                        <div className="relative w-32 h-24 bg-gray-700 rounded-lg overflow-hidden">
                          <img
                            src={image}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                          <div className="hidden absolute inset-0 flex items-center justify-center text-gray-400 text-xs">
                            Gagal memuat gambar
                          </div>
                          <button
                            type="button"
                            onClick={() => updateImage(index, '')}
                            className="absolute top-1 right-1 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors duration-200"
                          >
                            <XMarkIcon className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {errors.images && (
                <p className="mt-1 text-sm text-red-400">{errors.images}</p>
              )}
            </div>

            {/* File Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Download URL */}
              <div>
                <label htmlFor="downloadUrl" className="block text-sm font-medium text-gray-300 mb-2">
                  URL Download Utama (Opsional)
                </label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="url"
                    id="downloadUrl"
                    name="downloadUrl"
                    value={formData.downloadUrl}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200"
                    placeholder="https://drive.google.com/..."
                  />
                </div>
                <p className="text-gray-400 text-xs mt-1">URL utama untuk download produk</p>
              </div>

              {/* Download Files */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  File Download Tambahan
                </label>
                
                <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4 mb-4">
                  <h4 className="text-green-300 font-medium mb-2">📁 Platform yang Didukung:</h4>
                  <ul className="text-green-200 text-sm space-y-1">
                    <li>• Google Drive</li>
                    <li>• Dropbox</li>
                    <li>• OneDrive</li>
                    <li>• MediaFire</li>
                    <li>• Direct Link</li>
                  </ul>
                </div>
                
                {/* Add new download file */}
                <div className="space-y-3 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={newDownloadFile.name}
                      onChange={(e) => setNewDownloadFile(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Nama file"
                      className="px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                    />
                    <input
                      type="url"
                      value={newDownloadFile.url}
                      onChange={(e) => setNewDownloadFile(prev => ({ ...prev, url: e.target.value }))}
                      placeholder="URL file"
                      className="px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                    />
                    <select
                      value={newDownloadFile.platform}
                      onChange={(e) => setNewDownloadFile(prev => ({ ...prev, platform: e.target.value }))}
                      className="px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="direct">Direct Link</option>
                      <option value="google-drive">Google Drive</option>
                      <option value="dropbox">Dropbox</option>
                      <option value="onedrive">OneDrive</option>
                      <option value="mediafire">MediaFire</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={addDownloadFile}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors duration-200"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Tambah File
                  </button>
                </div>
                
                {/* List of download files */}
                {formData.downloadFiles.length > 0 && (
                  <div className="space-y-2">
                    {formData.downloadFiles.map((file, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-gray-800 rounded-lg">
                        <CloudArrowUpIcon className="h-5 w-5 text-gray-400" />
                        <div className="flex-1">
                          <p className="text-white font-medium">{file.name}</p>
                          <p className="text-gray-400 text-sm">{file.platform} - {file.url}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDownloadFile(index)}
                          className="px-2 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200"
                        >
                          <XMarkIcon className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {errors.downloadUrl && (
                  <p className="text-red-400 text-sm mt-2">{errors.downloadUrl}</p>
                )}
              </div>

              {/* File Size */}
              <div>
                <label htmlFor="fileSize" className="block text-sm font-medium text-gray-300 mb-2">
                  Ukuran File *
                </label>
                <input
                  type="text"
                  id="fileSize"
                  name="fileSize"
                  value={formData.fileSize}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 bg-gray-700 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 ${
                    errors.fileSize ? 'border-red-500' : 'border-gray-600'
                  }`}
                  placeholder="e.g., 25 MB"
                />
                {errors.fileSize && (
                  <p className="mt-1 text-sm text-red-400">{errors.fileSize}</p>
                )}
              </div>
            </div>

            {/* File Format */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Format File (Opsional)
              </label>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                {fileFormats.map((format) => (
                  <label key={format} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.fileFormat.includes(format)}
                      onChange={() => toggleFileFormat(format)}
                      className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500 focus:ring-2"
                    />
                    <span className="text-sm text-gray-300">{format}</span>
                  </label>
                ))}
              </div>
              <p className="text-gray-400 text-xs mt-1">Pilih format file yang tersedia dalam produk</p>
            </div>

            {/* Requirements */}
            <div>
              <label htmlFor="requirements" className="block text-sm font-medium text-gray-300 mb-2">
                Persyaratan Sistem
              </label>
              <textarea
                id="requirements"
                name="requirements"
                value={formData.requirements}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 resize-none"
                placeholder="e.g., Adobe Photoshop CS6 atau lebih baru"
              />
            </div>



            {/* Featured */}
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="featured"
                name="featured"
                checked={formData.featured}
                onChange={handleInputChange}
                className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500 focus:ring-2"
              />
              <label htmlFor="featured" className="text-sm font-medium text-gray-300">
                Tampilkan sebagai produk unggulan
              </label>
            </div>

            {/* Submit Error */}
            {errors.submit && (
              <div className="p-4 bg-red-900/20 border border-red-500 rounded-lg">
                <p className="text-red-400 text-sm">{errors.submit}</p>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex gap-4 pt-6">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
              >
                {loading ? 'Menyimpan...' : 'Simpan Produk'}
              </button>
              
              <Link
                href="/admin"
                className="px-6 py-3 border-2 border-gray-600 text-gray-300 hover:border-gray-500 hover:text-white rounded-lg transition-all duration-300 text-center"
              >
                Batal
              </Link>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}