import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuctionService } from '../../core/services/auction.service';
import { AuthService } from '../../core/services/auth.service';
import { Auction } from '../../core/models/auction.model';
import { HotToastService } from '@ngxpert/hot-toast';

@Component({
  selector: 'app-auctions-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="min-h-screen w-full bg-gray-50 py-8 px-4">
      <div class="max-w-7xl mx-auto">
        <h1 class="text-4xl font-bold text-gray-900 mb-8 text-center">Active Auctions</h1>

        <!-- Loading State -->
        <div *ngIf="isLoading()" class="flex justify-center items-center py-20">
          <mat-spinner diameter="50"></mat-spinner>
        </div>

        <!-- Error State -->
        <div *ngIf="error()" class="text-center py-20">
          <mat-icon class="text-6xl text-red-400 mb-4">error_outline</mat-icon>
          <p class="text-xl text-gray-600 mb-4">{{ error() }}</p>
          <button (click)="loadAuctions()" class="px-6 py-3 bg-amber-500 text-white rounded-full font-semibold hover:bg-amber-600 transition-colors">
            Try Again
          </button>
        </div>

        <!-- Auctions Grid -->
        <div *ngIf="!isLoading() && !error() && auctions().length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <mat-card *ngFor="let auction of auctions(); trackBy: trackByAuctionId" class="hover:shadow-xl transition-shadow cursor-pointer" (click)="viewAuctionDetails(auction.id)">
            <mat-card-header>
              <mat-card-title>{{ auction.car.make }} {{ auction.car.model }}</mat-card-title>
              <mat-card-subtitle>{{ auction.car.year }}</mat-card-subtitle>
            </mat-card-header>

            <img mat-card-image [src]="getCarImages(auction.car)[0]" [alt]="auction.car.make + ' ' + auction.car.model" class="h-48 object-cover">

            <mat-card-content>
              <p class="text-gray-600 mb-2">{{ auction.car.description || 'No description available' }}</p>
              <div class="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <mat-icon class="text-base">person</mat-icon>
                <span>{{ getSellerFullName(auction.car.seller) }}</span>
              </div>
              <div class="flex items-center gap-2 text-sm text-gray-500">
                <mat-icon class="text-base">schedule</mat-icon>
                <span>Ends: {{ formatDate(auction.endTime) }}</span>
              </div>
            </mat-card-content>

            <mat-card-actions>
              <button mat-button color="primary" (click)="viewAuctionDetails(auction.id); $event.stopPropagation()">
                View Details
              </button>
            </mat-card-actions>
          </mat-card>
        </div>

        <!-- Empty State -->
        <div *ngIf="!isLoading() && !error() && auctions().length === 0" class="text-center py-20">
          <mat-icon class="text-6xl text-gray-400 mb-4">gavel</mat-icon>
          <p class="text-xl text-gray-600 mb-4">No active auctions at the moment</p>
          <p class="text-gray-500">Check back later for new auctions</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    mat-card {
      height: 100%;
    }
  `]
})
export class AuctionsListComponent implements OnInit {
  auctions = signal<Auction[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor(
    private auctionService: AuctionService,
    private router: Router,
    private authService: AuthService,
    private toast: HotToastService
  ) {}

  ngOnInit() {
    this.loadAuctions();
  }

  loadAuctions() {
    this.isLoading.set(true);
    this.error.set(null);

    this.auctionService.getActiveAuctions().subscribe({
      next: (auctions) => {
        this.auctions.set(auctions);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load auctions');
        this.isLoading.set(false);
        this.toast.error('Failed to load auctions');
      }
    });
  }

  viewAuctionDetails(auctionId: string) {
    this.router.navigate(['/auctions', auctionId]);
  }

  getCarImages(car: any): string[] {
    if (car.images && car.images.length > 0) {
      return car.images.map((img: any) => img.url);
    }
    return ['https://via.placeholder.com/400x300?text=No+Image'];
  }

  getSellerFullName(seller: any): string {
    if (!seller) return 'Unknown Seller';
    return `${seller.firstName} ${seller.lastName}`;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }

  trackByAuctionId(index: number, auction: Auction): string {
    return auction.id;
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  createAuction() {
    this.router.navigate(['/auctions/create']);
  }

  registerCar() {
    this.router.navigate(['/cars/register']);
  }
}