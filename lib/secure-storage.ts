"use client";

// Secure storage utility for temporary auth tokens
class SecureStorage {
  private static readonly RESET_TOKEN_KEY = "tendra_reset_token";
  private static readonly RESET_EMAIL_KEY = "tendra_reset_email";
  private static readonly TOKEN_EXPIRY_KEY = "tendra_reset_expiry";
  
  // Store reset token with expiry (15 minutes)
  static setResetToken(email: string, token?: string): void {
    try {
      const expiryTime = Date.now() + (15 * 60 * 1000); // 15 minutes
      const resetToken = token || this.generateSecureToken();
      
      sessionStorage.setItem(this.RESET_TOKEN_KEY, resetToken);
      sessionStorage.setItem(this.RESET_EMAIL_KEY, email);
      sessionStorage.setItem(this.TOKEN_EXPIRY_KEY, expiryTime.toString());
    } catch (error) {
      console.error("Failed to store reset token:", error);
    }
  }

  // Get stored reset email if token is valid
  static getResetEmail(): string | null {
    try {
      const expiryTime = sessionStorage.getItem(this.TOKEN_EXPIRY_KEY);
      const email = sessionStorage.getItem(this.RESET_EMAIL_KEY);
      
      if (!expiryTime || !email) {
        return null;
      }

      // Check if token has expired
      if (Date.now() > parseInt(expiryTime)) {
        this.clearResetData();
        return null;
      }

      return email;
    } catch (error) {
      console.error("Failed to get reset email:", error);
      return null;
    }
  }

  // Get stored reset token if valid
  static getResetToken(): string | null {
    try {
      const expiryTime = sessionStorage.getItem(this.TOKEN_EXPIRY_KEY);
      const token = sessionStorage.getItem(this.RESET_TOKEN_KEY);
      
      if (!expiryTime || !token) {
        return null;
      }

      // Check if token has expired
      if (Date.now() > parseInt(expiryTime)) {
        this.clearResetData();
        return null;
      }

      return token;
    } catch (error) {
      console.error("Failed to get reset token:", error);
      return null;
    }
  }

  // Clear all reset-related data
  static clearResetData(): void {
    try {
      sessionStorage.removeItem(this.RESET_TOKEN_KEY);
      sessionStorage.removeItem(this.RESET_EMAIL_KEY);
      sessionStorage.removeItem(this.TOKEN_EXPIRY_KEY);
    } catch (error) {
      console.error("Failed to clear reset data:", error);
    }
  }

  static invalidateResetSession(reason?: string): void {
    try {
      if (reason) {
        console.debug("Invalidating reset session:", reason);
      }
    } catch {
    }
    this.clearResetData();
  }

  // Generate a secure random token for session tracking
  private static generateSecureToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  // Check if reset session is valid
  static isResetSessionValid(): boolean {
    const email = this.getResetEmail();
    const token = this.getResetToken();
    return !!(email && token);
  }
}

export default SecureStorage;
