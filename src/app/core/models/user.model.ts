export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  isEmailConfirmed: boolean;
  createdAt: Date;
  updatedAt: Date;
  role: Role;
}

export interface Role {
  id: string;
  name: string;
}

export interface Auth {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
  updatedAt: Date;
  user: User;
}
