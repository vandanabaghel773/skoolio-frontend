export interface PendingSchool {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone: string | null;
  createdAt: string;
}

export interface SchoolDecision {
  id: string;
  name: string;
  status: "approved" | "rejected";
}
