import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SchoolService } from '../../../core/services/school.service';
import { School, CreateSchoolRequest, UpdateSchoolRequest } from '../../../core/models';

@Component({
  selector: 'app-school-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './school-list.component.html',
})
export class SchoolListComponent implements OnInit {
  schools = signal<School[]>([]);
  loading = signal(true);
  showModal = signal(false);
  editing = signal<School | null>(null);

  form: CreateSchoolRequest & { adminEmail: string; adminPassword: string; adminFullName: string } = this.emptyCreateForm();
  editForm: UpdateSchoolRequest = this.emptyEditForm();

  constructor(private schoolService: SchoolService) {}

  ngOnInit(): void {
    this.loadSchools();
  }

  loadSchools(): void {
    this.loading.set(true);
    this.schoolService.getAll().subscribe({
      next: (schools) => { this.schools.set(schools); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    this.editing.set(null);
    this.form = this.emptyCreateForm();
    this.showModal.set(true);
  }

  openEdit(school: School): void {
    this.editing.set(school);
    this.editForm = { name: school.name, cnpj: school.cnpj, email: school.email, phone: school.phone, city: school.city, state: school.state };
    this.showModal.set(true);
  }

  save(): void {
    const editing = this.editing();
    const obs$ = editing
      ? this.schoolService.update(editing.id, this.editForm)
      : this.schoolService.create(this.form);

    obs$.subscribe({
      next: () => { this.showModal.set(false); this.loadSchools(); },
      error: () => {}
    });
  }

  toggleActive(school: School): void {
    this.schoolService.toggleActive(school.id).subscribe(() => this.loadSchools());
  }

  private emptyCreateForm(): CreateSchoolRequest {
    return { name: '', cnpj: '', email: '', phone: '', city: '', state: '', adminEmail: '', adminPassword: '', adminFullName: '' };
  }

  private emptyEditForm(): UpdateSchoolRequest {
    return { name: '', cnpj: '', email: '', phone: '', city: '', state: '' };
  }
}
