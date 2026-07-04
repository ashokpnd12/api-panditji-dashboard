import { Routes } from '@angular/router';
import { LoginComponent } from './features/login/login';
import { List } from './features/panditji/list/list';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'list', component: List }
];
