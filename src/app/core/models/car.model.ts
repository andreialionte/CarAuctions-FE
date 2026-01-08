import { Auction } from './auction.model';

export interface Car {
  id: string;
  seller: CarSeller;
  make: string;
  model: string;
  year: number;
  color?: string;
  mileage?: number;
  fuelType?: string;
  transmission?: string;
  // optional one-to-one auction relation (backend now exposes Auction on Car)
  auction?: Auction | null;
  vin?: string;
  description?: string;
  images?: Image[];
  createdAt?: string;
}

export interface CarSeller {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  emailConfirmed: boolean;
  createdAt?: string;
  updatedAt?: string;
  role?: any;
}

export interface Image {
  id?: string;
  carId?: string;
  url: string;
  fileName?: string;
}

export interface CreateCarDto {
  make: string;
  model: string;
  year: number;
  color?: string;
  mileage?: number;
  fuelType?: string;
  transmission?: string;
  vin?: string;
  description?: string;
}
