'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

interface AdminContentSliderProps {
  images: Array<{ id: string; imageUrl: string; displayOrder: number }>;
  autoPlay?: boolean;
  interval?: number;
}

export default function AdminContentSlider({ images, autoPlay = false, interval = 5000 }: AdminContentSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!autoPlay || images.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, interval);

    return () => clearInterval(timer);
  }, [autoPlay, interval, images.length]);

  if (images.length === 0) return null;

  if (images.length === 1) {
    return (
      <div className="relative w-full h-full bg-black flex items-center justify-center">
        <div className="relative w-full h-full flex items-center justify-center">
          <Image
            src={images[0].imageUrl}
            alt="Admin content"
            fill
            className="object-contain"
            priority
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center">
      {/* 이미지 */}
      <div className="relative w-full h-full flex items-center justify-center">
        {images.map((image, index) => (
          <div
            key={image.id}
            className={`absolute inset-0 transition-opacity duration-500 flex items-center justify-center ${
              index === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Image
              src={image.imageUrl}
              alt={`Admin content ${index + 1}`}
              fill
              className="object-contain"
              priority={index === currentIndex}
            />
          </div>
        ))}
      </div>

    </div>
  );
}


