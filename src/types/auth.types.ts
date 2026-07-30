export type UserRole =
  | "admin"
  | "school_admin"
  | "teacher"
  | "student"
  | "parent";

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  schoolId: string | null;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}
export interface LoginCredentials {
  email: string;
  password: string;
}