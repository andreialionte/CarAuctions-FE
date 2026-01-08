import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Payment } from '../models/payment.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);
  private readonly API = 'http://localhost:5000/api/payments';

  constructor() {}

  // create payment manually
  createPayment(payload: Partial<Payment>): Observable<Payment> {
    return this.http.post<Payment>(this.API, payload);
  }

  // finalize auction for the winner (creates a checkout) — backend ensures requester is winner
  finalizeAuction(auctionId: string): Observable<Payment> {
    return this.http.post<Payment>(`${this.API}/finalize/${auctionId}`, {} as any);
  }

  // get all payments (we'll filter client-side by auction/user)
  getAllPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(this.API);
  }

  getPaymentById(id: string): Observable<Payment> {
    return this.http.get<Payment>(`${this.API}/${id}`);
  }

  /** Return the backend redirect URL for a payment id */
  getRedirectUrl(id: string): string {
    return `${this.API}/${id}/redirect`;
  }
}
