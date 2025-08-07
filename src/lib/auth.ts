import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import User from '@/models/User';
import dbConnect from '@/lib/mongodb';

export interface AuthUser {
  userId: string;
  username: string;
  role: 'admin' | 'user';
}

interface JWTPayload {
  userId: string;
  username: string;
  role: 'admin' | 'user';
}

export async function verifyToken(request: NextRequest): Promise<AuthUser | null> {
  try {
    const token = request.cookies.get('auth-token')?.value;
    
    if (!token) {
      return null;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as JWTPayload;
    
    // Verifikasi user masih ada di database
    await dbConnect();
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return null;
    }

    return {
      userId: decoded.userId,
      username: decoded.username,
      role: decoded.role
    };
  } catch (error) {
    console.error('Token verification error:', error);
    return null;
  }
}

export async function requireAuth(request: NextRequest, requiredRole?: 'admin' | 'user'): Promise<AuthUser> {
  const user = await verifyToken(request);
  
  if (!user) {
    throw new Error('Unauthorized');
  }

  if (requiredRole && user.role !== requiredRole && user.role !== 'admin') {
    throw new Error('Forbidden');
  }

  return user;
}

// Helper function untuk client-side
export function getAuthHeaders() {
  return {
    'Content-Type': 'application/json',
  };
}