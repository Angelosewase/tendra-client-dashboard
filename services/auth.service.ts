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
  token: string;
  password: string;
  email: string;
}

export interface resetPasswordResponse {
  message: string;
}

export interface sendLoginOpt {
  email: string;
}

export interface verifyLoginOpt {
  email: string;
  otp: string;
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

  async sendLoginOpt(dto: sendLoginOpt): Promise<any> {
    try {
      const response = await api.post<any>("/auth/login/otp/send", dto);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async verifyLoginOpt(dto: verifyLoginOpt): Promise<loginResponse> {
    try {
      const response = await api.post<loginResponse>("/auth/login/otp/verify", dto);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async requestPasswordReset(dto: forgotPasswordDto): Promise<any> {
    try {
      const response = await api.post<any>("/auth/password/reset/request", dto);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async verifyPasswordReset(dto: resetPasswordDto): Promise<any> {
    try {
      const response = await api.post<any>("/auth/password/reset/confirm", dto);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}
