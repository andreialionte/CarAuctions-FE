import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { BidService } from '../../core/services/bid.service';
import { AuthService } from '../../core/services/auth.service';
import { Bid } from '../../core/models/auction.model';

@Component({
  selector: 'app-my-bids',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatIconModule, MatButtonModule],
  templateUrl: './my-bids.component.html',
  styleUrls: ['./my-bids.component.scss']
})
export class MyBidsComponent implements OnInit {
  bids = signal<Bid[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);

  private readonly bidService = inject(BidService);
  private readonly authService = inject(AuthService);

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (!user) {
      this.error.set('User not authenticated');
      return;
    }

    this.isLoading.set(true);
    this.bidService.getBidsByUser(user.userId || user.sub).subscribe({
      next: (b: Bid[]) => { this.bids.set(b); this.isLoading.set(false); },
      error: (err: any) => { this.error.set(err.message || 'Failed to load bids'); this.isLoading.set(false); }
    });
  }
}
