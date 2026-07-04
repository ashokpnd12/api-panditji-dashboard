import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Panditji } from '../../../core/services/panditji';

@Component({
  selector: 'app-create',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create.html',
  styleUrl: './create.scss',
})
export class Create {
  name = '';
  description = '';
  errorMessage = '';
  successMessage = '';
  isLoading = false;

  constructor(private panditjiService: Panditji, private router: Router) {}

  onSubmit(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.isLoading = true;

    const payload = {
      name: this.name,
      description: this.description
    };

    this.panditjiService.postData(payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Record created successfully.';
        this.router.navigate(['/list']);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorMessage = err?.error?.message || err?.message || 'Failed to create record.';
      }
    });
  }
}
