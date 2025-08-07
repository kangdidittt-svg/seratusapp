'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import {
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  CurrencyDollarIcon,
  EnvelopeIcon,
  CalendarIcon,
  DocumentTextIcon,
  ShoppingBagIcon,
  ChartBarIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';

interface Order {
  _id: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  productPrice: number;
  paymentMethod: string;
  status: 'pending' | 'confirmed' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

interface Sale {
  _id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  productPrice: number;
  paymentMethod: string;
  saleDate: string;
}

interface Revenue {
  totalRevenue: number;
  totalOrders: number;
  totalSales: number;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [revenue, setRevenue] = useState<Revenue>({ totalRevenue: 0, totalOrders: 0, totalSales: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [activeTab, setActiveTab] = useState<'orders' | 'sales'>('orders');
  const [processingOrderId, setProcessingOrderId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch orders
      const ordersResponse = await fetch('/api/orders');
      if (ordersResponse.ok) {
        const ordersData = await ordersResponse.json();
        setOrders(ordersData.orders || []);
      }
      
      // Fetch sales
      const salesResponse = await fetch('/api/orders?type=sales');
      if (salesResponse.ok) {
        const salesData = await salesResponse.json();
        setSales(salesData.sales || []);
      }
      
      // Fetch revenue
      const revenueResponse = await fetch('/api/orders?type=revenue');
      if (revenueResponse.ok) {
        const revenueData = await revenueResponse.json();
        setRevenue(revenueData.revenue || { totalRevenue: 0, totalOrders: 0, totalSales: 0 });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderAction = async (orderId: string, action: 'confirm' | 'reject') => {
    try {
      setProcessingOrderId(orderId);
      
      const response = await fetch('/api/orders', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ orderId, action })
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Order updated:', data);
        
        // Refresh data
        await fetchData();
        
        alert(`Pesanan berhasil ${action === 'confirm' ? 'dikonfirmasi' : 'ditolak'}!`);
      } else {
        const errorData = await response.json();
        console.error('Error updating order:', errorData);
        alert('Gagal memperbarui pesanan. Silakan coba lagi.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setProcessingOrderId(null);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      (order._id || order.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.customerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.customerEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.productName || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-400 bg-yellow-400/10';
      case 'confirmed':
        return 'text-green-400 bg-green-400/10';
      case 'rejected':
        return 'text-red-400 bg-red-400/10';
      default:
        return 'text-gray-400 bg-gray-400/10';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Menunggu';
      case 'confirmed':
        return 'Dikonfirmasi';
      case 'rejected':
        return 'Ditolak';
      default:
        return status;
    }
  };

  const pendingOrders = orders.filter(order => order.status === 'pending');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-800 rounded mb-8 w-1/3" />
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-800 rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-900/20 via-gray-900 to-purple-900/20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Admin Header with Back Button */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => window.history.back()}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-lg text-gray-300 hover:text-white hover:bg-gray-700/50 transition-all duration-200"
                >
                  <ArrowLeftIcon className="h-5 w-5" />
                  Kembali
                </button>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-400 font-medium">Admin Panel</span>
                </div>
              </div>
            </div>
            
            {/* Title */}
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  Kelola Pesanan
                </span>
              </h1>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                Kelola pesanan, penjualan, dan pemasukan dari produk digital Anda.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="bg-yellow-500/20 p-3 rounded-lg">
                  <ClockIcon className="h-6 w-6 text-yellow-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{pendingOrders.length}</h3>
              <p className="text-gray-400 text-sm">Pesanan Pending</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="bg-blue-500/20 p-3 rounded-lg">
                  <ShoppingBagIcon className="h-6 w-6 text-blue-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{revenue.totalOrders}</h3>
              <p className="text-gray-400 text-sm">Total Pesanan</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="bg-green-500/20 p-3 rounded-lg">
                  <ChartBarIcon className="h-6 w-6 text-green-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{revenue.totalSales}</h3>
              <p className="text-gray-400 text-sm">Produk Terjual</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="bg-purple-500/20 p-3 rounded-lg">
                  <CurrencyDollarIcon className="h-6 w-6 text-purple-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{formatPrice(revenue.totalRevenue)}</h3>
              <p className="text-gray-400 text-sm">Total Pemasukan</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex space-x-1 bg-gray-800/50 p-1 rounded-lg mb-8">
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'orders'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Pesanan ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('sales')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'sales'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Penjualan ({sales.length})
            </button>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Filters - Only show for orders tab */}
          {activeTab === 'orders' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50 mb-6"
            >
              <div className="flex flex-col md:flex-row gap-4">
                {/* Search */}
                <div className="flex-1 relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Cari berdasarkan ID pesanan, nama, email, atau produk..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                {/* Status Filter */}
                <div className="relative">
                  <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="pl-10 pr-8 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                  >
                    <option value="all">Semua Status</option>
                    <option value="pending">Menunggu</option>
                    <option value="confirmed">Dikonfirmasi</option>
                    <option value="rejected">Ditolak</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {filteredOrders.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBagIcon className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-400 mb-2">Belum ada pesanan</h3>
                  <p className="text-gray-500">Pesanan akan muncul di sini setelah ada yang melakukan pembelian.</p>
                </div>
              ) : (
                filteredOrders.map((order, index) => (
                  <motion.div
                    key={order._id || order.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-white text-lg">{order._id || order.id || 'N/A'}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                            {getStatusText(order.status)}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-400">Pembeli:</p>
                            <p className="text-white font-medium">{order.customerName || 'N/A'}</p>
                            <p className="text-gray-300">{order.customerEmail || 'N/A'}</p>
                          </div>
                          
                          <div>
                            <p className="text-gray-400">Produk:</p>
                            <p className="text-white font-medium">{order.productName || 'N/A'}</p>
                            <p className="text-blue-400 font-semibold">{formatPrice(order.productPrice || 0)}</p>
                          </div>
                          
                          <div>
                            <p className="text-gray-400">Metode Pembayaran:</p>
                            <p className="text-white">{(order.paymentMethod || 'N/A').replace('_', ' ').toUpperCase()}</p>
                          </div>
                          
                          <div>
                            <p className="text-gray-400">Tanggal Pesanan:</p>
                            <p className="text-white">{formatDate(order.createdAt)}</p>
                          </div>
                        </div>
                      </div>
                      
                      {order.status === 'pending' && (
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleOrderAction(order._id || order.id, 'confirm')}
                            disabled={processingOrderId === (order._id || order.id)}
                            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center gap-2"
                          >
                            <CheckCircleIcon className="h-4 w-4" />
                            {processingOrderId === (order._id || order.id) ? 'Memproses...' : 'Konfirmasi'}
                          </button>
                          
                          <button
                            onClick={() => handleOrderAction(order._id || order.id, 'reject')}
                            disabled={processingOrderId === (order._id || order.id)}
                            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center gap-2"
                          >
                            <XCircleIcon className="h-4 w-4" />
                            Tolak
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          )}

          {/* Sales Tab */}
          {activeTab === 'sales' && (
            <div className="space-y-6">
              {sales.length === 0 ? (
                <div className="text-center py-12">
                  <ChartBarIcon className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-400 mb-2">Belum ada penjualan</h3>
                  <p className="text-gray-500">Penjualan akan muncul di sini setelah pesanan dikonfirmasi.</p>
                </div>
              ) : (
                sales.map((sale, index) => (
                  <motion.div
                    key={sale._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-gray-400 text-sm">ID Penjualan:</p>
                        <p className="text-white font-medium">{sale._id}</p>
                        <p className="text-gray-400 text-sm mt-2">ID Pesanan:</p>
                        <p className="text-gray-300">{sale.orderId}</p>
                      </div>
                      
                      <div>
                        <p className="text-gray-400 text-sm">Pembeli:</p>
                        <p className="text-white font-medium">{sale.customerName || 'N/A'}</p>
                        <p className="text-gray-300">{sale.customerEmail || 'N/A'}</p>
                      </div>
                      
                      <div>
                        <p className="text-gray-400 text-sm">Produk:</p>
                        <p className="text-white font-medium">{sale.productName || 'N/A'}</p>
                        <p className="text-green-400 font-semibold">{formatPrice(sale.productPrice || 0)}</p>
                        <p className="text-gray-400 text-sm mt-2">Tanggal:</p>
                        <p className="text-gray-300">{formatDate(sale.saleDate)}</p>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          )}

        </div>
      </section>
    </div>
  );
}