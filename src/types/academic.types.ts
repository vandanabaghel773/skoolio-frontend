export interface SchoolClass {
  id: string;
  name: string;
  createdAt: string;
}

export interface Section {
  id: string;
  classId: string;
  name: string;
  createdAt: string;
}

export interface CreateSchoolClassInput {
  name: string;
}

export interface CreateSectionInput {
  name: string;
}
