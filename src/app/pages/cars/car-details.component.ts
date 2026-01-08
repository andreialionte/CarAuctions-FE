import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CarService } from '../../core/services/car.service';
import { AuctionService } from '../../core/services/auction.service';
import { Bid } from '../../core/models/auction.model';
import { AuthService } from '../../core/services/auth.service';
import { PaymentService } from '../../core/services/payment.service';
import { Payment } from '../../core/models/payment.model';
import { HotToastService } from '@ngxpert/hot-toast';
import { Car } from '../../core/models/car.model';

@Component({
  selector: 'app-car-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './car-details.component.html',
  styleUrl: './car-details.component.scss'
})
export class CarDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly carService = inject(CarService);
  private readonly auctionService = inject(AuctionService);
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly paymentService = inject(PaymentService);
  // expose a helper used by template
  getPaymentRedirectUrl(id: string) {
    return this.paymentService.getRedirectUrl(id);
  }
  private readonly toast = inject(HotToastService);

  car = signal<Car | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);
  // Bidding
  bids = signal<Bid[]>([]);
  highestBid = signal<Bid | null>(null);
  isPlacingBid = signal(false);
  bidForm!: FormGroup;
  // Payment
  payment = signal<Payment | null>(null);
  isCreatingPayment = signal(false);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadCar(id);
    } else {
      this.error.set('Car ID not found');
    }
    this.bidForm = this.fb.group({
      amount: ['', [Validators.required, Validators.min(0.01)]]
    });
  }

  loadCar(id: string): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.carService.getCarById(id).subscribe({
      next: car => {
        this.car.set(car);
        if (car.auction) {
          this.loadBids(car.auction.id);
          this.loadPaymentForAuction(car.auction.id);
        }
        this.isLoading.set(false);
      },
      error: err => {
        this.error.set(err.message || 'Failed to load car details');
        this.isLoading.set(false);
      }
    });
  }

  getSellerFullName(car: Car): string {
    return `${car.seller.firstName} ${car.seller.lastName}`;
  }

  viewAuction(auctionId: string) {
    if (!auctionId) return;
    this.router.navigate(['/auctions', auctionId]);
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  isAuctionActive(): boolean {
    const auction = this.car()?.auction;
    if (!auction) return false;
    const now = new Date();
    const endTime = new Date(auction.endTime);
    return now < endTime && (auction as any).isActive !== false;
  }

  currentUser() {
    return this.authService.currentUser();
  }

  private loadBids(auctionId: string) {
    this.auctionService.getBidsForAuction(auctionId).subscribe({
      next: (bids) => {
        this.bids.set(bids);
        if (bids.length > 0) {
          const sorted = [...bids].sort((a, b) => b.amount - a.amount);
          this.highestBid.set(sorted[0]);
        } else {
          this.highestBid.set(null);
        }
      },
      error: () => {
        // ignore for now
      }
    });
  }

  private loadPaymentForAuction(auctionId: string) {
    this.payment.set(null);
    this.paymentService.getAllPayments().subscribe({
      next: (payments) => {
        const match = payments.find(p => p.auction?.id === auctionId);
        if (match) this.payment.set(match);
      },
      error: () => {
        // ignore for now
      }
    });
  }

  handlePaymentAction() {
    const auction = this.car()?.auction;
    if (!auction) return;

    if (this.payment()) {
      const p = this.payment()!;
      // Prefer server-side redirect (call backend URL directly)
      try {
        const redirectUrl = this.paymentService.getRedirectUrl(p.id);
        console.debug('[Payment] opening redirect url (same tab)', redirectUrl);
        this.toast.info('Navigating to payment page in this tab...');
        // Perform a full navigation in the same tab (more robust than opening a new tab)
        window.location.assign(redirectUrl);
      } catch (e) {
        // Fallback to raw link if redirect fails
        if (p.paymentLink) {
          console.debug('[Payment] redirect failed, opening raw link', p.paymentLink);
          this.openUrlInNewTab(p.paymentLink);
        }
        this.toast.warning('Opening payment link (fallback)');
      }
      return;
    }

    this.isCreatingPayment.set(true);
    this.paymentService.finalizeAuction(auction.id).subscribe({
      next: (p) => {
        this.payment.set(p);
        this.isCreatingPayment.set(false);
        // Open backend redirect (preferred) and log for diagnostics
        try {
          const redirectUrl = this.paymentService.getRedirectUrl(p.id);
          console.debug('[Payment] created — redirect url (same tab)', redirectUrl);
          this.toast.success('Payment created — navigating to checkout (this tab)');
          window.location.assign(redirectUrl);
        } catch (e) {
          if (p.paymentLink) this.openUrlInNewTab(p.paymentLink);
          this.toast.success('Payment created — opening checkout (fallback)');
        }
      },
      error: (err) => {
        console.error('Payment finalize failed', err);
        this.toast.error('Failed to create payment. See console for details');
        this.isCreatingPayment.set(false);
      }
    });
  }

  placeBidForCar() {
    const auction = this.car()?.auction;
    if (!auction) return;
    if (this.bidForm.invalid) return;
    this.isPlacingBid.set(true);
    const dto = { amount: this.bidForm.value.amount };
    this.auctionService.placeBid(auction.id, dto).subscribe({
      next: () => {
        this.bidForm.reset();
        this.loadBids(auction.id);
        this.isPlacingBid.set(false);
      },
      error: () => {
        this.isPlacingBid.set(false);
      }
    });
  }

  /**
   * Open a URL in a new tab using a programmatic anchor click. This better simulates a user
   * navigation and avoids some popup blockers while preserving the exact URL string.
   */
  openUrlInNewTab(url: string) {
    try {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      // Add temporary to DOM and click
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      console.error('openUrlInNewTab failed', e);
      // Last resort
      window.open(url, '_blank');
    }
  }

  copyPaymentLink() {
    const p = this.payment();
    if (!p) {
      this.toast.info('No payment link available yet');
      return;
    }

    // Prefer backend redirect URL for copying
    const redirectUrl = this.paymentService.getRedirectUrl(p.id);
    navigator.clipboard?.writeText(redirectUrl).then(() => {
      this.toast.success('Payment redirect URL copied to clipboard');
    }).catch(() => {
      // Last resort copy raw payment link if available
      if (p.paymentLink) navigator.clipboard?.writeText(p.paymentLink);
      this.toast.success('Payment link copied to clipboard');
    });
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString();
  }

  getCarImages(car: Car): string[] {
    if (car.images && car.images.length > 0) {
      return car.images.map(img => img.url);
    }
    return ['https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&h=600&fit=crop'];
  }

  goBack(): void {
    this.router.navigate(['/cars']);
  }
}
