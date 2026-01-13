import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Auction, Bid, AuctionCreateDto, BidCreateDto } from '../models/auction.model';

@Injectable({
  providedIn: 'root'
})
export class AuctionService {
  private apiUrl = 'http://localhost:5000/api/auctions';

  constructor(private http: HttpClient) {}

  getActiveAuctions(): Observable<Auction[]> {
    return this.http.get<Auction[]>(this.apiUrl).pipe(
      map(auctions => auctions.map(auction => ({
        ...auction,
        car: auction.car ? { ...auction.car, auction: undefined } : auction.car
      })))
    );
  }

  getAuction(id: string): Observable<Auction> {
    return this.http.get<Auction>(`${this.apiUrl}/${id}`).pipe(
      map(auction => ({
        ...auction,
        car: auction.car ? { ...auction.car, auction: undefined } : auction.car
      }))
    );
  }

  createAuction(dto: AuctionCreateDto): Observable<Auction> {
    return this.http.post<Auction>(this.apiUrl, dto).pipe(
      map(auction => ({
        ...auction,
        car: auction.car ? { ...auction.car, auction: undefined } : auction.car
      }))
    );
  }

  /**
   * Update an existing auction
   */
  updateAuction(id: string, dto: AuctionCreateDto): Observable<Auction> {
    return this.http.put<Auction>(`${this.apiUrl}/${id}`, dto).pipe(
      map(auction => ({
        ...auction,
        car: auction.car ? { ...auction.car, auction: undefined } : auction.car
      }))
    );
  }

  placeBid(auctionId: string, dto: BidCreateDto): Observable<Bid> {
    return this.http.post<Bid>(`${this.apiUrl}/${auctionId}/bids`, dto);
  }

  getBidsForAuction(auctionId: string): Observable<Bid[]> {
    return this.http.get<Bid[]>(`${this.apiUrl}/${auctionId}/bids`);
  }

  /**
   * Get auctions by seller: /api/auctions/seller/{sellerId}
   */
  getAuctionsBySeller(sellerId: string): Observable<Auction[]> {
    return this.http.get<Auction[]>(`${this.apiUrl}/seller/${sellerId}`).pipe(
      map(auctions => auctions.map(auction => ({
        ...auction,
        car: auction.car ? { ...auction.car, auction: undefined } : auction.car
      })))
    );
  }

  /**
   * Delete an auction by id
   */
  deleteAuction(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}