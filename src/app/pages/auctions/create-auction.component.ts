import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { CarService } from '../../core/services/car.service';
import { AuctionService } from '../../core/services/auction.service';
import { AuthService } from '../../core/services/auth.service';
import { Car } from '../../core/models/car.model';
import { AuctionCreateDto } from '../../core/models/auction.model';
import { HotToastService } from '@ngxpert/hot-toast';

@Component({
  selector: 'app-create-auction',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './create-auction.component.html',
  styleUrl: './create-auction.component.scss'
})
export class CreateAuctionComponent implements OnInit {
  cars = signal<Car[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);
  isCreating = signal(false);
  lastPayload = signal<any>(null);
  lastResponse = signal<any>(null);
  lastError = signal<any>(null);
  auctionForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private carService: CarService,
    private auctionService: AuctionService,
    private authService: AuthService,
    private router: Router,
    private toast: HotToastService
  ) {
    this.auctionForm = this.fb.group({
      carId: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required]
    }, { validators: this.dateRangeValidator });
  }

  ngOnInit() {
    this.loadUserCars();
  }

  // expose current user (decoded token) to template
  currentUser() {
    return this.authService.currentUser();
  }

  loadUserCars() {
    const user = this.authService.currentUser();
    if (!user) {
      this.error.set('User not authenticated');
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    // Directly get all cars and filter by current user (more reliable)
    this.carService.getAllCars().subscribe({
      next: (allCars) => {
        const userCars = allCars.filter(car => car.seller?.id === user.userId || car.seller?.id === user.sub);
        console.debug('[CreateAuction] loaded cars for user', user.userId || user.sub, userCars);
        this.cars.set(userCars);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.warn('[CreateAuction] failed to fetch all cars', err);
        this.error.set('Failed to load your cars');
        this.isLoading.set(false);
        this.toast.error('Failed to load your cars');
      }
    });
  }

  setStartTime(option: string) {
    const now = new Date();
    let date: Date;

    switch (option) {
      case 'now':
        date = now;
        break;
      case '1hour':
        date = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
        break;
      case 'tomorrow':
        date = new Date(now);
        date.setDate(date.getDate() + 1);
        date.setHours(10, 0, 0, 0); // Tomorrow at 10:00
        break;
      default:
        return;
    }

    // Format for datetime-local input (YYYY-MM-DDTHH:mm) using LOCAL values
    const formatted = this.formatForDateTimeLocal(date);
    this.auctionForm.patchValue({ startTime: formatted });
  }

  setEndTime(option: string) {
    const startTime = this.auctionForm.get('startTime')?.value;
    const baseDate = startTime ? new Date(startTime) : new Date();
    let date: Date;

    switch (option) {
      case '1day':
        date = new Date(baseDate.getTime() + 24 * 60 * 60 * 1000); // 1 day from start/base
        break;
      case '3days':
        date = new Date(baseDate.getTime() + 3 * 24 * 60 * 60 * 1000); // 3 days
        break;
      case '1week':
        date = new Date(baseDate.getTime() + 7 * 24 * 60 * 60 * 1000); // 1 week
        break;
      case '2weeks':
        date = new Date(baseDate.getTime() + 14 * 24 * 60 * 60 * 1000); // 2 weeks
        break;
      default:
        return;
    }

    // Format for datetime-local input (YYYY-MM-DDTHH:mm)
    const formatted = this.formatForDateTimeLocal(date);
    this.auctionForm.patchValue({ endTime: formatted });
  }

  dateRangeValidator(group: FormGroup): { [key: string]: any } | null {
    const start = group.get('startTime')?.value;
    const end = group.get('endTime')?.value;

    if (start && end) {
      const startDate = new Date(start);
      const endDate = new Date(end);

      if (startDate >= endDate) {
        return { invalidDateRange: true };
      }

      // Check maximum duration (2 weeks = 14 days)
      const maxDuration = 14 * 24 * 60 * 60 * 1000; // 14 days in milliseconds
      if (endDate.getTime() - startDate.getTime() > maxDuration) {
        return { durationTooLong: true };
      }
    }
    return null;
  }

  createAuction() {
    console.log('[CreateAuction] createAuction called');
    console.log('[CreateAuction] form valid:', this.auctionForm.valid);
    console.log('[CreateAuction] form value:', this.auctionForm.value);
    console.log('[CreateAuction] form errors:', this.auctionForm.errors);

    if (this.auctionForm.invalid) {
      console.log('[CreateAuction] form is invalid, not proceeding');
      return;
    }

    this.isCreating.set(true);
    const formValue = this.auctionForm.value;

    // Prevent creating an auction for a car that already has one (one-to-one relation)
    const selectedCar = this.cars().find(c => c.id === formValue.carId);
    if (selectedCar?.auction) {
      this.error.set('Selected car already has an auction. Choose a different car or end the existing auction.');
      this.isCreating.set(false);
      return;
    }

    const dto: AuctionCreateDto = {
      carId: formValue.carId,
      // Format times as LocalDateTime-like string (no trailing Z) to match backend LocalDateTime parsing
      startTime: this.formatDateTime(formValue.startTime),
      endTime: this.formatDateTime(formValue.endTime)
    };

    console.debug('[CreateAuction] creating auction DTO', dto);
    this.lastPayload.set(dto);

    this.auctionService.createAuction(dto).subscribe({
      next: (auction) => {
        console.log('[CreateAuction] auction created successfully:', auction);
        this.lastResponse.set(auction);
        this.toast.success('Auction created successfully!');
        this.router.navigate(['/auctions', auction.id]);
      },
      error: (err) => {
        console.error('[CreateAuction] createAuction failed', err);
        console.error('[CreateAuction] error status:', err.status);
        console.error('[CreateAuction] error message:', err.message);
        // Try to extract meaningful message from backend and show raw JSON if available
        const raw = err?.error ?? err;
        const message = raw?.message || err?.message || 'Failed to create auction';
        this.error.set(typeof raw === 'object' ? JSON.stringify(raw) : String(raw));
        this.lastError.set(raw);
        this.toast.error(message);
        this.isCreating.set(false);
      }
    });
  }

  /**
   * Send a quick sample auction using the first available car to reproduce backend behavior.
   */
  sendSampleAuction() {
    const cars = this.cars();
    if (!cars || cars.length === 0) {
      this.toast.error('No cars available to create sample auction');
      return;
    }
    // pick first car that does not already have an auction
    const car = cars.find(c => !c.auction) ?? cars[0];
    if (car.auction) {
      this.toast.error('All your cars already have auctions. Cannot create a sample auction.');
      return;
    }
    const now = new Date();
    const start = new Date(now.getTime() + 5 * 60 * 1000); // 5 minutes from now
    const end = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now

    const dto: AuctionCreateDto = {
      carId: car.id,
      startTime: this.formatDateTime(start),
      endTime: this.formatDateTime(end)
    };

    console.debug('[CreateAuction] sending sample DTO', dto);
    this.lastPayload.set(dto);
    this.auctionService.createAuction(dto).subscribe({
      next: (res) => {
        this.lastResponse.set(res);
        this.toast.success('Sample auction created — redirected');
        this.router.navigate(['/auctions', res.id]);
      },
      error: (err) => {
        this.lastError.set(err?.error ?? err);
        console.error('[CreateAuction] sample create failed', err);
        this.error.set(JSON.stringify(err?.error ?? err));
        this.toast.error('Sample create failed — see console and error box');
      }
    });
  }

  private pad(n: number) { return n.toString().padStart(2, '0'); }

  /**
   * Format a Date for use in a datetime-local input (local time, no timezone): 'YYYY-MM-DDTHH:mm'
   */
  formatForDateTimeLocal(date: Date): string {
    const d = date instanceof Date ? date : new Date(date);
    return `${d.getFullYear()}-${this.pad(d.getMonth() + 1)}-${this.pad(d.getDate())}T${this.pad(d.getHours())}:${this.pad(d.getMinutes())}`;
  }

  /**
   * Prepare a datetime string to send to backend as LocalDateTime-like string (no timezone): 'YYYY-MM-DDTHH:mm:ss'
   * If given a string from datetime-local ("YYYY-MM-DDTHH:mm") it will append seconds and return unchanged local time.
   * If given a Date object, it will format using local fields (NO conversion to UTC).
   */
  formatDateTime(date: string | Date): string {
    if (typeof date === 'string') {
      // common case: 'YYYY-MM-DDTHH:mm' (datetime-local)
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date)) {
        return `${date}:00`;
      }
      // if it already has seconds
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(date)) {
        return date;
      }
      // fallback: parse and format using local fields
      const d = new Date(date);
      return `${d.getFullYear()}-${this.pad(d.getMonth() + 1)}-${this.pad(d.getDate())}T${this.pad(d.getHours())}:${this.pad(d.getMinutes())}:00`;
    }

    // Date object: format using local fields (no toISOString conversion)
    const d = date instanceof Date ? date : new Date(date);
    return `${d.getFullYear()}-${this.pad(d.getMonth() + 1)}-${this.pad(d.getDate())}T${this.pad(d.getHours())}:${this.pad(d.getMinutes())}:00`;
  }

  goBack() {
    this.router.navigate(['/auctions']);
  }

  goToRegisterCar() {
    this.router.navigate(['/cars/register']);
  }

  trackByCarId(index: number, car: Car): string {
    return car.id;
  }
}