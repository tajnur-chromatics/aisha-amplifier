import { AuthUser } from "@/types/auth";
import { jwtDecode } from "jwt-decode";

// JWT payload type - can be extended as needed
interface JWTPayload {
  unique_name?: string;
  role?: "User" | "Admin";
  nameid?: string;
  website?: string;
  tenantId?: string;
  exp?: number;
  iat?: number;
  nbf?: number;
  [key: string]: unknown;
}

export const AUTH_TOKEN_KEY = "BENTO_AUTH_TOKEN";

export class ManageAuthToken {
  private static TOKEN_KEY = AUTH_TOKEN_KEY;
  static storeToken(token: string): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.TOKEN_KEY, token);
    }
  }

  static getRawToken(): string | null {
    if (typeof window !== "undefined") {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }
  static getToken(): string | null {
    if (typeof window !== "undefined") {
      const accessToken = this.getRawToken();
      if (!accessToken) return null;
      return `Bearer ${accessToken}`;
    }
    return null;
  }

  static removeToken(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem(this.TOKEN_KEY);
    }
  }

  static isTokenValid(): boolean {
    const token = this.getRawToken();
    if (!token) return false;

    try {
      // Basic validation - check if token has three parts
      const parts = token.split(".");
      if (parts.length !== 3) return false;

      // Check expiration
      const payload = JSON.parse(atob(parts[1]));
      if (!payload.exp) return true;

      // Check if token is expired
      return payload.exp * 1000 > Date.now();
    } catch (e) {
      console.error("Token validation error", e);
      return false;
    }
  }

  static getUser(): AuthUser | null {
    if (typeof window !== "undefined") {
      const token = this.getRawToken();
      if (!token) return null;

      try {
        const payload = jwtDecode<JWTPayload>(token);

        // Validate required AuthUser properties
        if (
          !payload ||
          !payload.nameid ||
          !payload.unique_name ||
          !payload.role ||
          !payload.tenantId
        ) {
          console.error(
            "Invalid token payload: missing required user properties"
          );
          return null;
        }
        const convertedPayload = {
          username: payload.unique_name,
          role: payload.role,
          email: payload.unique_name,
        };
        return convertedPayload as AuthUser;
      } catch (e) {
        console.error("Error decoding token", e);
        return null;
      }
    }
    return null;
  }
}
