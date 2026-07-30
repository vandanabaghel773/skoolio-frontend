export interface RegisterSchoolInput {
  schoolName: string;
  schoolSlug: string;
  schoolEmail: string;
  phone?: string;
  adminFirstName: string;
  adminLastName: string;
  adminEmail: string;
  adminPassword: string;
}

export interface RegisteredSchool {
  id: string;
  name: string;
  slug: string;
  email: string;
  status: "pending";
}

export interface RegisteredSchoolAdmin {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "school_admin";
}

export interface RegisterSchoolResponse {
  school: RegisteredSchool;
  schoolAdmin: RegisteredSchoolAdmin;
}