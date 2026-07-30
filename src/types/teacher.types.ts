export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateTeacherInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface TeacherAssignment {
  id: string;
  classId: string;
  className: string;
  sectionId: string;
  sectionName: string;
  createdAt: string;
}

export interface CreateTeacherAssignmentInput {
  classId: string;
  sectionId: string;
}
