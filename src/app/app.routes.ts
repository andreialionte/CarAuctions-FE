import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/auth/login.component';
import { RegisterComponent } from './pages/auth/register.component';
import { RegisterCarComponent } from './pages/cars/register-car.component';
import { CarsListComponent } from './pages/cars/cars-list.component';
import { CarDetailsComponent } from './pages/cars/car-details.component';
import { AuctionsListComponent } from './pages/auctions/auctions-list.component';
import { AuctionDetailsComponent } from './pages/auctions/auction-details.component';
import { CreateAuctionComponent } from './pages/auctions/create-auction.component';
import { MyBidsComponent } from './pages/bids/my-bids.component';
import { BidDetailsComponent } from './pages/bids/bid-details.component';
import { SellerAuctionsComponent } from './pages/auctions/seller-auctions.component';
import { MyAuctionsComponent } from './pages/auctions/my-auctions.component';
import { MyCarsComponent } from './pages/cars/my-cars.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'cars', component: CarsListComponent },
  { path: 'cars/register', component: RegisterCarComponent, canActivate: [authGuard] },
  { path: 'cars/:id', component: CarDetailsComponent },
  { path: 'auctions', component: AuctionsListComponent },
  { path: 'auctions/create', component: CreateAuctionComponent, canActivate: [authGuard] },
  { path: 'auctions/:id', component: AuctionDetailsComponent },
  { path: 'sellers/:id/auctions', component: SellerAuctionsComponent },
  { path: 'my-auctions', component: MyAuctionsComponent, canActivate: [authGuard] },
  { path: 'my-cars', component: MyCarsComponent, canActivate: [authGuard] },
  { path: 'bids', component: MyBidsComponent, canActivate: [authGuard] },
  { path: 'bids/:id', component: BidDetailsComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
