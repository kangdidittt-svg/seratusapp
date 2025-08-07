'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  PaintBrushIcon, 
  SparklesIcon, 
  AcademicCapIcon,
  BriefcaseIcon,
  HeartIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

interface Settings {
  aboutContent: {
    title: string;
    description: string;
    experience: string;
    specialties: string[];
    skills: { name: string; level: number }[];
    achievements: string[];
    profileImage: string;
  };
  socialLinks: {
    instagram?: string;
    twitter?: string;
    behance?: string;
    dribbble?: string;
    artstation?: string;
  };
}

export default function AboutPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const defaultContent = {
    title: "Tentang SERATUS STUDIO",
    description: "Seorang ilustrator digital yang berdedikasi untuk menciptakan karya seni yang memukau dan bermakna. Dengan pengalaman bertahun-tahun di industri kreatif, saya mengkhususkan diri dalam berbagai gaya ilustrasi digital.",
    experience: "5+ tahun pengalaman dalam ilustrasi digital",
    specialties: [
      "Character Design",
      "Concept Art",
      "Digital Painting",
      "Illustration",
      "Custom Brush Creation",
      "Texture Design"
    ],
    skills: [
      { name: "Adobe Photoshop", level: 95 },
      { name: "Adobe Illustrator", level: 90 },
      { name: "Procreate", level: 85 },
      { name: "Clip Studio Paint", level: 88 },
      { name: "Character Design", level: 92 },
      { name: "Digital Painting", level: 94 }
    ],
    achievements: [
      "Lebih dari 1000+ karya ilustrasi diselesaikan",
      "Kolaborasi dengan 50+ klien internasional",
      "Featured di berbagai platform seni digital",
      "Pemenang kompetisi ilustrasi digital 2023",
      "Mentor untuk 200+ aspiring artists"
    ],
    profileImage: "/api/placeholder/400/400"
  };

  const content = settings?.aboutContent || defaultContent;
  const socialLinks = settings?.socialLinks || {};

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <Navigation />
        <div className="pt-20 pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="animate-pulse">
              <div className="h-12 bg-gray-800 rounded mb-8 w-1/3" />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <div className="h-6 bg-gray-800 rounded" />
                  <div className="h-6 bg-gray-800 rounded w-4/5" />
                  <div className="h-6 bg-gray-800 rounded w-3/5" />
                </div>
                <div className="w-full h-96 bg-gray-800 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation />
      
      {/* Hero Section */}
      <section className="pt-20 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-pink-900/20" />
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
        </div>
        
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                {content.title}
              </span>
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              {content.description}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Profile Image */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative w-full max-w-md mx-auto">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur-xl opacity-30" />
                <div className="relative bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
                  <div className="relative w-full aspect-square rounded-xl overflow-hidden">
                    <Image
                      src={content.profileImage}
                      alt="Profile"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                  
                  {/* Experience Badge */}
                  <div className="absolute -top-4 -right-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                    {content.experience}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="space-y-8"
            >
              {/* Specialties */}
              <div>
                <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <SparklesIcon className="h-6 w-6 text-blue-400" />
                  Spesialisasi
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {content.specialties.map((specialty, index) => (
                    <motion.div
                      key={specialty}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                      className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-3 border border-gray-700/50 text-center"
                    >
                      <span className="text-gray-300 font-medium">{specialty}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Social Links */}
              {Object.keys(socialLinks).length > 0 && (
                <div>
                  <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                    <HeartIcon className="h-6 w-6 text-pink-400" />
                    Ikuti Saya
                  </h3>
                  <div className="flex gap-4">
                    {socialLinks.instagram && (
                      <a
                        href={socialLinks.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-gradient-to-r from-pink-600 to-purple-600 text-white p-3 rounded-lg hover:scale-105 transition-transform duration-200"
                      >
                        Instagram
                      </a>
                    )}
                    {socialLinks.behance && (
                      <a
                        href={socialLinks.behance}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-3 rounded-lg hover:scale-105 transition-transform duration-200"
                      >
                        Behance
                      </a>
                    )}
                    {socialLinks.artstation && (
                      <a
                        href={socialLinks.artstation}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-gradient-to-r from-gray-700 to-gray-600 text-white p-3 rounded-lg hover:scale-105 transition-transform duration-200"
                      >
                        ArtStation
                      </a>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="py-16 bg-gray-800/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 flex items-center justify-center gap-2">
              <PaintBrushIcon className="h-8 w-8 text-blue-400" />
              Keahlian & Tools
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Menguasai berbagai software dan teknik untuk menghasilkan karya ilustrasi berkualitas tinggi
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {content.skills.map((skill, index) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50"
              >
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg font-semibold text-white">{skill.name}</h3>
                  <span className="text-blue-400 font-bold">{skill.level}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${skill.level}%` }}
                    transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                    viewport={{ once: true }}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements Section */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 flex items-center justify-center gap-2">
              <StarIcon className="h-8 w-8 text-yellow-400" />
              Pencapaian
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Beberapa milestone yang telah dicapai dalam perjalanan sebagai ilustrator digital
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {content.achievements.map((achievement, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50 text-center hover:bg-gray-800/70 transition-colors duration-300"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <StarIcon className="h-6 w-6 text-white" />
                </div>
                <p className="text-gray-300 font-medium">{achievement}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-900/20 via-purple-900/20 to-pink-900/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Mari Berkolaborasi!
            </h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Tertarik untuk bekerja sama atau memiliki proyek yang ingin didiskusikan? 
              Jangan ragu untuk menghubungi saya.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/portfolio"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 px-8 rounded-full hover:scale-105 transition-transform duration-200"
              >
                Lihat Portfolio
              </a>
              <a
                href="/products"
                className="bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 px-8 rounded-full transition-colors duration-200 border border-gray-600"
              >
                Jelajahi Produk
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}