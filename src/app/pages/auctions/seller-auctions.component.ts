import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { AuctionService } from '../../core/services/auction.service';
import { Auction } from '../../core/models/auction.model';

@Component({
  selector: 'app-seller-auctions',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule],
  templateUrl: './seller-auctions.component.html',
  styleUrls: ['./seller-auctions.component.scss']
})
export class SellerAuctionsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly auctionService = inject(AuctionService);

  auctions = signal<Auction[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    const sellerId = this.route.snapshot.paramMap.get('id');
    if (!sellerId) { this.error.set('Seller id not found'); return; }
    this.isLoading.set(true);
    this.auctionService.getAuctionsBySeller(sellerId).subscribe({
      next: (a) => { this.auctions.set(a); this.isLoading.set(false); },
      error: (err) => { this.error.set(err?.message || 'Failed to load seller auctions'); this.isLoading.set(false); }
    });
  }
}
