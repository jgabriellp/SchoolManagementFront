import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { User, CreateUserRequest, UserRole } from '../../../core/models';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-list.component.html',
})
export class UserListComponent implements OnInit {
  users = signal<User[]>([]);
  loading = signal(true);
  showModal = signal(false);
  editing = signal<User | null>(null);
  filterRole = signal<string>('');

  roles: UserRole[] = ['Admin', 'Coordinator', 'Teacher', 'Student'];

  form: CreateUserRequest = this.emptyForm();

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.userService.getAll(this.filterRole() || undefined).subscribe({
      next: (users) => { this.users.set(users); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onFilterChange(): void {
    this.loadUsers();
  }

  openCreate(): void {
    this.editing.set(null);
    this.form = this.emptyForm();
    this.showModal.set(true);
  }

  openEdit(user: User): void {
    this.editing.set(user);
    this.form = {
      fullName: user.fullName, email: user.email, password: '',
      role: user.role, cpf: user.cpf, phone: user.phone,
      dateOfBirth: user.dateOfBirth, registrationNumber: user.registrationNumber,
      parentName: user.parentName
    };
    this.showModal.set(true);
  }

  save(): void {
    const editing = this.editing();
    const obs$ = editing
      ? this.userService.update(editing.id, this.form)
      : this.userService.create(this.form);

    obs$.subscribe({
      next: () => { this.showModal.set(false); this.loadUsers(); },
      error: () => {}
    });
  }

  toggleActive(user: User): void {
    this.userService.toggleActive(user.id).subscribe(() => this.loadUsers());
  }

  getRoleBadgeClass(role: string): string {
    const map: Record<string, string> = {
      'Admin': 'bg-purple-100 text-purple-700',
      'Coordinator': 'bg-blue-100 text-blue-700',
      'Teacher': 'bg-green-100 text-green-700',
      'Student': 'bg-yellow-100 text-yellow-700',
    };
    return map[role] || 'bg-gray-100 text-gray-700';
  }

  private emptyForm(): CreateUserRequest {
    return { fullName: '', email: '', password: '', role: 'Teacher' };
  }
}
