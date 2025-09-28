"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface AuthCheckboxProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}

export function AuthCheckbox({ 
  id, 
  label, 
  checked, 
  onChange, 
  className 
}: AuthCheckboxProps) {
  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <div className="relative">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <div
          className={cn(
            "w-5 h-5 rounded border-2 cursor-pointer transition-all duration-200 flex items-center justify-center",
            checked
              ? "bg-blue-600 border-blue-600 dark:bg-blue-500 dark:border-blue-500"
              : "bg-background border-input hover:border-muted-foreground dark:bg-background dark:border-input dark:hover:border-muted-foreground"
          )}
          onClick={() => onChange(!checked)}
        >
          {checked && (
            <svg
              className="w-3 h-3 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </div>
      </div>
      <label
        htmlFor={id}
        className="text-sm text-foreground cursor-pointer select-none"
      >
        {label}
      </label>
    </div>
  );
}
