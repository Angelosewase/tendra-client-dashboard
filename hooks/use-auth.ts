"use client";

import { toast } from "react-toastify";
import { useAuthContext } from "../contexts/auth-context";
import {
  AuthService,
  loginDto,
  registerDto,
  forgotPasswordDto,
  resetPasswordDto,
  sendLoginOpt,
  verifyLoginOpt,
} from "../services/auth.service";
import SecureStorage from "@/lib/secure-storage";

const authService = new AuthService();
export const useAuth = () => {
  const authContext = useAuthContext();

  const login = async (credentials: loginDto): Promise<boolean> => {
    try {
      const response = await authService.login(credentials);
      const userData = {
        id: response.user._id,
        email: response.user.email,
        firstName: response.user.firstName,
        lastName: response.user.lastName,
      };

      authContext.setAuth(userData, response.access_token);
      toast.success(`Welcome back, ${response.user.firstName}!`);
      return true;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || "Login failed. Please try again.";
      toast.error(errorMessage);
      return false;
    }
  };

  const register = async (credentials: registerDto): Promise<boolean> => {
    try {
      await authService.register(credentials);
      toast.success(
        "Registration successful! Please log in with your credentials."
      );
      return true;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        "Registration failed. Please try again.";
      toast.error(errorMessage);
      return false;
    }
  };

  const refreshToken = async (): Promise<boolean> => {
    try {
      const response = await authService.refreshToken();
      if (authContext.user) {
        authContext.setAuth(authContext.user, response.access_token);
      }
      return true;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        "Session expired. Please log in again.";
      toast.error(errorMessage);
      authContext.logout();
      return false;
    }
  };

  const getProfile = async (): Promise<void> => {
    try {
      const profile = await authService.getProfile();
      const userData = {
        id: profile._id,
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
      };

      if (authContext.token) {
        authContext.setAuth(userData, authContext.token);
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || "Failed to fetch user profile.";
      toast.error(errorMessage);
      throw error;
    }
  };

  const sendLoginOptRequest = async (
    payload: sendLoginOpt
  ): Promise<boolean> => {
    try {
      const response = await authService.sendLoginOpt(payload);
      toast.success(
        response?.message ||
          "A login code has been sent. Please check your email or phone."
      );
      return true;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        "Failed to send login code. Please try again.";
      toast.error(errorMessage);
      return false;
    }
  };

  const verifyLoginOptCode = async (
    payload: verifyLoginOpt
  ): Promise<boolean> => {
    try {
      const response = await authService.verifyLoginOpt(payload);
      const userData = {
        id: response.user._id,
        email: response.user.email,
        firstName: response.user.firstName,
        lastName: response.user.lastName,
      };

      authContext.setAuth(userData, response.access_token);
      toast.success(`Welcome back, ${response.user.firstName}!`);
      return true;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        "Invalid or expired login code. Please request a new one.";
      toast.error(errorMessage);
      return false;
    }
  };

  const forgotPassword = async (
    credentials: forgotPasswordDto
  ): Promise<boolean> => {
    try {
      const response = await authService.requestPasswordReset(credentials);
      toast.success(
        response?.message || "Password reset instructions sent to your email."
      );
      return true;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        "Failed to send reset instructions. Please try again.";
      toast.error(errorMessage);
      return false;
    }
  };

  const resetPassword = async (
    credentials: resetPasswordDto
  ): Promise<boolean> => {
    try {
      const response = await authService.verifyPasswordReset(credentials);
      toast.success(
        response?.message ||
          "Password reset successfully. Please log in with your new password."
      );
      // Invalidate any stored reset session data on success
      SecureStorage.invalidateResetSession("password reset success");
      return true;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        "Failed to reset password. Please try again.";
      toast.error(errorMessage);

      // If the error suggests the OTP/token/email is invalid or expired, clear the session
      const lower = String(errorMessage).toLowerCase();
      if (
        lower.includes("invalid otp") ||
        lower.includes("invalid token") ||
        lower.includes("expired") ||
        lower.includes("too many attempts") ||
        lower.includes("reset session")
      ) {
        SecureStorage.invalidateResetSession("reset error requires new session");
      }
      return false;
    }
  };

  const clearResetSession = (reason?: string) => {
    SecureStorage.invalidateResetSession(reason || "manual clear");
  };

  // Enhanced logout with toast notification
  const logout = () => {
    authContext.logout();
    toast.info("You have been logged out successfully.");
  };

  return {
    ...authContext,
    login,
    register,
    logout,
    refreshToken,
    getProfile,
    forgotPassword,
    resetPassword,
    sendLoginOpt: sendLoginOptRequest,
    verifyLoginOpt: verifyLoginOptCode,
    clearResetSession,
  };
};
