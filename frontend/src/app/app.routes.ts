import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { AuthComponent } from './pages/auth/auth.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { CreateTweet } from './pages/create-tweet/create-tweet';
import { SearchComponent } from './pages/search/search.component';
import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';

export const routes: Routes = [
  { 
    path: '', 
    component: HomeComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'auth', 
    component: AuthComponent,
    canActivate: [guestGuard]
  },
  {
    path: 'profile/:username',
    component: ProfileComponent,
    canActivate: [authGuard]
  },
  {
    path: 'create-tweet',
    component: CreateTweet,
    canActivate: [authGuard]
  },
  {
    path: 'search',
    component: SearchComponent,
    canActivate: [authGuard]
  },
  { 
    path: '**', 
    redirectTo: ''
  }
];
