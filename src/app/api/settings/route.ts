import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Settings from '@/models/Settings';

export async function GET() {
  try {
    await dbConnect();
    let settings = await Settings.findOne();
    
    // If no settings exist, create default settings
    if (!settings) {
      settings = await Settings.create({
        siteName: 'SERATUS STUDIO',
        siteDescription: 'Creative Digital Illustration Studio',
        portfolioGridColumns: 3,
        profileImage: '/api/placeholder/400/400',
        aboutContent: {
          title: 'Tentang SERATUS STUDIO',
          description: 'Seorang ilustrator digital yang berdedikasi untuk menciptakan karya seni yang memukau dan bermakna. Dengan pengalaman bertahun-tahun di industri kreatif, saya mengkhususkan diri dalam berbagai gaya ilustrasi digital.',
          experience: '5+ tahun pengalaman dalam ilustrasi digital',
          specialties: [
            'Character Design',
            'Concept Art', 
            'Digital Painting',
            'Illustration',
            'Custom Brush Creation',
            'Texture Design'
          ],
          skills: [
            { name: 'Adobe Photoshop', level: 95 },
            { name: 'Adobe Illustrator', level: 90 },
            { name: 'Procreate', level: 85 },
            { name: 'Clip Studio Paint', level: 88 },
            { name: 'Character Design', level: 92 },
            { name: 'Digital Painting', level: 94 }
          ],
          achievements: [
            'Lebih dari 1000+ karya ilustrasi diselesaikan',
            'Kolaborasi dengan 50+ klien internasional',
            'Featured di berbagai platform seni digital',
            'Pemenang kompetisi ilustrasi digital 2023',
            'Mentor untuk 200+ aspiring artists'
          ],
          profileImage: '/api/placeholder/400/400'
        },
        socialLinks: {
          instagram: 'https://instagram.com/seratusstudio',
          behance: 'https://behance.net/seratusstudio',
          artstation: 'https://artstation.com/seratusstudio'
        },
        contactInfo: {
          email: 'hello@seratusstudio.com',
          phone: '+62 812-3456-7890',
          location: 'Jakarta, Indonesia'
        },
        seoSettings: {
          metaTitle: 'SERATUS STUDIO - Creative Digital Illustration',
          metaDescription: 'Professional digital illustration services, custom brushes, and digital art products.',
          keywords: ['digital illustration', 'character design', 'concept art', 'custom brush', 'digital painting']
        }
      });
    }
    
    return NextResponse.json({
      success: true,
      settings
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();
    
    let settings = await Settings.findOne();
    if (settings) {
      Object.assign(settings, body);
      await settings.save();
    } else {
      settings = await Settings.create(body);
    }
    
    return NextResponse.json({
      success: true,
      settings,
      message: 'Settings updated successfully'
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}