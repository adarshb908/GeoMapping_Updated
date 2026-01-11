import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card card-3d">
        <div class="auth-header">
          <div class="role-selector">
            <button [class.active]="role === 'MEMBER'" (click)="setRole('MEMBER')">🌍 Member</button>
            <button [class.active]="role === 'ORGANIZER'" (click)="setRole('ORGANIZER')">🌱 Organizer</button>
            <button [class.active]="role === 'ADMIN'" (click)="setRole('ADMIN')">🔑 Admin</button>
          </div>
          <h2>Login</h2>
          <p>Access your {{ role | titlecase }} account</p>
        </div>
        
        <div *ngIf="error" class="error-msg">{{ error }}</div>

        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>{{ role === 'ADMIN' ? 'Username' : 'Email or Username' }}</label>
            <input type="text" [(ngModel)]="identifier" name="identifier" 
                   [placeholder]="role === 'ADMIN' ? 'Enter admin username' : 'Enter email or username'" required>
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="password" name="password" placeholder="Enter password" required>
          </div>
            <button type="submit" class="btn-3d btn-full" [disabled]="loading"
                  [style.background]="role === 'MEMBER' ? 'linear-gradient(135deg, #60a5fa, #3b82f6)' : 
                                     role === 'ORGANIZER' ? 'linear-gradient(135deg, #4ade80, #22c55e)' : ''">
            <span *ngIf="loading" class="spinner-sm"></span>
            {{ loading ? 'Authenticating...' : 'Login' }}
          </button>
        </form>

        <div class="auth-footer" *ngIf="role !== 'ADMIN'">
          <p>Don't have an account?</p>
          <a [routerLink]="role === 'ORGANIZER' ? '/organizer-register' : '/member-register'" class="link-primary"
             [style.color]="role === 'MEMBER' ? '#60a5fa' : ''">
            Register as {{ role | titlecase }}
          </a>
        </div>

        <a routerLink="/" class="back-link">← Back to Home</a>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }
    .auth-card {
      width: 100%;
      max-width: 420px;
    }
    .auth-header {
      text-align: center;
      margin-bottom: 2rem;
    }
    .role-selector {
      display: flex;
      background: rgba(255,255,255,0.05);
      padding: 0.3rem;
      border-radius: 0.75rem;
      margin-bottom: 1.5rem;
      gap: 0.2rem;
    }
    .role-selector button {
      flex: 1;
      padding: 0.6rem;
      border: none;
      background: transparent;
      color: #94a3b8;
      border-radius: 0.5rem;
      cursor: pointer;
      font-size: 0.85rem;
      font-weight: 600;
      transition: all 0.2s;
    }
    .role-selector button.active {
      background: rgba(255,255,255,0.1);
      color: white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    }
    .auth-header h2 {
      margin: 0.5rem 0;
      font-size: 2.2rem;
    }
    .auth-header p {
      color: #94a3b8;
      font-size: 0.9rem;
    }
    .form-group {
      margin-bottom: 1.25rem;
    }
    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
      color: #cbd5e1;
    }
    .error-msg {
      background: rgba(239, 68, 68, 0.15);
      color: #fca5a5;
      padding: 0.75rem;
      border-radius: 0.5rem;
      margin-bottom: 1.5rem;
      font-size: 0.9rem;
      border: 1px solid rgba(239, 68, 68, 0.2);
    }
    .btn-full {
      width: 100%;
      margin-top: 1rem;
    }
    .auth-footer {
      text-align: center;
      margin-top: 1.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255,255,255,0.1);
    }
    .auth-footer p {
      color: #64748b;
      margin-bottom: 0.5rem;
    }
    .link-primary {
      color: #4ade80;
      text-decoration: none;
      font-weight: 600;
    }
    .link-primary:hover {
      text-decoration: underline;
    }
    .back-link {
      display: block;
      text-align: center;
      margin-top: 1.5rem;
      color: #64748b;
      text-decoration: none;
      font-size: 0.85rem;
    }
    .spinner-sm {
      display: inline-block;
      width: 12px;
      height: 12px;
      border: 2px solid rgba(255,255,255,0.3);
      border-radius: 50%;
      border-top-color: #fff;
      animation: spin 0.8s linear infinite;
      margin-right: 8px;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class LoginComponent {
  role: 'ADMIN' | 'ORGANIZER' | 'MEMBER' = 'MEMBER';
  identifier = '';
  password = '';
  error = '';
  loading = false;

  constructor(private api: ApiService, private router: Router) { }

  setRole(r: 'ADMIN' | 'ORGANIZER' | 'MEMBER') {
    this.role = r;
    this.error = '';
  }

  onSubmit() {
    this.loading = true;
    this.error = '';

    this.api.login(this.identifier, this.password, this.role).subscribe({
      next: (user) => {
        if (user.role === 'ADMIN') this.router.navigate(['/admin']);
        else if (user.role === 'ORGANIZER') this.router.navigate(['/organizer']);
        else if (user.role === 'MEMBER') this.router.navigate(['/member']);
      },
      error: (err) => {
        console.error('Login failed:', err);
        this.error = err.error?.error || 'Invalid identifier or password';
        this.loading = false;
      }
    });
  }
}
