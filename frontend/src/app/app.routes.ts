import { Routes } from '@angular/router';
import { AdminPainelComponent } from './components/admin-painel/admin-painel.component';
import { EspectadorPainelComponent } from './components/espectador-painel/espectador-painel.component';

export const routes: Routes = [
  { path: 'admin-secreto', component: AdminPainelComponent },
  { path: 'espectador', component: EspectadorPainelComponent },
  { path: '', redirectTo: '/espectador', pathMatch: 'full' }
];
