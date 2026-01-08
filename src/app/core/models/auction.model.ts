import { Car } from './car.model';
import { User } from './user.model';

export interface Auction {
  id: string;
  car: Car;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export interface Bid {
  id: string;
  auction: Auction;
  bidder: User;
  amount: number;
  bidTime: string;
}

export interface AuctionCreateDto {
  carId: string;
  startTime: string;
  endTime: string;
}

export interface BidCreateDto {
  amount: number;
}