export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token?: string;
  accessToken?: string;
  data?: {
    token?: string;
    accessToken?: string;
  };
  message?: string;
  success?: boolean;
  // Add other fields based on your API response
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  success?: boolean;
}