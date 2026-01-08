import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { AuctionService } from '../../core/services/auction.service';
import { AuthService } from '../../core/services/auth.service';
import { Auction } from '../../core/models/auction.model';

@Component({
  selector: 'app-my-auctions',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule],
  templateUrl: './my-auctions.component.html',
  styleUrls: ['./my-auctions.component.scss']
})
export class MyAuctionsComponent implements OnInit {
  auctions = signal<Auction[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);

  private readonly auctionService = inject(AuctionService);
  private readonly authService = inject(AuthService);

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (!user) { this.error.set('User not authenticated'); return; }
    const userId = user.userId || user.sub;

    this.isLoading.set(true);
    this.auctionService.getAuctionsBySeller(userId).subscribe({
      next: (a) => { this.auctions.set(a); this.isLoading.set(false); },
      error: (err) => { this.error.set(err?.message || 'Failed to load auctions'); this.isLoading.set(false); }
    });
  }
}
