import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Panditji } from '../../../core/services/panditji';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './list.html',
  styleUrl: './list.scss',
})
export class List implements OnInit {
  items: any[] = [];
  columns: string[] = [];
  token: string | null = null;
  isLoading = false;
  errorMessage = '';

  name = '';
  experience: number | null = null;
  mobileNumber = '';
  address = '';
  createError = '';
  createSuccess = '';
  isCreating = false;

  selectedItem: any = null;
  selectedItemCopy: any = {};
  updateError = '';
  updateSuccess = '';
  isUpdating = false;

  constructor(private panditjiService: Panditji) {}

  ngOnInit(): void {
    this.token = this.panditjiService.getToken();
    console.log('List token from service:', this.token);
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.panditjiService.getData<any>().subscribe({
      next: (response) => {
        this.isLoading = false;
        console.log('getData response:', response);

        const responsePayload = (response as any)?.data ?? response;
        this.items = Array.isArray(responsePayload) ? responsePayload : [];
        this.columns = this.items.length > 0 && typeof this.items[0] === 'object'
          ? Object.keys(this.items[0])
          : [];

        if (!this.items.length && responsePayload && !Array.isArray(responsePayload)) {
          this.errorMessage = 'No data array found in response.';
          console.warn('Unexpected getData payload:', responsePayload);
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err?.error?.message || err?.message || 'Failed to load data.';
      }
    });
  }

  getItemId(item: any): string | number | null {
    return item?.id ?? item?.Id ?? item?.ID ?? item?._id ?? item?.guid ?? null;
  }

  createRecord(): void {
    this.createError = '';
    this.createSuccess = '';
    this.isCreating = true;

    const payload = {
      name: this.name,
      experience: this.experience,
      mobileNumber: this.mobileNumber,
      address: this.address
    };

    this.panditjiService.postData(payload).subscribe({
      next: () => {
        this.isCreating = false;
        this.createSuccess = 'Record created successfully.';
        this.name = '';
        this.experience = null;
        this.mobileNumber = '';
        this.address = '';
        this.loadData();
      },
      error: (err) => {
        this.isCreating = false;
        this.createError = err?.error?.message || err?.message || 'Failed to create record.';
      }
    });
  }

  editItem(item: any): void {
    this.selectedItem = item;
    this.selectedItemCopy = { ...item };
    this.updateError = '';
    this.updateSuccess = '';
  }

  cancelEdit(): void {
    this.selectedItem = null;
    this.selectedItemCopy = {};
  }

  updateRecord(): void {
    if (!this.selectedItem) {
      this.updateError = 'No record selected for update.';
      return;
    }

    const id = this.getItemId(this.selectedItem);
    if (id === null) {
      this.updateError = 'Unable to determine the record id.';
      return;
    }

    const payload = { ...this.selectedItemCopy };
    delete payload.id;
    delete payload.Id;
    delete payload.ID;
    delete payload._id;

    this.isUpdating = true;
    this.panditjiService.updateData(id, payload).subscribe({
      next: () => {
        this.isUpdating = false;
        this.updateSuccess = 'Record updated successfully.';
        this.cancelEdit();
        this.loadData();
      },
      error: (err) => {
        this.isUpdating = false;
        this.updateError = err?.error?.message || err?.message || 'Failed to update record.';
      }
    });
  }

  deleteRecord(item: any): void {
    const id = this.getItemId(item);
    if (id === null) {
      this.errorMessage = 'Unable to determine the record id for delete.';
      return;
    }

    this.panditjiService.deleteData(id).subscribe({
      next: () => {
        this.loadData();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || err?.message || 'Failed to delete record.';
      }
    });
  }
}
