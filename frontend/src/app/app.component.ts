import { Component } from '@angular/core';
import { AuthService } from './auth/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  isDarkMode = false;

  constructor(public authService: AuthService) {
    // Initialisation du thème selon le stockage local ou la préférence système
    const saved = localStorage.getItem('darkMode');
    if (saved === null) {
      this.isDarkMode = globalThis.matchMedia('(prefers-color-scheme: dark)').matches;
    } else {
      this.isDarkMode = saved === 'true';
    }
    this.updateBodyClass();
  }

  title = 'frontend';

  isDrawerOpen = false; // Default state

  toggleSidebar() {
    this.isDrawerOpen = !this.isDrawerOpen;
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('darkMode', this.isDarkMode + '');
    this.updateBodyClass();
  }

  updateBodyClass() {
    if (this.isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }
}
