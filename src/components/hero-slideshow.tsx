"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { HERO_SLIDESHOW_INTERVAL_MS } from "@/constants/theme";

type Props = {
  images: readonly string[];
  alt: string;
};

const HeroSlideshow = ({ images, alt }: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, HERO_SLIDESHOW_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [images.length]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {images.map((src, index) => (
        <Image
          key={src}
          fill
          priority={index === 0}
          src={src}
          alt={alt}
          sizes="100vw"
          className={`hero-image-treatment animate-hero-ken-burns h-full w-full object-cover transition-opacity duration-[2000ms] ease-in-out ${
            index === activeIndex ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  );
};

export default HeroSlideshow;
