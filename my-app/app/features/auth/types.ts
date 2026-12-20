export type AuthCapabilities = {
  authenticated: boolean;
  canCreatePost: boolean;
  canManageUsers: boolean;
};

export type AccountType = "user" | "author";
export type AccountStatus = "pending" | "approved" | "rejected" | "deleted";
export type AccountAction = "approve" | "reject";

export type ManagedAccount = {
  account_type: AccountType;
  id: number;
  display_name: string;
  username: string;
  status: AccountStatus;
};
