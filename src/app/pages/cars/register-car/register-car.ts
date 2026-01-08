import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CarService } from '../../../core/services/car.service';
import { CreateCarDto } from '../../../core/models/car.model';
import { HotToastService } from '@ngxpert/hot-toast';

@Component({
  selector: 'app-register-car',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './register-car.html',
  styleUrl: './register-car.css'
})
export class RegisterCarComponent {
  carForm: FormGroup;
  isRegistering = signal(false);
  selectedImages: File[] = [];

  constructor(
    private fb: FormBuilder,
    private carService: CarService,
    private router: Router,
    private toast: HotToastService
  ) {
    this.carForm = this.fb.group({
      make: ['', Validators.required],
      model: ['', Validators.required],
      year: ['', [Validators.required, Validators.min(1900), Validators.max(new Date().getFullYear() + 1)]],
      vin: [''],
      description: ['']
    });
  }

  onFileSelected(event: any) {
    const files = event.target.files;
    this.selectedImages = Array.from(files);
  }

  registerCar() {
    if (this.carForm.invalid) {
      this.toast.error('Please fill in all required fields correctly');
      return;
    }

    if (this.selectedImages.length === 0) {
      this.toast.error('Please select at least one image');
      return;
    }

    this.isRegistering.set(true);

    const carData: CreateCarDto = this.carForm.value;

    console.log('[RegisterCar] registering car', carData, this.selectedImages);

    this.carService.createCar(carData, this.selectedImages).subscribe({
      next: (car) => {
        this.toast.success('Car registered successfully!');
        this.router.navigate(['/auctions']);
        this.isRegistering.set(false);
      },
      error: (err) => {
        console.error('[RegisterCar] failed to register car', err);
        this.toast.error('Failed to register car');
        this.isRegistering.set(false);
      }
    });
  }

  cancel() {
    this.router.navigate(['/auctions']);
  }
}
