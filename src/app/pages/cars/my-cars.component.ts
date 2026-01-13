import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { CarService } from '../../core/services/car.service';
import { AuctionService } from '../../core/services/auction.service';
import { AuthService } from '../../core/services/auth.service';
import { HotToastService } from '@ngxpert/hot-toast';
import { Car } from '../../core/models/car.model';
import { UpdateCarDialogComponent } from './update-car-dialog.component';
@Component({
  selector: 'app-my-cars',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './my-cars.component.html',
  styleUrl: './my-cars.component.scss'
})
export class MyCarsComponent implements OnInit {
  cars = signal<Car[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor(private carService: CarService, private auctionService: AuctionService, private authService: AuthService, private toast: HotToastService, private dialog: MatDialog) {}

  ngOnInit() {
    this.loadMyCars();
  }

  loadMyCars() {
    const user = this.authService.currentUser();
    if (!user) {
      this.error.set('User not authenticated');
      return;
    }
    this.isLoading.set(true);
    this.carService.getCarsBySeller(user.userId || user.sub).subscribe({
      next: (cars) => {
        this.cars.set(cars);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.toast.error('Failed to load your cars');
        this.error.set('Failed to load your cars');
        this.isLoading.set(false);
      }
    });
  }

  trackById(index: number, car: Car) { return car.id; }

  editCar(car: Car) {
    const ref = this.dialog.open(UpdateCarDialogComponent, { data: { car } });
    ref.afterClosed().subscribe((changed) => {
      if (changed) this.loadMyCars();
    });
  }

  deleteCar(car: Car) {
    const confirmed = confirm('Delete car? This will remove the car and cannot be undone.\nIf the car has an auction, you can delete it as well first.');
    if (!confirmed) return;
    this.isLoading.set(true);

    // If car has auction, ask whether to delete auction first
    const deleteAuctionFirst = car.auction ? confirm('This car has an auction. Delete the auction first? (recommended)') : false;

    const finalize = () => {
      this.carService.deleteCar(car.id).subscribe({
        next: () => {
          this.toast.success('Car deleted');
          this.loadMyCars();
        },
        error: (err) => {
          this.toast.error('Failed to delete car');
          this.isLoading.set(false);
        }
      });
    };

    if (deleteAuctionFirst && car.auction && car.auction.id) {
      this.auctionService.deleteAuction(car.auction.id).subscribe({
        next: () => finalize(),
        error: () => {
          // if auction delete failed, still allow user to delete car
          finalize();
        }
      });
    } else {
      finalize();
    }
  }
}
