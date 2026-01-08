export interface LoginDto {
  identifier: string; // can be email or username
  password: string;
}

export interface RegisterDto {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
}

// Matches backend response
export interface TokenDto {
  token: string;
}

export interface AuthResponse {
  token: string;
  user?: {
    id: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
  };
}
