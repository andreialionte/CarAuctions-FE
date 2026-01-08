import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { AuctionService } from '../../core/services/auction.service';
import { BidService } from '../../core/services/bid.service';
import { AuthService } from '../../core/services/auth.service';
import { Auction, Bid, BidCreateDto } from '../../core/models/auction.model';
import { HotToastService } from '@ngxpert/hot-toast';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-auction-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule
  ],
  templateUrl: './auction-details.component.html',
  styleUrl: './auction-details.component.scss'
})
export class AuctionDetailsComponent implements OnInit {
  auction = signal<Auction | null>(null);
  bids = signal<Bid[]>([]);
  highestBid = signal<Bid | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);
  isPlacingBid = signal(false);
  bidForm: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private auctionService: AuctionService,
    private bidService: BidService,
    private authService: AuthService,
    private fb: FormBuilder,
    private toast: HotToastService
  ) {
    this.bidForm = this.fb.group({
      amount: ['', [Validators.required, Validators.min(0.01)]]
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadAuction(id);
      this.loadBids(id);
    }
  }

  loadAuction(id: string) {
    this.isLoading.set(true);
    this.error.set(null);

    this.auctionService.getAuction(id).subscribe({
      next: (auction) => {
        this.auction.set(auction);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load auction details');
        this.isLoading.set(false);
        this.toast.error('Failed to load auction details');
      }
    });
  }

  loadBids(auctionId: string) {
    this.auctionService.getBidsForAuction(auctionId).subscribe({
      next: (bids) => {
        this.bids.set(bids);
        if (bids.length > 0) {
          // Sort by amount descending and take the first
          const sortedBids = [...bids].sort((a, b) => b.amount - a.amount);
          this.highestBid.set(sortedBids[0]);
        }
      },
      error: (err) => {
        this.toast.error('Failed to load bids');
      }
    });
  }

  placeBid() {
    if (this.bidForm.invalid || !this.auction()) return;

    this.isPlacingBid.set(true);
    const dto: BidCreateDto = {
      amount: this.bidForm.value.amount
    };

    this.auctionService.placeBid(this.auction()!.id, dto).subscribe({
      next: (bid) => {
        this.toast.success('Bid placed successfully!');
        this.bidForm.reset();
        this.loadBids(this.auction()!.id); // Reload bids to update highest bid
        this.isPlacingBid.set(false);
      },
      error: (err) => {
        this.toast.error('Failed to place bid');
        this.isPlacingBid.set(false);
      }
    });
  }

  goBack() {
    this.router.navigate(['/auctions']);
  }

  goToLogin() {
    this.router.navigate(['/auth/login']);
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  isAuctionActive(): boolean {
    if (!this.auction()) return false;
    const now = new Date();
    const endTime = new Date(this.auction()!.endTime);
    return now < endTime && this.auction()!.isActive;
  }

  getCarImages(car: any): string[] {
    if (car.images && car.images.length > 0) {
      return car.images.map((img: any) => img.url);
    }
    return ['https://via.placeholder.com/400x300?text=No+Image'];
  }

  getSellerFullName(seller: any): string {
    return `${seller.firstName} ${seller.lastName}`;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }
}