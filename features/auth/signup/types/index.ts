export interface SignupRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  country: string;
  password: string;
}

export interface SignupResponse {
  message: string;
}

export interface SignupErrorResponse {
  message: string;
  errors?: {
    firstName?: string[];
    lastName?: string[];
    email?: string[];
    phone?: string[];
    dob?: string[];
    gender?: string[];
    country?: string[];
    password?: string[];
    accept_terms?: string[];
  };
}
