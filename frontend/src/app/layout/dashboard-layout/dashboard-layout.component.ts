import { Component } from '@angular/core';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-dashboard-layout',
  templateUrl: './dashboard-layout.component.html',
  styleUrls: ['./dashboard-layout.component.css']
})
export class DashboardLayoutComponent {

  constructor(private readonly auth: AuthService) {}

  isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  getCurrentRole(): string {
    return this.auth.getRole() || 'USER';
  }

  logout() {
    this.auth.logout();
  }
}