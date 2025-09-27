"use client";

import React, { useState, useEffect } from "react";

interface Feature {
  id: string;
  badge: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const features: Feature[] = [
  {
    id: "integrations",
    badge: "WHAT'S NEW",
    title: "15 new integrations added",
    description: "You asked and we listened! We've added a bunch of new integrations to speed up your workflow.",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    )
  },
  {
    id: "analytics",
    badge: "ANALYTICS",
    title: "Advanced reporting dashboard",
    description: "Get deeper insights with our new analytics dashboard featuring real-time data visualization and custom reports.",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    )
  },
  {
    id: "security",
    badge: "SECURITY",
    title: "Enhanced security features",
    description: "Your data is safer than ever with our new two-factor authentication and advanced encryption protocols.",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    )
  },
  {
    id: "collaboration",
    badge: "TEAMWORK",
    title: "Real-time collaboration",
    description: "Work together seamlessly with live editing, comments, and instant notifications for your entire team.",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  },
  {
    id: "automation",
    badge: "AUTOMATION",
    title: "Smart workflow automation",
    description: "Save hours every week with intelligent automation that learns from your patterns and optimizes your processes.",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    )
  }
];

interface AuthFeaturesProps {
  autoRotate?: boolean;
  rotationInterval?: number;
}

export function AuthFeatures({ autoRotate = true, rotationInterval = 5000 }: AuthFeaturesProps) {
  const [currentFeatureIndex, setCurrentFeatureIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const currentFeature = features[currentFeatureIndex];

  useEffect(() => {
    if (!autoRotate) return;

    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentFeatureIndex((prev) => (prev + 1) % features.length);
        setIsAnimating(false);
      }, 300);
    }, rotationInterval);

    return () => clearInterval(interval);
  }, [autoRotate, rotationInterval]);

  const handleFeatureClick = (index: number) => {
    if (index === currentFeatureIndex) return;
    
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentFeatureIndex(index);
      setIsAnimating(false);
    }, 300);
  };

  const handlePrevious = () => {
    const prevIndex = currentFeatureIndex === 0 ? features.length - 1 : currentFeatureIndex - 1;
    handleFeatureClick(prevIndex);
  };

  const handleNext = () => {
    const nextIndex = (currentFeatureIndex + 1) % features.length;
    handleFeatureClick(nextIndex);
  };

  return (
    <div className="relative z-10 flex flex-col justify-center items-center h-full p-12 text-white">
      <div className="max-w-md text-center space-y-6">
        {/* Feature Icon */}
        <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-full mb-6">
            {currentFeature.icon}
          </div>
        </div>

        {/* Badge */}
        <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
          <div className="inline-flex items-center space-x-2 bg-white/10 rounded-full px-4 py-2 text-sm">
            <span className="bg-white/20 rounded-full px-2 py-1 text-xs font-medium">
              {currentFeature.badge}
            </span>
          </div>
        </div>
        
        {/* Title */}
        <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
          <h2 className="text-4xl font-bold leading-tight">
            {currentFeature.title}
          </h2>
        </div>
        
        {/* Description */}
        <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
          <p className="text-blue-100 text-lg">
            {currentFeature.description}
          </p>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-center space-x-4 pt-8">
          {/* Previous Button */}
          <button
            onClick={handlePrevious}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Previous feature"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Pagination dots */}
          <div className="flex justify-center space-x-2">
            {features.map((_, index) => (
              <button
                key={index}
                onClick={() => handleFeatureClick(index)}
                className={`transition-all duration-200 rounded-full ${
                  index === currentFeatureIndex
                    ? "w-8 h-2 bg-white"
                    : "w-2 h-2 bg-white/40 hover:bg-white/60"
                }`}
                aria-label={`Go to feature ${index + 1}`}
              />
            ))}
          </div>

          {/* Next Button */}
          <button
            onClick={handleNext}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Next feature"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
