import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '0');
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    
    // Build query filter
    const filter: any = { isActive: true };
    
    if (category) {
      filter.category = category;
    }
    
    if (featured === 'true') {
      filter.featured = true;
    }
    
    // Build sort object
    const sortObj: any = {};
    switch (sortBy) {
      case 'price':
        sortObj.price = sortOrder === 'asc' ? 1 : -1;
        break;
      case 'totalSold':
        sortObj.totalSold = -1; // Always descending for popularity
        break;
      case 'name':
        sortObj.name = sortOrder === 'asc' ? 1 : -1;
        break;
      default:
        sortObj.createdAt = -1; // Default: newest first
    }
    
    // Execute query
    let query = Product.find(filter).sort(sortObj);
    
    if (limit > 0) {
      query = query.limit(limit);
    }
    
    const products = await query.exec();
    
    return NextResponse.json({
      success: true,
      products,
      count: products.length
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const {
      name,
      description,
      price,
      originalPrice,
      category,
      images,
      downloadLink,
      fileSize,
      fileFormat,
      tags,
      featured,
      isOnSale,
      salePercentage
    } = body;
    
    if (!name || !description || !price || !category || !images || !downloadLink || !fileSize || !fileFormat) {
      return NextResponse.json(
        { success: false, error: 'All required fields must be provided' },
        { status: 400 }
      );
    }
    
    if (!Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { success: false, error: 'At least one image is required' },
        { status: 400 }
      );
    }
    
    const newProduct = await Product.create({
      name,
      description,
      price,
      originalPrice: originalPrice || price,
      category,
      images,
      downloadLink,
      fileSize,
      fileFormat,
      tags: tags || [],
      featured: featured || false,
      isOnSale: isOnSale || false,
      salePercentage: salePercentage || 0,
      totalSold: 0,
      isActive: true
    });
    
    return NextResponse.json({
      success: true,
      product: newProduct
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 }
    );
  }
}