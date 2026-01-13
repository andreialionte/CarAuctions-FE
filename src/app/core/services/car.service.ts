import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { Car, CreateCarDto } from '../models/car.model';

@Injectable({
  providedIn: 'root'
})
export class CarService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:5000/api/cars';

  /**
   * Create a new car with images
   */
  createCar(carData: CreateCarDto, images: File[]): Observable<Car> {
    const formData = new FormData();
    
    // Append car data as JSON
    formData.append('car', new Blob([JSON.stringify(carData)], { type: 'application/json' }));
    
    // Append all images
    images.forEach((image, index) => {
      formData.append('images', image, image.name);
    });

    return this.http.post<Car>(this.API_URL, formData).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Update an existing car (multipart form: car + optional images)
   */
  updateCar(id: string, carData: CreateCarDto, images?: File[]): Observable<Car> {
    const formData = new FormData();
    formData.append('car', new Blob([JSON.stringify(carData)], { type: 'application/json' }));
    if (images && images.length > 0) {
      images.forEach(img => formData.append('images', img, img.name));
    }
    return this.http.put<Car>(`${this.API_URL}/${id}`, formData).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Get all cars
   */
  getAllCars(): Observable<Car[]> {
    return this.http.get<Car[]>(this.API_URL).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Get car by ID
   */
  getCarById(id: string): Observable<Car> {
    return this.http.get<Car>(`${this.API_URL}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Get cars by seller — flexible: try several endpoint patterns then fallback to filtering all cars.
   * This handles different backend implementations: /api/cars/seller/{id}, /api/cars?sellerId={id}, or none.
   */
  getCarsBySeller(sellerId: string): Observable<Car[]> {
    // 1) Try /api/cars/seller/{id}
    return this.http.get<Car[]>(`${this.API_URL}/seller/${sellerId}`).pipe(
      // If that fails, try /api/cars?sellerId={id}
      catchError(() => this.http.get<Car[]>(this.API_URL, { params: { sellerId } }).pipe(
        // If that also fails, load all cars and filter client-side
        catchError(() => this.http.get<Car[]>(this.API_URL).pipe(
          switchMap(all => of(all.filter(c => c.seller?.id === sellerId)))
        ))
      ))
    );
  }

  /**
   * Delete a car
   */
  deleteCar(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      if (error.status === 0) {
        errorMessage = 'Unable to connect to server. Please check your connection.';
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (typeof error.error === 'string') {
        errorMessage = error.error;
      } else {
        errorMessage = `Error ${error.status}: ${error.statusText}`;
      }
    }

    return throwError(() => new Error(errorMessage));
  }
}
