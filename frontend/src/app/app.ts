import { Component, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { AuthService } from './services/auth.service';
import { User } from './models/user.model';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('NoTwitter');
  currentRoute = '';
  currentUser: User | null = null;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.currentRoute = event.url;
    });

    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  goToAuth() {
    this.router.navigate(['/auth']);
  }

  goToHome() {
    this.router.navigate(['/']);
  }

  goToSearch() {
    this.router.navigate(['/search']);
  }

  goToProfile() {
    if (this.currentUser && this.currentUser.username) {
      const targetRoute = `/profile/${this.currentUser.username}`;
      if (this.currentRoute === targetRoute) {
        return;
      }
      this.router.navigate(['/profile', this.currentUser.username]);
    }
  }

  goToCreateTweet() {
    this.router.navigate(['/create-tweet']);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth']);
  }

  isHomeActive(): boolean {
    return this.currentRoute === '/' || this.currentRoute === '';
  }

  isProfileActive(): boolean {
    return this.currentRoute.startsWith('/profile');
  }

  isSearchActive(): boolean {
    return this.currentRoute.startsWith('/search');
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  shouldShowFab(): boolean {
    return this.isLoggedIn() && !this.currentRoute.includes('/create-tweet') && !this.currentRoute.includes('/auth');
  }
}
