"use client";

import React from "react";
import Link from "next/link";
import { AuthFeatures } from "./auth-features";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
}

export function AuthLayout({
  children,
  title,
  subtitle,
  showBackButton = false,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex bg-card p-3">
      {/* Left side - Form */}

      <div className=" flex-1 w-full flex rounded-4xl  ">
        <div className="flex-1 flex items-center justify-center p-8 bg-background rounded-l-4xl">
          <div className="w-full max-w-md space-y-6">
            {/* Header */}
            <div className="space-y-6">
              {/* Logo and Theme Toggle */}
              <div className="flex items-center justify-between">
                <Logo width={140} height={45} priority />
                <ThemeToggle />
              </div>

              {/* Navigation */}
              {showBackButton && (
                <Link
                  href="/"
                  className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
                >
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                  Go back
                </Link>
              )}

              {/* Title and Subtitle */}
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-foreground">{title}</h1>
                {subtitle && (
                  <p className="text-muted-foreground">{subtitle}</p>
                )}
              </div>
            </div>

            {/* Form Content */}
            {children}
          </div>
        </div>

        {/* Right side - Gradient Background */}
        <div className="hidden lg:flex flex-1 relative overflow-hidden bg-background">
          <div className="absolute top-2 left-2 right-3 bottom-2 inset-0 bg-gradient-to-br from-blue-700 via-blue-800 to-blue-900 dark:from-blue-600 dark:via-blue-700 dark:to-blue-900 rounded-3xl">
            {/* Geometric Shapes */}
            <div className="absolute inset-0">
              {/* Large triangle shapes */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/30 transform rotate-45 translate-x-48 -translate-y-48"></div>{" "}
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/30 transform rotate-45 translate-x-30 -translate-y-30"></div>{" "}
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/30 transform rotate-45  -translate-x-30 -translate-y-30"></div>{" "}
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/30 transform rotate-45  -translate-x-60 -translate-y-10"></div>
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/30 transform rotate-45  -translate-x-60 -translate-y-40"></div>
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-700/40 transform -rotate-12 -translate-x-40 translate-y-40"></div>{" "}
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-700/40 transform -rotate-12 -translate-x-100 translate-y-100"></div>
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-700/40 transform -rotate-12 -translate-x-50 translate-y-50"></div>
              <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-blue-500/20 transform rotate-12"></div>
              {/* Smaller accent shapes */}
              <div className="absolute top-1/4 right-1/4 w-32 h-32 bg-white/10 rounded-lg transform rotate-45"></div>
              <div className="absolute bottom-1/4 right-1/3 w-24 h-24 bg-white/5 rounded-full"></div>
            </div>

            {/* Interactive Features Content */}
            <AuthFeatures autoRotate={true} rotationInterval={6000} />
          </div>
        </div>
      </div>
    </div>
  );
}
