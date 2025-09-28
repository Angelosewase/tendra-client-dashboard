import api from "../lib/api";

export interface registerResponse {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface profileResponse {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  isActive: boolean;
  lastLogin: string;
}

export interface loginResponse {
  access_token: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    _id: string;
  };
}

export interface loginDto {
  email: string;
  password: string;
}

export interface registerDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface refreshTokenResponse {
  access_token: string;
}

export interface forgotPasswordDto {
  email: string;
}

export interface forgotPasswordResponse {
  message: string;
}

export interface resetPasswordDto {
  otp: string;
  password: string;
  email: string;
}

export interface resetPasswordResponse {
  message: string;
}

export class AuthService {
  async login(dto: loginDto): Promise<loginResponse> {
    try {
      const response = await api.post<loginResponse>("/auth/login", dto);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
  async register(dto: registerDto): Promise<registerResponse> {
    try {
      const response = await api.post<registerResponse>("/auth/register", dto);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
  async getProfile(): Promise<profileResponse> {
    try {
      const response = await api.get<profileResponse>("/auth/profile");
      return response.data;
    } catch (error) {
      throw error;
    }
  }
  async refreshToken(): Promise<refreshTokenResponse> {
    try {
      const response = await api.post<refreshTokenResponse>(
        "/auth/refresh-token"
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async forgotPassword(
    dto: forgotPasswordDto
  ): Promise<forgotPasswordResponse> {
    try {
      const response = await api.post<forgotPasswordResponse>(
        "/auth/forgot-password",
        dto
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async resetPassword(dto: resetPasswordDto): Promise<resetPasswordResponse> {
    try {
      const response = await api.post<resetPasswordResponse>(
        "/auth/reset-password",
        dto
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}
