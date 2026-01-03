export enum OrgType {
  SCHOOL = "SCHOOL",
  COLLEGE = "COLLEGE",
}

export interface OrganizationReponse {
  data: Organization;
}

export interface Organization {
  id?: string;
  title?: string;
  bio?: string;
  type?: OrgType;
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
  logoUrl?: string;
}
