import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import mongoose from 'mongoose';

// Helper function to generate order number
function generateOrderNumber(): string {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${timestamp.slice(-6)}${random}`;
}

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const type = searchParams.get('type'); // 'orders', 'sales', 'revenue', 'notifications'
    
    if (type === 'notifications') {
      const pendingOrders = await Order.countDocuments({ orderStatus: 'pending' });
      return NextResponse.json({
        success: true,
        pendingOrders,
        lastChecked: new Date().toISOString()
      });
    }
    
    if (type === 'sales') {
      const sales = await Order.find({ orderStatus: 'completed' })
        .sort({ createdAt: -1 })
        .lean();
      
      const formattedSales = sales.map(order => ({
        _id: order._id,
        orderId: order._id,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        productId: order.items[0]?.productId || '',
        productName: order.items[0]?.productName || '',
        productPrice: order.items[0]?.price || 0,
        paymentMethod: order.paymentMethod,
        saleDate: order.updatedAt
      }));
      
      return NextResponse.json({
        success: true,
        sales: formattedSales,
        count: formattedSales.length
      });
    }
    
    if (type === 'revenue') {
      const totalOrders = await Order.countDocuments();
      const completedOrders = await Order.find({ orderStatus: 'completed' });
      const totalRevenue = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);
      const totalSales = completedOrders.length;
      
      return NextResponse.json({
        success: true,
        revenue: {
          totalRevenue,
          totalOrders,
          totalSales
        }
      });
    }
    
    // Build query filter
    const query: Record<string, unknown> = {};
    if (status) {
      query.orderStatus = status === 'confirmed' ? 'completed' : status;
    }
    
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .lean();
    
    // Format orders for frontend
    const formattedOrders = orders.map(order => ({
      _id: order._id,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      productId: order.items[0]?.productId || '',
      productName: order.items[0]?.productName || '',
      productPrice: order.items[0]?.price || 0,
      paymentMethod: order.paymentMethod,
      status: order.orderStatus === 'completed' ? 'confirmed' : order.orderStatus,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    }));
    
    return NextResponse.json({
      success: true,
      orders: formattedOrders,
      count: formattedOrders.length
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const {
      customerName,
      customerEmail,
      productId,
      productName,
      productPrice,
      paymentMethod
    } = body;
    
    if (!customerName || !customerEmail || !productId || !productName || !productPrice || !paymentMethod) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      );
    }
    
    const orderNumber = generateOrderNumber();
    
    const newOrder = await Order.create({
      orderNumber,
      customerName,
      customerEmail,
      items: [{
        productId: new mongoose.Types.ObjectId(productId),
        productName,
        price: productPrice,
        quantity: 1
      }],
      totalAmount: productPrice,
      paymentMethod,
      paymentStatus: 'pending',
      orderStatus: 'pending'
    });
    
    return NextResponse.json({
      success: true,
      order: {
        _id: newOrder._id,
        customerName: newOrder.customerName,
        customerEmail: newOrder.customerEmail,
        productId,
        productName,
        productPrice,
        paymentMethod: newOrder.paymentMethod,
        status: newOrder.orderStatus,
        createdAt: newOrder.createdAt,
        updatedAt: newOrder.updatedAt
      },
      message: 'Order created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create order' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const { orderId, action } = body; // action: 'confirm' or 'reject'
    
    if (!orderId || !action) {
      return NextResponse.json(
        { success: false, error: 'Order ID and action are required' },
        { status: 400 }
      );
    }
    
    const order = await Order.findById(orderId);
    
    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }
    
    if (action === 'confirm') {
      order.orderStatus = 'completed';
      order.paymentStatus = 'paid';
      await order.save();
      
      const formattedOrder = {
        _id: order._id,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        productId: order.items[0]?.productId || '',
        productName: order.items[0]?.productName || '',
        productPrice: order.items[0]?.price || 0,
        paymentMethod: order.paymentMethod,
        status: 'confirmed',
        createdAt: order.createdAt,
        updatedAt: order.updatedAt
      };
      
      const sale = {
        _id: order._id,
        orderId: order._id,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        productId: order.items[0]?.productId || '',
        productName: order.items[0]?.productName || '',
        productPrice: order.items[0]?.price || 0,
        paymentMethod: order.paymentMethod,
        saleDate: order.updatedAt
      };
      
      return NextResponse.json({
        success: true,
        order: formattedOrder,
        sale,
        message: 'Order confirmed and added to sales'
      });
    } else if (action === 'reject') {
      order.orderStatus = 'cancelled';
      order.paymentStatus = 'failed';
      await order.save();
      
      const formattedOrder = {
        _id: order._id,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        productId: order.items[0]?.productId || '',
        productName: order.items[0]?.productName || '',
        productPrice: order.items[0]?.price || 0,
        paymentMethod: order.paymentMethod,
        status: 'rejected',
        createdAt: order.createdAt,
        updatedAt: order.updatedAt
      };
      
      return NextResponse.json({
        success: true,
        order: formattedOrder,
        message: 'Order rejected'
      });
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid action. Use "confirm" or "reject"' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update order' },
      { status: 500 }
    );
  }
}