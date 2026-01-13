import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { HotToastService } from '@ngxpert/hot-toast';
import { CarService } from '../../core/services/car.service';
import { AuctionService } from '../../core/services/auction.service';

@Component({
  selector: 'app-update-car-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Update Car</h2>
    <div mat-dialog-content>
      <form [formGroup]="form" class="space-y-3">
        <mat-form-field appearance="outline" class="w-full"><mat-label>Make</mat-label><input matInput formControlName="make"></mat-form-field>
        <mat-form-field appearance="outline" class="w-full"><mat-label>Model</mat-label><input matInput formControlName="model"></mat-form-field>
        <mat-form-field appearance="outline" class="w-full"><mat-label>Year</mat-label><input matInput type="number" formControlName="year"></mat-form-field>
        <mat-form-field appearance="outline" class="w-full"><mat-label>Description</mat-label><textarea matInput rows="3" formControlName="description"></textarea></mat-form-field>
        <div class="mt-2">
          <label class="block text-sm">Add Images (optional)</label>
          <input type="file" (change)="onFiles($event)" multiple accept="image/*">
        </div>

        <!-- Auction edit section -->
        <div class="mt-4" *ngIf="data?.car?.auction" [formGroup]="auctionForm">
          <h3 class="font-semibold">Edit Auction</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
            <input type="datetime-local" formControlName="startTime" class="px-3 py-2 border rounded" />
            <input type="datetime-local" formControlName="endTime" class="px-3 py-2 border rounded" />
          </div>
          <div class="mt-2 flex gap-2">
            <button type="button" (click)="setStartTime('now')" class="px-2 py-1 bg-blue-100 text-blue-700 rounded">Now</button>
            <button type="button" (click)="setStartTime('1hour')" class="px-2 py-1 bg-blue-100 text-blue-700 rounded">In 1 hour</button>
            <button type="button" (click)="setStartTime('tomorrow')" class="px-2 py-1 bg-blue-100 text-blue-700 rounded">Tomorrow 10:00</button>
          </div>
          <div class="mt-2 flex gap-2">
            <button type="button" (click)="setEndTime('now')" class="px-2 py-1 bg-blue-100 text-blue-700 rounded">Now</button>
            <button type="button" (click)="setEndTime('1hour')" class="px-2 py-1 bg-blue-100 text-blue-700 rounded">In 1 hour</button>
            <button type="button" (click)="setEndTime('tomorrow')" class="px-2 py-1 bg-blue-100 text-blue-700 rounded">Tomorrow 10:00</button>
            <button type="button" (click)="setEndTime('1day')" class="px-2 py-1 bg-blue-100 text-blue-700 rounded">+1 day</button>
            <button type="button" (click)="setEndTime('3days')" class="px-2 py-1 bg-blue-100 text-blue-700 rounded">+3 days</button>
            <button type="button" (click)="setEndTime('1week')" class="px-2 py-1 bg-blue-100 text-blue-700 rounded">+1 week</button>
            <button type="button" (click)="setEndTime('2weeks')" class="px-2 py-1 bg-blue-100 text-blue-700 rounded">+2 weeks</button>
          </div>
          <div *ngIf="auctionForm.get('startTime')?.hasError('required') && auctionForm.get('startTime')?.touched" class="text-red-600 text-sm mt-2">Start time is required</div>
          <div *ngIf="auctionForm.get('endTime')?.hasError('required') && auctionForm.get('endTime')?.touched" class="text-red-600 text-sm mt-2">End time is required</div>
          <div *ngIf="auctionForm.errors?.['invalidDateRange']" class="text-red-600 text-sm mt-2">End time must be after start time.</div>
          <div *ngIf="auctionForm.errors?.['durationTooLong']" class="text-red-600 text-sm mt-2">Auction duration cannot exceed 14 days.</div>
        </div>
        <div *ngIf="!data?.car?.auction" class="mt-4 text-sm text-gray-600">Auction can't be edited — this car has no auction.</div>
      </form>
    </div>
    <div mat-dialog-actions class="flex gap-2 justify-end mt-3">
      <button mat-button (click)="ref.close(false)">Cancel</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid">Save</button>
    </div>
  `
})
export class UpdateCarDialogComponent {
  form: FormGroup;
  auctionForm: FormGroup;
  files: File[] = [];

  constructor(@Inject(MAT_DIALOG_DATA) public data: any, private fb: FormBuilder, private carService: CarService, private auctionService: AuctionService, private toast: HotToastService, public ref: MatDialogRef<UpdateCarDialogComponent>) {
    this.form = this.fb.group({
      make: [this.data?.car?.make || '', Validators.required],
      model: [this.data?.car?.model || '', Validators.required],
      year: [this.data?.car?.year || '', Validators.required],
      description: [this.data?.car?.description || '']
    });
    this.auctionForm = this.fb.group({
      startTime: [this.data?.car?.auction?.startTime || '', Validators.required],
      endTime: [this.data?.car?.auction?.endTime || '', Validators.required]
    }, { validators: this.dateRangeValidator.bind(this) });
  }

  onFiles(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files) this.files = Array.from(input.files);
  }

  private pad(n: number) { return n.toString().padStart(2, '0'); }

  formatDateTime(value: string | Date): string {
    if (typeof value === 'string') {
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return `${value}:00`;
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(value)) return value;
      const d = new Date(value);
      return `${d.getFullYear()}-${this.pad(d.getMonth()+1)}-${this.pad(d.getDate())}T${this.pad(d.getHours())}:${this.pad(d.getMinutes())}:00`;
    }
    const d = value as Date;
    return `${d.getFullYear()}-${this.pad(d.getMonth()+1)}-${this.pad(d.getDate())}T${this.pad(d.getHours())}:${this.pad(d.getMinutes())}:00`;
  }

  setStartTime(option: string) {
    const now = new Date();
    let date: Date;
    switch (option) {
      case 'now': date = now; break;
      case '1hour': date = new Date(now.getTime() + 60*60*1000); break;
      case 'tomorrow': date = new Date(now); date.setDate(date.getDate()+1); date.setHours(10,0,0,0); break;
      default: return;
    }
    const formatted = `${date.getFullYear()}-${this.pad(date.getMonth()+1)}-${this.pad(date.getDate())}T${this.pad(date.getHours())}:${this.pad(date.getMinutes())}`;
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
        // base on startTime if present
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

    const formatted = `${date.getFullYear()}-${this.pad(date.getMonth()+1)}-${this.pad(date.getDate())}T${this.pad(date.getHours())}:${this.pad(date.getMinutes())}`;
    this.auctionForm.patchValue({ endTime: formatted });
  }

  dateRangeValidator(group: FormGroup): { [key: string]: any } | null {
    const start = group.get('startTime')?.value;
    const end = group.get('endTime')?.value;
    if (start && end) {
      const startDate = new Date(start);
      const endDate = new Date(end);
      if (startDate >= endDate) return { invalidDateRange: true };
      const maxDuration = 14 * 24 * 60 * 60 * 1000;
      if (endDate.getTime() - startDate.getTime() > maxDuration) return { durationTooLong: true };
    }
    return null;
  }

  save() {
    if (this.form.invalid) return;
    if (this.data?.car?.auction && this.auctionForm.invalid) {
      this.toast.error('Auction fields invalid');
      return;
    }
    const dto = {
      make: this.form.get('make')?.value,
      model: this.form.get('model')?.value,
      year: this.form.get('year')?.value,
      description: this.form.get('description')?.value
    };

    this.carService.updateCar(this.data.car.id, dto as any, this.files).subscribe({
      next: (car) => {
        // if auction exists, update it
        if (this.data?.car?.auction) {
          const auctionDto = {
            carId: car.id,
            startTime: this.formatDateTime(this.auctionForm.get('startTime')?.value ?? ''),
            endTime: this.formatDateTime(this.auctionForm.get('endTime')?.value ?? '')
          };
          this.auctionService.updateAuction(this.data.car.auction.id, auctionDto).subscribe({
            next: () => {
              this.toast.success('Car and auction updated');
              this.ref.close(true);
            },
            error: () => {
              this.toast.success('Car updated, but auction update failed');
              this.ref.close(true);
            }
          });
        } else {
          this.toast.success('Car updated');
          this.ref.close(true);
        }
      },
      error: (err) => {
        this.toast.error('Update failed');
      }
    });
  }
}
