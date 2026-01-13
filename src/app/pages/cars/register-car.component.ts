import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router, RouterLink } from '@angular/router';
import { HotToastService } from '@ngxpert/hot-toast';
import { CarService } from '../../core/services/car.service';
import { CreateCarDto } from '../../core/models/car.model';
import { AuctionService } from '../../core/services/auction.service';
import { AuctionCreateDto } from '../../core/models/auction.model';

interface ImagePreview {
  file: File;
  url: string;
}

@Component({
  selector: 'app-register-car',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatSelectModule,
    MatProgressBarModule,
    RouterLink
  ],
  templateUrl: './register-car.component.html',
  styleUrl: './register-car.component.scss'
})
export class RegisterCarComponent {
  private readonly carService = inject(CarService);
  private readonly auctionService = inject(AuctionService);
  private readonly router = inject(Router);
  private readonly toast = inject(HotToastService);

  carForm: FormGroup;
  auctionForm: FormGroup;
  isLoading = signal(false);
  imagePreviews = signal<ImagePreview[]>([]);

  // Generate year options (current year down to 1900)
  currentYear = new Date().getFullYear();
  years = Array.from({ length: this.currentYear - 1899 }, (_, i) => this.currentYear - i);

  // Comprehensive car makes list
  carMakes = [
    'Acura', 'Alfa Romeo', 'Aston Martin', 'Audi', 'Bentley', 'BMW', 'Bugatti', 'Buick', 'Cadillac', 'Chevrolet',
    'Chrysler', 'Citroën', 'Dodge', 'Ferrari', 'Fiat', 'Ford', 'Genesis', 'GMC', 'Honda', 'Hyundai',
    'Infiniti', 'Jaguar', 'Jeep', 'Kia', 'Lamborghini', 'Land Rover', 'Lexus', 'Lincoln', 'Lotus', 'Maserati',
    'Mazda', 'McLaren', 'Mercedes-Benz', 'Mini', 'Mitsubishi', 'Nissan', 'Pagani', 'Peugeot', 'Porsche', 'Ram',
    'Renault', 'Rolls-Royce', 'Saab', 'Scion', 'Seat', 'Skoda', 'Smart', 'Subaru', 'Suzuki', 'Tesla',
    'Toyota', 'Volkswagen', 'Volvo', 'Other'
  ];

  fuelTypes = ['Gasoline', 'Diesel', 'Electric', 'Hybrid', 'Plug-in Hybrid', 'Natural Gas', 'Other'];

  transmissionTypes = ['Manual', 'Automatic', 'CVT', 'Semi-Automatic', 'Dual-Clutch', 'Other'];

  constructor(private fb: FormBuilder) {
    this.carForm = this.fb.group({
      make: ['', [Validators.required]],
      model: ['', [Validators.required, Validators.maxLength(50)]],
      year: ['', [Validators.required]],
      color: ['', [Validators.maxLength(30)]],
      mileage: ['', [Validators.min(0), Validators.max(9999999)]],
      fuelType: [''],
      transmission: [''],
      vin: ['', [Validators.maxLength(17), Validators.pattern(/^[A-HJ-NPR-Z0-9]{17}$/)]],
      description: ['', [Validators.maxLength(2000)]]
    });
    this.auctionForm = this.fb.group({
      startTime: ['', [Validators.required]],
      endTime: ['', [Validators.required]],
    }, { validators: this.dateRangeValidator.bind(this) });
  }

  setStartTime(option: string) {
    const now = new Date();
    let date: Date;
    switch (option) {
      case 'now':
        date = now;
        break;
      case '1hour':
        date = new Date(now.getTime() + 60 * 60 * 1000);
        break;
      case 'tomorrow':
        date = new Date(now);
        date.setDate(date.getDate() + 1);
        date.setHours(10, 0, 0, 0);
        break;
      default:
        return;
    }
    const formatted = this.formatForDateTimeLocal(date);
    this.auctionForm.patchValue({ startTime: formatted });
  }

  setEndTime(option: string) {
    const now = new Date();
    let date: Date;

    switch (option) {
      case 'now':
        date = now;
        break;
      case '1hour':
        date = new Date(now.getTime() + 60 * 60 * 1000);
        break;
      case 'tomorrow':
        date = new Date(now);
        date.setDate(date.getDate() + 1);
        date.setHours(10, 0, 0, 0);
        break;
      case '1day':
        const startTime = this.auctionForm.get('startTime')?.value;
        const base = startTime ? new Date(startTime) : now;
        date = new Date(base.getTime() + 24 * 60 * 60 * 1000);
        break;
      case '3days':
        const start3 = this.auctionForm.get('startTime')?.value;
        const base3 = start3 ? new Date(start3) : now;
        date = new Date(base3.getTime() + 3 * 24 * 60 * 60 * 1000);
        break;
      case '1week':
        const start7 = this.auctionForm.get('startTime')?.value;
        const base7 = start7 ? new Date(start7) : now;
        date = new Date(base7.getTime() + 7 * 24 * 60 * 60 * 1000);
        break;
      case '2weeks':
        const start14 = this.auctionForm.get('startTime')?.value;
        const base14 = start14 ? new Date(start14) : now;
        date = new Date(base14.getTime() + 14 * 24 * 60 * 60 * 1000);
        break;
      default:
        return;
    }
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
      const maxDuration = 14 * 24 * 60 * 60 * 1000;
      if (endDate.getTime() - startDate.getTime() > maxDuration) {
        return { durationTooLong: true };
      }
    }
    return null;
  }

  formatForDateTimeLocal(date: Date): string {
    const d = date instanceof Date ? date : new Date(date);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  // File-local helpers and form actions

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.handleFiles(Array.from(input.files));
    }
  }

  handleFiles(files: File[]): void {
    const validImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    files.forEach(file => {
      if (!validImageTypes.includes(file.type)) {
        this.toast.error(`${file.name} is not a valid image type`);
        return;
      }

      if (file.size > maxSize) {
        this.toast.error(`${file.name} is too large (max 10MB)`);
        return;
      }

      // Check for duplicates
      const existingPreviews = this.imagePreviews();
      if (existingPreviews.some(p => p.file.name === file.name && p.file.size === file.size)) {
        this.toast.warning(`${file.name} is already added`);
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreviews.update(previews => [
          ...previews,
          { file, url: e.target?.result as string }
        ]);
      };
      reader.readAsDataURL(file);
    });
  }

  removeImage(index: number): void {
    this.imagePreviews.update(previews => previews.filter((_, i) => i !== index));
  }

  isFormSubmittable(): boolean {
    return this.carForm.valid && this.auctionForm.valid && !this.isLoading() && this.imagePreviews().length > 0;
  }

  getCarFormErrors(): string[] {
    const errors: string[] = [];
    Object.keys(this.carForm.controls).forEach(key => {
      const control = this.carForm.get(key);
      if (control && control.invalid) {
        const controlErrors = control.errors || {};
        Object.keys(controlErrors).forEach(errKey => {
          switch (errKey) {
            case 'required':
              errors.push(`${key} is required`);
              break;
            case 'maxlength':
              errors.push(`${key} exceeds maximum length`);
              break;
            case 'min':
            case 'max':
              errors.push(`${key} value out of range`);
              break;
            case 'pattern':
              errors.push(`${key} has invalid format`);
              break;
            default:
              errors.push(`${key}: ${errKey}`);
          }
        });
      }
    });
    return errors;
  }

  getAuctionFormErrors(): string[] {
    const errors: string[] = [];
    const start = this.auctionForm.get('startTime');
    const end = this.auctionForm.get('endTime');
    if (start && start.invalid) {
      const es = start.errors || {};
      if (es['required']) { errors.push('startTime is required'); }
    }
    if (end && end.invalid) {
      const es = end.errors || {};
      if (es['required']) { errors.push('endTime is required'); }
    }
    const groupErrors = this.auctionForm.errors || {};
    if (groupErrors['invalidDateRange']) errors.push('End time must be after start time');
    if (groupErrors['durationTooLong']) errors.push('Auction duration cannot exceed 14 days');
    return errors;
  }

  onSubmit(): void {
    // mark controls touched so errors appear
    this.carForm.markAllAsTouched();
    this.auctionForm.markAllAsTouched();

    if (!this.isFormSubmittable()) {
      // show a helpful toast and return
      const carErrors = this.getCarFormErrors();
      const auctionErrors = this.getAuctionFormErrors();
      const messages = [...carErrors, ...auctionErrors];
      const msg = messages.length > 0 ? messages.join('; ') : 'Form invalid or images missing';
      this.toast.error(msg);
      return;
    }

    const images = this.imagePreviews().map(p => p.file);
    this.isLoading.set(true);
    const carData: CreateCarDto = {
      make: this.carForm.get('make')?.value,
      model: this.carForm.get('model')?.value,
      year: this.carForm.get('year')?.value,
      color: this.carForm.get('color')?.value || undefined,
      mileage: this.carForm.get('mileage')?.value ? Number(this.carForm.get('mileage')?.value) : undefined,
      fuelType: this.carForm.get('fuelType')?.value || undefined,
      transmission: this.carForm.get('transmission')?.value || undefined,
      vin: this.carForm.get('vin')?.value || undefined,
      description: this.carForm.get('description')?.value || undefined
    };

    this.carService.createCar(carData, images).subscribe({
      next: (car) => {
        const auctionData: AuctionCreateDto = {
          carId: car.id,
          startTime: this.auctionForm.get('startTime')?.value ?? '',
          endTime: this.auctionForm.get('endTime')?.value ?? ''
        };

        this.auctionService.createAuction(auctionData).subscribe({
          next: (auction: any) => {
            this.toast.success('Car and auction registered successfully!');
            // redirect to car details page for the newly created car
            if (car && car.id) {
              this.router.navigate(['/cars', car.id]);
            }
          },
          error: (error: any) => {
            this.toast.error(error && error.message ? error.message : 'Car created, but failed to create auction.');
            this.isLoading.set(false);
          },
          complete: () => {
            this.isLoading.set(false);
          }
        });
      },
      error: (error: any) => {
        this.toast.error(error && error.message ? error.message : 'Failed to register car. Please try again.');
        this.isLoading.set(false);
      }
    });
  }
}

