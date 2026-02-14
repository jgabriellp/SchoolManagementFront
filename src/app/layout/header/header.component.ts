import { Component, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <button (click)="toggleSidebar.emit()" class="lg:hidden p-2 rounded-md hover:bg-gray-100">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div class="flex-1"></div>

      <div class="flex items-center gap-4">
        <div class="text-right">
          <p class="text-sm font-medium text-gray-700">{{ authService.currentUser()?.fullName }}</p>
          <p class="text-xs text-gray-500">{{ authService.currentUser()?.role }}</p>
        </div>
        <div class="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
          {{ getInitials() }}
        </div>
        <button
          (click)="authService.logout()"
          class="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          title="Sair">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  toggleSidebar = output<void>();

  constructor(public authService: AuthService) {}

  getInitials(): string {
    const name = this.authService.currentUser()?.fullName || '';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }
}
