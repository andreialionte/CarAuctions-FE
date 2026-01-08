import { Component, inject, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CarService } from '../../core/services/car.service';
import { Car } from '../../core/models/car.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, 
    MatButtonModule, 
    MatCardModule, 
    MatIconModule, 
    MatMenuModule, 
    MatDividerModule,
    MatProgressSpinnerModule,
    RouterLink
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly carService = inject(CarService);

  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly currentUser = this.authService.currentUser;
  
  readonly userDisplayName = computed(() => {
    const user = this.currentUser();
    if (user) {
      return `${user.firstName} ${user.lastName}`;
    }
    return '';
  });

  // Cars state
  cars = signal<Car[]>([]);
  isLoadingCars = signal(false);
  carsError = signal<string | null>(null);

  ngOnInit(): void {
    this.loadCars();
  }

  loadCars(): void {
    this.isLoadingCars.set(true);
    this.carsError.set(null);

    this.carService.getAllCars().subscribe({
      next: (cars) => {
        this.cars.set(cars);
        this.isLoadingCars.set(false);
      },
      error: (error) => {
        this.carsError.set(error.message || 'Failed to load cars');
        this.isLoadingCars.set(false);
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }

  getSellerFullName(car: Car): string {
    return `${car.seller.firstName} ${car.seller.lastName}`;
  }

  getCarImage(car: Car): string {
    if (car.images && car.images.length > 0) {
      return car.images[0].url;
    }
    // Placeholder image
    return 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400&h=300&fit=crop';
  }
}