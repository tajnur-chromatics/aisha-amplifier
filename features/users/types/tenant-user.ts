export interface TenantUser {
  userId: number;
  name: string;
  userName: string;
  phoneNumber: string;
  email: string;
  emailConfirmed: boolean;
  accountApproved: boolean;
  manageOrganization: boolean;
}

export interface UpdateTenantUserRequest {
  userId: number;
  name: string;
  userName: string;
  phoneNumber: string;
  email: string;
  emailConfirmed: boolean;
  accountApproved: boolean;
  manageOrganization: boolean;
}
