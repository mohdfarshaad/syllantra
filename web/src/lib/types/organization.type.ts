export interface Organization {
  id: string;
  title: string;
  bio?: string;
  type?: string;
  affiliation?: string;
  registrationCode?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  principalName?: string;
  adminName?: string;
  adminEmail?: string;
  adminPhone?: string;
  academicYear?: string;
  timezone?: string;
  preferredLang?: string;
  logoUrl?: string;
  verificationDoc?: string;
  createdAt: Date;
  updatedAt: Date;
}
