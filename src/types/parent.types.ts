export interface Parent {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
}

export interface CreateParentInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface ParentStudentLink {
  id: string;
  parentId: string;
  studentProfileId: string;
}
