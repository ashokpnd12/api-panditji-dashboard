import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Panditji } from '../../core/services/panditji';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent {
  username = '';
  password = '';
  token = '';
  errorMessage = '';
  isLoading = false;

  constructor(private panditjiService: Panditji, private router: Router) {}

  onSubmit(): void {
    this.errorMessage = '';
    this.isLoading = true;

    this.panditjiService.login({ username: this.username, password: this.password }).subscribe({
      next: (response) => {
        this.isLoading = false;
        console.log('Login response:', response);

        const token = response.token || response.data?.token || response.data?.accessToken || (response as any).accessToken;

        if (token) {
          this.token = token;
          this.panditjiService.setToken(token);
          console.log('Login token saved:', token);
          console.log('Token stored in localStorage:', this.panditjiService.getToken());
          this.router.navigate(['/list']);
        } else {
          this.errorMessage = response.message || 'Login failed. Please try again.';
        }
      },
      error: (err) => {
        this.isLoading = false;
        const backendMessage = err?.error?.errors
          ? JSON.stringify(err.error.errors)
          : err?.error?.message || err?.message;
        this.errorMessage = backendMessage
          ? `Unable to sign in. ${backendMessage}`
          : 'Unable to sign in. Please check your credentials.';
      }
    });
  }
}
