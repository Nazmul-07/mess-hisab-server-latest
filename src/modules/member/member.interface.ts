export interface MemberInput {
  name: string;
  phone: string;
  email?: string;
  photo?: string;
  role?: 'MANAGER' | 'MEMBER';
  status?: 'ACTIVE' | 'INACTIVE';
  joiningDate: string | Date;
  leavingDate?: string | Date;
  notes?: string;
}
