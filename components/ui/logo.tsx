"use client";

import React from "react";
import Image from "next/image";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

export function Logo({ 
  className, 
  width = 120, 
  height = 40, 
  priority = false 
}: LogoProps) {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Return a placeholder during SSR to avoid hydration mismatch
    return (
      <div 
        className={cn("animate-pulse bg-gray-200 rounded", className)}
        style={{ width, height }}
      />
    );
  }

  // Determine which logo to use based on theme
  const isDark = resolvedTheme === "dark";
  const logoSrc = isDark 
    ? "/assets/tendra-high-resolution-logo-transparent.png"  // Color logo for dark mode
    : "/assets/tendra-high-resolution-logo-grayscale-transparent.png"; // Grayscale for light mode

  return (
    <Image
      src={logoSrc}
      alt="Tendra"
      width={width}
      height={height}
      priority={priority}
      className={cn("object-contain", className)}
    />
  );
}
