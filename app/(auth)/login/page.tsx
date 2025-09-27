"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout, AuthInput, AuthCheckbox } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(true);
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [errors, setErrors] = useState<{ 
    email?: string; 
    password?: string; 
    otp?: string 
  }>({});

  const { login } = useAuth();
  const router = useRouter();

  const validateForm = () => {
    const newErrors: { email?: string; password?: string; otp?: string } = {};

    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (showPasswordForm && !password) {
      newErrors.password = "Password is required";
    }

    if (showOtpForm && !otp) {
      newErrors.otp = "OTP is required";
    } else if (showOtpForm && otp.length !== 6) {
      newErrors.otp = "OTP must be 6 digits";
    } else if (showOtpForm && !/^\d+$/.test(otp)) {
      newErrors.otp = "OTP must contain only numbers";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setShowPasswordForm(true);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // In a real app, you'd verify the OTP and then log the user in
      // For now, we'll simulate OTP verification
      console.log("OTP verification:", { email, otp });
      // Simulate successful OTP login
      router.push("/dashboard");
    } catch (error) {
      console.error("OTP verification error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const success = await login({ email, password });
      if (success) {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // Simulate sending OTP code
      await new Promise((resolve) => setTimeout(resolve, 1000));
      // In a real app, you'd call an API to send the OTP
      console.log("OTP code sent to:", email);
      setShowOtpForm(true);
    } catch (error) {
      console.error("Send OTP error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle={
        showOtpForm 
          ? "Enter the 6-digit code sent to your email."
          : showPasswordForm
          ? "Enter your email and password to sign in."
          : "Enter your email to receive a one-time passcode."
      }
      showBackButton
    >
      <form
        onSubmit={
          showOtpForm 
            ? handleOtpSubmit 
            : showPasswordForm 
            ? handlePasswordSubmit 
            : handleEmailSubmit
        }
        className="space-y-6"
      >
        <AuthInput
          type="email"
          placeholder="amelie@untitledui.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          disabled={isLoading || showOtpForm}
        />

        {showPasswordForm && !showOtpForm && (
          <div className="space-y-4">
            <AuthInput
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              showPasswordToggle
              disabled={isLoading}
            />
            <div className="text-right">
              <Link
                href="/forgot-password"
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Forgot password?
              </Link>
            </div>
          </div>
        )}

        {showOtpForm && (
          <AuthInput
            type="text"
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '').slice(0, 6);
              setOtp(value);
            }}
            error={errors.otp}
            disabled={isLoading}
            maxLength={6}
          />
        )}

        <AuthCheckbox
          id="remember-me"
          label="Remember me for 30 days"
          checked={rememberMe}
          onChange={setRememberMe}
        />

        {showOtpForm ? (
          <div className="space-y-4">
            <Button
              type="submit"
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
              disabled={isLoading}
            >
              {isLoading ? "Verifying..." : "Verify OTP"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              onClick={() => {
                setShowOtpForm(false);
                setOtp("");
              }}
            >
              Back to email
            </Button>
          </div>
        ) : showPasswordForm ? (
          <div className="space-y-4">
            <Button
              type="submit"
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>

            <div className="text-center">
              <span className="text-gray-500 text-sm">or</span>
            </div>

            <Button
              type="button"
              variant="ghost"
              className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              onClick={() => {
                setShowPasswordForm(false);
                setPassword("");
              }}
            >
              Sign in with OTP
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Button
              type="button"
              onClick={handleSendCode}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
              disabled={isLoading}
            >
              {isLoading ? "Sending..." : "Send 6-digit OTP"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              onClick={() => setShowPasswordForm(true)}
            >
              Back to password login
            </Button>
          </div>
        )}

        <div className="text-center text-sm text-gray-600">
          Need an account?{" "}
          <Link
            href="/register"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Sign up here
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
