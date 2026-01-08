import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { BidService } from '../../core/services/bid.service';
import { Bid } from '../../core/models/auction.model';

@Component({
  selector: 'app-bid-details',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule],
  templateUrl: './bid-details.component.html',
  styleUrls: ['./bid-details.component.scss']
})
export class BidDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly bidService = inject(BidService);

  bid = signal<Bid | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.error.set('Bid ID not found'); return; }
    this.isLoading.set(true);
    this.bidService.getBid(id).subscribe({
      next: (b) => { this.bid.set(b); this.isLoading.set(false); },
      error: (err) => { this.error.set(err.message || 'Failed to load bid'); this.isLoading.set(false); }
    });
  }
}
