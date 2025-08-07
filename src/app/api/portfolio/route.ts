import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Portfolio from '@/models/Portfolio';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '0');
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');
    
    // Build query filter
    const filter: Record<string, unknown> = {};
    
    if (category) {
      filter.category = category;
    }
    
    if (featured === 'true') {
      filter.featured = true;
    }
    
    // Execute query with sorting
    let query = Portfolio.find(filter).sort({ order: 1, createdAt: -1 });
    
    if (limit > 0) {
      query = query.limit(limit);
    }
    
    const portfolios = await query.exec();
    
    return NextResponse.json({
      success: true,
      portfolios,
      count: portfolios.length
    });
  } catch (error) {
    console.error('Error fetching portfolios:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch portfolios' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const { title, description, image, category, tags, featured, order } = body;
    
    if (!title || !image || !category) {
      return NextResponse.json(
        { success: false, error: 'Title, image, and category are required' },
        { status: 400 }
      );
    }
    
    // Get the highest order number if order is not provided
    let portfolioOrder = order;
    if (!portfolioOrder) {
      const lastPortfolio = await Portfolio.findOne().sort({ order: -1 });
      portfolioOrder = lastPortfolio ? lastPortfolio.order + 1 : 1;
    }
    
    const newPortfolio = await Portfolio.create({
      title,
      description: description || '',
      image,
      category,
      tags: tags || [],
      featured: featured || false,
      order: portfolioOrder
    });
    
    return NextResponse.json({
      success: true,
      portfolio: newPortfolio
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating portfolio:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create portfolio' },
      { status: 500 }
    );
  }
}