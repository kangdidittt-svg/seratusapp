import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const limit = Math.max(0, parseInt(searchParams.get('limit') || '0'));
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const search = searchParams.get('search');
    
    // Build query filter
    const filter: Record<string, unknown> = { isActive: true };
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (featured === 'true') {
      filter.featured = true;
    }
    
    // Add search functionality
    if (search && search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
        { tags: { $in: [new RegExp(search.trim(), 'i')] } }
      ];
    }
    
    // Build sort object with validation
    const validSortFields = ['price', 'totalSold', 'name', 'createdAt'];
    const validSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const validSortOrder = ['asc', 'desc'].includes(sortOrder) ? sortOrder : 'desc';
    
    const sortObj: { [key: string]: 1 | -1 } = {};
    switch (validSortBy) {
      case 'price':
        sortObj.price = validSortOrder === 'asc' ? 1 : -1;
        break;
      case 'totalSold':
        sortObj.totalSold = validSortOrder === 'asc' ? 1 : -1;
        break;
      case 'name':
        sortObj.name = validSortOrder === 'asc' ? 1 : -1;
        break;
      default:
        sortObj.createdAt = validSortOrder === 'asc' ? 1 : -1;
    }
    
    // Execute query with error handling
    let query = Product.find(filter).sort(sortObj);
    
    if (limit > 0 && limit <= 100) { // Limit maximum to prevent abuse
      query = query.limit(limit);
    }
    
    const products = await query.lean().exec(); // Use lean() for better performance
    
    return NextResponse.json({
      success: true,
      products,
      count: products.length,
      filters: {
        category,
        featured: featured === 'true',
        search,
        sortBy: validSortBy,
        sortOrder: validSortOrder
      }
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
    console.log('Received request body:', JSON.stringify(body, null, 2));
    
    const {
      name,
      description,
      price,
      originalPrice,
      category,
      images,
      thumbnailUrl,
      downloadUrl,
      downloadFiles,
      fileSize,
      fileFormat,
      requirements,
      featured
    } = body;
    
    // Map frontend fields to backend fields
    const downloadLink = downloadUrl || (downloadFiles && downloadFiles.length > 0 ? downloadFiles[0].url : '');
    const tags = []; // Tags are no longer used in frontend
    const isOnSale = false;
    const salePercentage = 0;
    
    // Validate required fields
    const requiredFields = { name, description, price, category };
    const missingFields = Object.entries(requiredFields)
      .filter(([, value]) => !value)
      .map(([key]) => key);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { success: false, error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }
    
    // Validate images or thumbnail
    const validImages = Array.isArray(images) ? images.filter(img => img && img.trim()) : [];
    if (validImages.length === 0 && (!thumbnailUrl || !thumbnailUrl.trim())) {
      return NextResponse.json(
        { success: false, error: 'At least one image or thumbnail is required' },
        { status: 400 }
      );
    }
    
    // Validate download link
    if (!downloadLink || !downloadLink.trim()) {
      return NextResponse.json(
        { success: false, error: 'Download URL is required' },
        { status: 400 }
      );
    }
    
    // Validate data types and constraints
    if (typeof price !== 'number' || price <= 0) {
      return NextResponse.json(
        { success: false, error: 'Price must be a positive number' },
        { status: 400 }
      );
    }
    
    if (originalPrice && (typeof originalPrice !== 'number' || originalPrice < price)) {
      return NextResponse.json(
        { success: false, error: 'Original price must be a number and greater than or equal to price' },
        { status: 400 }
      );
    }
    
    // This validation is now handled above
    
    // Validate category - map frontend categories to backend categories
    const categoryMap = {
      'custom-brush': 'brush',
      'photoshop-action': 'action',
      'texture-pack': 'texture',
      'preset': 'preset',
      'template': 'template',
      'other': 'other'
    };
    
    const mappedCategory = categoryMap[category as keyof typeof categoryMap] || category;
    const validCategories = ['brush', 'action', 'texture', 'preset', 'template', 'other'];
    if (!validCategories.includes(mappedCategory)) {
      return NextResponse.json(
        { success: false, error: `Invalid category. Must be one of: ${Object.keys(categoryMap).join(', ')}` },
        { status: 400 }
      );
    }
    
    // Validate sale percentage
    if (isOnSale && salePercentage && (typeof salePercentage !== 'number' || salePercentage < 0 || salePercentage > 100)) {
      return NextResponse.json(
        { success: false, error: 'Sale percentage must be a number between 0 and 100' },
        { status: 400 }
      );
    }
    
    // Create product with validated data
    const finalImages = validImages.length > 0 ? validImages : (thumbnailUrl ? [thumbnailUrl] : []);
    
    const productData = {
      name: name.trim(),
      description: description.trim(),
      price,
      originalPrice: originalPrice || price,
      category: mappedCategory,
      images: finalImages,
      downloadLink: downloadLink.trim(),
      fileSize: fileSize ? fileSize.trim() : 'Unknown',
      fileFormat: Array.isArray(fileFormat) ? fileFormat.join(', ') : (fileFormat || 'Various'),
      tags: [], // Tags are no longer used
      featured: Boolean(featured),
      isOnSale: Boolean(isOnSale),
      salePercentage: isOnSale ? (salePercentage || 0) : 0,
      totalSold: 0,
      isActive: true
    };
    
    const newProduct = await Product.create(productData);
    
    return NextResponse.json({
      success: true,
      product: newProduct
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace',
      productData: JSON.stringify(productData, null, 2)
    });
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Gagal menyimpan produk',
        message: error instanceof Error ? error.message : 'Gagal menyimpan produk'
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const { _id, ...updateData } = body;
    
    if (!_id) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }
    
    // Validate category if provided
    if (updateData.category) {
      const validCategories = ['brush', 'action', 'texture', 'preset', 'template', 'other'];
      if (!validCategories.includes(updateData.category)) {
        return NextResponse.json(
          { success: false, error: `Invalid category. Must be one of: ${validCategories.join(', ')}` },
          { status: 400 }
        );
      }
    }
    
    // Validate price if provided
    if (updateData.price && (typeof updateData.price !== 'number' || updateData.price <= 0)) {
      return NextResponse.json(
        { success: false, error: 'Price must be a positive number' },
        { status: 400 }
      );
    }
    
    // Clean up data
    if (updateData.name) updateData.name = updateData.name.trim();
    if (updateData.description) updateData.description = updateData.description.trim();
    if (updateData.tags && Array.isArray(updateData.tags)) {
      updateData.tags = updateData.tags.filter((tag: string) => tag && tag.trim()).map((tag: string) => tag.trim());
    }
    if (updateData.images && Array.isArray(updateData.images)) {
      updateData.images = updateData.images.filter((img: string) => img && img.trim());
    }
    
    const updatedProduct = await Product.findByIdAndUpdate(
      _id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    
    if (!updatedProduct) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      product: updatedProduct
    });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('id');
    
    if (!productId) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }
    
    // Soft delete by setting isActive to false
    const deletedProduct = await Product.findByIdAndUpdate(
      productId,
      { isActive: false, updatedAt: new Date() },
      { new: true }
    );
    
    if (!deletedProduct) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}