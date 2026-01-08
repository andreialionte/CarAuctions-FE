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
  private readonly router = inject(Router);
  private readonly toast = inject(HotToastService);

  carForm: FormGroup;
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
  }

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

  onSubmit(): void {
    if (this.carForm.valid && !this.isLoading()) {
      const images = this.imagePreviews().map(p => p.file);
      
      if (images.length === 0) {
        this.toast.error('Please add at least one image of your car');
        return;
      }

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
          this.toast.success('Car registered successfully!');
          this.router.navigate(['/home']);
        },
        error: (error) => {
          this.toast.error(error.message || 'Failed to register car. Please try again.');
          this.isLoading.set(false);
        },
        complete: () => {
          this.isLoading.set(false);
        }
      });
    }
  }
}
