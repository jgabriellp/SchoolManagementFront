import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  email = '';
  password = '';
  loginType = signal<'superadmin' | 'school'>('school');
  loading = signal(false);
  error = signal('');

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  toggleLoginType(type: 'superadmin' | 'school'): void {
    this.loginType.set(type);
    this.error.set('');
  }

  login(): void {
    this.loading.set(true);
    this.error.set('');

    const credentials = { email: this.email, password: this.password };

    const request$ = this.loginType() === 'superadmin'
      ? this.authService.loginSuperAdmin(credentials)
      : this.authService.login(credentials);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/dashboard');
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Erro ao realizar login. Verifique suas credenciais.');
      }
    });
  }
}
