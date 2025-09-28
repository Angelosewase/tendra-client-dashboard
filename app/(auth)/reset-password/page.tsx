"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout, AuthInput } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import SecureStorage from "@/lib/secure-storage";
import { toast } from "react-toastify";

export default function ResetPasswordPage() {
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [storedEmail, setStoredEmail] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    otp?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const { resetPassword } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Check if we have a valid reset session
    const email = SecureStorage.getResetEmail();
    if (!email) {
      // No valid session, redirect to forgot password
      router.push("/forgot-password");
      return;
    }
    setStoredEmail(email);
  }, [router]);

  const validateForm = () => {
    const newErrors: {
      otp?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!otp) {
      newErrors.otp = "OTP is required";
    } else if (otp.length !== 6) {
      newErrors.otp = "OTP must be 6 digits";
    } else if (!/^\d+$/.test(otp)) {
      newErrors.otp = "OTP must contain only numbers";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !storedEmail) return;
    const email = SecureStorage.getResetEmail();

    if (!email) {
      toast.error("No valid reset session found");
      router.push("/forgot-password");
      return;
    }

    setIsLoading(true);
    try {
      const success = await resetPassword({ token: otp, password, email });
      if (success) {
        // Clear stored reset data after successful reset
        SecureStorage.clearResetData();
        router.push("/login");
      }
    } catch (error) {
      console.error("Reset password error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to mask email for display
  const maskEmail = (email: string) => {
    const [localPart, domain] = email.split("@");
    const maskedLocal =
      localPart.length > 2
        ? localPart[0] +
          "*".repeat(localPart.length - 2) +
          localPart[localPart.length - 1]
        : localPart;
    return `${maskedLocal}@${domain}`;
  };

  if (!storedEmail) {
    return (
      <AuthLayout
        title="Session expired"
        subtitle="Your reset session has expired. Please start over."
        showBackButton
      >
        <div className="space-y-6">
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <p className="text-gray-600 mb-6">
              Please request a new password reset code.
            </p>
          </div>

          <Button
            onClick={() => router.push("/forgot-password")}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
          >
            Request new code
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle={`Enter the 6-digit code sent to ${maskEmail(storedEmail)}`}
      showBackButton
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <AuthInput
          type="text"
          placeholder="Enter 6-digit OTP"
          value={otp}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, "").slice(0, 6);
            setOtp(value);
          }}
          error={errors.otp}
          disabled={isLoading}
          maxLength={6}
        />

        <AuthInput
          type="password"
          placeholder="Enter new password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          showPasswordToggle
          disabled={isLoading}
        />

        <AuthInput
          type="password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
          showPasswordToggle
          disabled={isLoading}
        />

        <Button
          type="submit"
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
          disabled={isLoading}
        >
          {isLoading ? "Updating password..." : "Update password"}
        </Button>

        <div className="text-center text-sm text-gray-600">
          Didn't receive the code?{" "}
          <Link
            href="/forgot-password"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Resend OTP
          </Link>
        </div>

        <div className="text-center text-sm text-gray-600">
          <Link
            href="/login"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Back to log in
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
