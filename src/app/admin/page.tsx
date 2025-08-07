'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  PlusIcon,
  PhotoIcon,
  ShoppingBagIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  ClockIcon,
  UserIcon,
  BellIcon,
  ArrowUpIcon,
  EyeIcon,
  CogIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';

interface User {
  _id: string;
  username: string;
  email: string;
  role: string;
}

interface Order {
  _id: string;
  customerEmail: string;
  productName: string;
  status: string;
  createdAt: string;
}

interface DashboardStats {
  totalProducts: number;
  totalPortfolio: number;
  totalOrders: number;
  monthlyRevenue: number;
  pendingOrders: number;
  recentActivities: {
    id: string;
    type: 'order' | 'portfolio' | 'product';
    message: string;
    timestamp: string;
  }[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchDashboardStats();
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      // Fetch real data from APIs
      const [productsRes, portfolioRes, ordersRes, revenueRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/portfolio'),
        fetch('/api/orders'),
        fetch('/api/orders?type=revenue')
      ]);
      
      const [productsData, portfolioData, ordersData, revenueData] = await Promise.all([
        productsRes.json(),
        portfolioRes.json(),
        ordersRes.json(),
        revenueRes.json()
      ]);
      
      // Count pending orders
      const pendingOrders = ordersData.orders?.filter((order: Order) => order.status === 'pending').length || 0;
      
      // Generate recent activities from orders
      const recentActivities = ordersData.orders?.slice(0, 5).map((order: Order) => ({
        id: order._id,
        type: 'order',
        message: `Pesanan baru dari ${order.customerEmail} - ${order.productName}`,
        timestamp: order.createdAt
      })) || [];
      
      const dashboardStats: DashboardStats = {
        totalProducts: productsData.count || 0,
        totalPortfolio: portfolioData.count || 0,
        totalOrders: ordersData.count || 0,
        monthlyRevenue: revenueData.revenue?.totalRevenue || 0,
        pendingOrders,
        recentActivities
      };
      
      setStats(dashboardStats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'order':
        return <ShoppingBagIcon className="h-4 w-4" />;
      case 'portfolio':
        return <PhotoIcon className="h-4 w-4" />;
      case 'product':
        return <CurrencyDollarIcon className="h-4 w-4" />;
      default:
        return <BellIcon className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'order':
        return 'text-green-400 bg-green-400/10';
      case 'portfolio':
        return 'text-blue-400 bg-blue-400/10';
      case 'product':
        return 'text-purple-400 bg-purple-400/10';
      default:
        return 'text-gray-400 bg-gray-400/10';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-800 rounded mb-8 w-1/3" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-800 rounded-lg" />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 h-96 bg-gray-800 rounded-lg" />
              <div className="h-96 bg-gray-800 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Dashboard Admin</h1>
              <p className="text-gray-400">Selamat datang kembali! Kelola studio Anda dengan mudah.</p>
            </div>
            <div className="flex items-center gap-4">
              {user && (
                <div className="flex items-center gap-3 text-gray-300">
                  <UserIcon className="h-5 w-5" />
                  <span className="text-sm">{user.username}</span>
                  <span className="px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
                    {user.role}
                  </span>
                </div>
              )}
              <div className="relative">
                <BellIcon className="h-6 w-6 text-gray-400" />
                {stats && stats.pendingOrders > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {stats.pendingOrders}
                  </span>
                )}
              </div>
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                <UserIcon className="h-5 w-5 text-white" />
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm"
                title="Logout"
              >
                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8"
        >
          <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/admin/portfolio/add"
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white p-6 rounded-lg transition-all duration-200 flex items-center gap-4 group"
            >
              <div className="bg-white/20 p-3 rounded-lg group-hover:bg-white/30 transition-colors duration-200">
                <PhotoIcon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Tambah Portfolio</h3>
                <p className="text-blue-100">Upload karya terbaru Anda</p>
              </div>
              <PlusIcon className="h-5 w-5 ml-auto" />
            </Link>
            
            <Link
              href="/admin/products/add"
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white p-6 rounded-lg transition-all duration-200 flex items-center gap-4 group"
            >
              <div className="bg-white/20 p-3 rounded-lg group-hover:bg-white/30 transition-colors duration-200">
                <ShoppingBagIcon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Tambah Produk</h3>
                <p className="text-purple-100">Buat produk digital baru</p>
              </div>
              <PlusIcon className="h-5 w-5 ml-auto" />
            </Link>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-500/20 p-3 rounded-lg">
                <ShoppingBagIcon className="h-6 w-6 text-blue-400" />
              </div>
              <ArrowUpIcon className="h-4 w-4 text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{stats?.totalProducts}</h3>
            <p className="text-gray-400 text-sm">Total Produk</p>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-purple-500/20 p-3 rounded-lg">
                <PhotoIcon className="h-6 w-6 text-purple-400" />
              </div>
              <ArrowUpIcon className="h-4 w-4 text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{stats?.totalPortfolio}</h3>
            <p className="text-gray-400 text-sm">Portfolio Items</p>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-500/20 p-3 rounded-lg">
                <ChartBarIcon className="h-6 w-6 text-green-400" />
              </div>
              <ArrowUpIcon className="h-4 w-4 text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{stats?.totalOrders}</h3>
            <p className="text-gray-400 text-sm">Total Pesanan</p>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-yellow-500/20 p-3 rounded-lg">
                <CurrencyDollarIcon className="h-6 w-6 text-yellow-400" />
              </div>
              <ArrowUpIcon className="h-4 w-4 text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">
              {stats ? formatCurrency(stats.monthlyRevenue) : '0'}
            </h3>
            <p className="text-gray-400 text-sm">Pendapatan Bulan Ini</p>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activities */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-2 bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Aktivitas Terbaru</h3>
              <Link
                href="/admin/activities"
                className="text-blue-400 hover:text-blue-300 text-sm font-medium"
              >
                Lihat Semua
              </Link>
            </div>
            
            <div className="space-y-4">
              {stats?.recentActivities.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.4 + index * 0.1 }}
                  className="flex items-start gap-4 p-4 bg-gray-700/30 rounded-lg hover:bg-gray-700/50 transition-colors duration-200"
                >
                  <div className={`p-2 rounded-lg ${getActivityColor(activity.type)}`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-300 text-sm">{activity.message}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <ClockIcon className="h-3 w-3 text-gray-500" />
                      <span className="text-gray-500 text-xs">
                        {formatDate(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Quick Stats & Navigation */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="space-y-6"
          >
            {/* Pending Orders */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Pesanan Pending</h3>
                <span className="bg-red-500/20 text-red-400 text-xs font-semibold px-2 py-1 rounded-full">
                  {stats?.pendingOrders} Baru
                </span>
              </div>
              <p className="text-gray-400 text-sm mb-4">
                Ada {stats?.pendingOrders} pesanan yang menunggu konfirmasi pembayaran.
              </p>
              <Link
                href="/admin/orders"
                className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2 px-4 rounded-lg transition-colors duration-200 inline-flex items-center gap-2"
              >
                <EyeIcon className="h-4 w-4" />
                Lihat Pesanan
              </Link>
            </div>

            {/* Quick Navigation */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">Menu Admin</h3>
              <div className="space-y-2">
                <Link
                  href="/admin/portfolio"
                  className="flex items-center gap-3 p-3 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200"
                >
                  <PhotoIcon className="h-5 w-5" />
                  Kelola Portfolio
                </Link>
                <Link
                  href="/admin/products"
                  className="flex items-center gap-3 p-3 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200"
                >
                  <ShoppingBagIcon className="h-5 w-5" />
                  Kelola Produk
                </Link>
                <Link
                  href="/admin/orders"
                  className="flex items-center gap-3 p-3 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200"
                >
                  <ChartBarIcon className="h-5 w-5" />
                  Pesanan
                </Link>
                <Link
                  href="/admin/settings"
                  className="flex items-center gap-3 p-3 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200"
                >
                  <CogIcon className="h-5 w-5" />
                  Pengaturan
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}