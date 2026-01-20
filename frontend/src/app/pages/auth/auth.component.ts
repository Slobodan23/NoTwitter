import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-container">
      <div class="auth-box">
        <!-- Logo -->
        <div class="auth-logo">
          <svg viewBox="0 0 24 24" class="logo-icon">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
        </div>

        <!-- Tab Selection -->
        <div class="auth-tabs">
          <button 
            class="tab" 
            [class.active]="isLoginMode" 
            (click)="isLoginMode = true">
            Login
          </button>
          <button 
            class="tab" 
            [class.active]="!isLoginMode" 
            (click)="isLoginMode = false">
            Register
          </button>
        </div>

        <!-- Error Message -->
        <div *ngIf="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <!-- Success Message -->
        <div *ngIf="successMessage" class="success-message">
          {{ successMessage }}
        </div>

        <!-- Login Form -->
        <form *ngIf="isLoginMode" (ngSubmit)="onLogin()" class="auth-form">
          <div class="form-group">
            <label>Username</label>
            <input 
              type="text" 
              [(ngModel)]="loginData.username" 
              name="username"
              placeholder="Enter your username"
              required>
          </div>

          <div class="form-group">
            <label>Password</label>
            <input 
              type="password" 
              [(ngModel)]="loginData.password" 
              name="password"
              placeholder="Enter your password"
              required>
          </div>

          <button type="submit" class="submit-btn" [disabled]="loading">
            {{ loading ? 'Logging in...' : 'Login' }}
          </button>
        </form>

        <!-- Register Form -->
        <form *ngIf="!isLoginMode" (ngSubmit)="onRegister()" class="auth-form">
          <div class="form-group">
            <label>Username</label>
            <input 
              type="text" 
              [(ngModel)]="registerData.username" 
              name="username"
              placeholder="Choose a username"
              required>
          </div>

          <div class="form-group">
            <label>Email</label>
            <input 
              type="email" 
              [(ngModel)]="registerData.email" 
              name="email"
              placeholder="Enter your email (e.g., user@example.com)"
              pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
              required>
            <span class="input-hint" *ngIf="registerData.email && !validateEmail(registerData.email)">
              Please enter a valid email address
            </span>
          </div>

          <div class="form-group">
            <label>Display Name</label>
            <input 
              type="text" 
              [(ngModel)]="registerData.displayName" 
              name="displayName"
              placeholder="Your display name"
              required>
          </div>

          <div class="form-group">
            <label>Password</label>
            <input 
              type="password" 
              [(ngModel)]="registerData.password" 
              name="password"
              placeholder="Create a password"
              required>
          </div>

          <div class="form-group">
            <label>Bio (Optional)</label>
            <textarea 
              [(ngModel)]="registerData.bio" 
              name="bio"
              placeholder="Tell us about yourself"
              rows="3">
            </textarea>
          </div>

          <button type="submit" class="submit-btn" [disabled]="loading">
            {{ loading ? 'Creating account...' : 'Register' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: calc(100vh - 60px);
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
      background-color: #15202b;
    }

    .auth-box {
      background: #192734;
      border: 1px solid #38444d;
      border-radius: 16px;
      padding: 40px;
      max-width: 450px;
      width: 100%;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    }

    .auth-logo {
      text-align: center;
      margin-bottom: 30px;
    }

    .logo-icon {
      width: 50px;
      height: 50px;
      fill: #1da1f2;
      filter: drop-shadow(0 0 10px rgba(29, 161, 242, 0.5));
    }

    .auth-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 30px;
    }

    .tab {
      background: transparent;
      border: 2px solid #38444d;
      color: #8899a6;
      padding: 12px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }

    .tab:hover {
      border-color: #1da1f2;
      color: #1da1f2;
    }

    .tab.active {
      background: #1da1f2;
      border-color: #1da1f2;
      color: white;
    }

    .error-message {
      background: rgba(224, 36, 94, 0.2);
      border: 1px solid #e0245e;
      color: #ff6b9d;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 20px;
      text-align: center;
    }

    .success-message {
      background: rgba(23, 191, 99, 0.2);
      border: 1px solid #17bf63;
      color: #5efc82;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 20px;
      text-align: center;
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      color: #8899a6;
      font-size: 14px;
      font-weight: 600;
    }

    .form-group input,
    .form-group textarea {
      background: #0d1117;
      border: 2px solid #38444d;
      color: #e7e9ea;
      padding: 12px 16px;
      border-radius: 8px;
      font-size: 15px;
      transition: all 0.3s;
      font-family: inherit;
    }

    .form-group input:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #1da1f2;
      box-shadow: 0 0 0 3px rgba(29, 161, 242, 0.1);
    }

    .form-group textarea {
      resize: vertical;
      min-height: 80px;
    }

    .input-hint {
      color: #e0245e;
      font-size: 12px;
      margin-top: -4px;
    }

    .submit-btn {
      background: #1da1f2;
      color: white;
      border: none;
      padding: 14px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.3s;
      margin-top: 10px;
    }

    .submit-btn:hover:not(:disabled) {
      background: #1a8cd8;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(29, 161, 242, 0.4);
    }

    .submit-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .auth-box {
        padding: 30px 20px;
      }
    }
  `]
})
export class AuthComponent {
  isLoginMode = true;
  loading = false;
  errorMessage = '';
  successMessage = '';

  loginData = {
    username: '',
    password: ''
  };

  registerData = {
    username: '',
    email: '',
    password: '',
    displayName: '',
    bio: ''
  };

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  onLogin() {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    this.authService.login(this.loginData.username, this.loginData.password).subscribe({
      next: (user) => {
        this.loading = false;
        this.successMessage = `Welcome back, ${user.displayName}!`;
        this.cdr.detectChanges();
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        this.loginData.username = '';
        this.loginData.password = '';
        
        if (err.status === 404) {
          this.errorMessage = 'User not found. Please check your username.';
        } else if (err.message === 'Invalid password') {
          this.errorMessage = 'Invalid password. Please try again.';
        } else {
          this.errorMessage = 'Login failed. Incorrect username or password.';
        }
        this.cdr.detectChanges();
        console.error('Login error:', err);
      }
    });
  }

  onRegister() {
    if (!this.validateEmail(this.registerData.email)) {
      this.errorMessage = 'Please enter a valid email address (e.g., user@example.com)';
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    this.authService.register(this.registerData).subscribe({
      next: (user) => {
        this.loading = false;
        this.successMessage = `Account created successfully! Welcome, ${user.displayName}!`;
        this.cdr.detectChanges();
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 409) {
          this.errorMessage = 'Username or email already exists.';
        } else {
          this.errorMessage = 'Registration failed. Please try again.';
        }
        this.cdr.detectChanges();
        console.error('Registration error:', err);
      }
    });
  }
}
