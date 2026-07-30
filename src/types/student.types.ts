export interface Student {
  id: string;
  userId: string;
  studentCode: string;
  firstName: string;
  lastName: string;
  email: string;
  classId: string;
  className: string;
  sectionId: string;
  sectionName: string;
}

export interface CreateStudentInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  studentCode: string;
  classId: string;
  sectionId: string;
}
