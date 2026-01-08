import { Auction } from './auction.model';
import { User } from './user.model';

export interface Payment {
  id: string;
  auction?: Auction | null;
  user?: User | null;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | string;
  paymentLink?: string;
  checkoutId?: string;
  paymentTime?: string;
}
