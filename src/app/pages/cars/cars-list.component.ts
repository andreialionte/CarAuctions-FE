import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { CarService } from '../../core/services/car.service';
import { Car } from '../../core/models/car.model';

@Component({
  selector: 'app-cars-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    RouterLink
  ],
  templateUrl: './cars-list.component.html',
  styleUrl: './cars-list.component.scss'
})
export class CarsListComponent implements OnInit {
  private readonly carService = inject(CarService);
  cars = signal<Car[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadCars();
  }

  loadCars(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.carService.getAllCars().subscribe({
      next: cars => {
        this.cars.set(cars);
        this.isLoading.set(false);
      },
      error: err => {
        this.error.set(err.message || 'Failed to load cars');
        this.isLoading.set(false);
      }
    });
  }

  getSellerFullName(car: Car): string {
    return `${car.seller.firstName} ${car.seller.lastName}`;
  }

  getCarImage(car: Car): string {
    if (car.images && car.images.length > 0) {
      return car.images[0].url;
    }
    return 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400&h=300&fit=crop';
  }

  trackByCarId(index: number, car: Car): string {
    return car.id;
  }

  viewCarDetails(car: Car): void {
    // Navigate to car details page
    window.location.href = `/cars/${car.id}`;
  }
}
