import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Bid } from '../models/auction.model';

@Injectable({
  providedIn: 'root'
})
export class BidService {
  private apiUrl = 'http://localhost:5000/api/bids';

  constructor(private http: HttpClient) {}

  getBid(id: string): Observable<Bid> {
    return this.http.get<Bid>(`${this.apiUrl}/${id}`);
  }

  getBidsByUser(userId?: string): Observable<Bid[]> {
    if (userId) {
      return this.http.get<Bid[]>(this.apiUrl, { params: { userId } });
    } else {
      return this.http.get<Bid[]>(this.apiUrl);
    }
  }

  deleteBid(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}