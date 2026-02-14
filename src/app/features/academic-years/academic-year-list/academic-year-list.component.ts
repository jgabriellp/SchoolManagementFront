import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AcademicYearService } from '../../../core/services/academic-year.service';
import { AcademicYear, CreateAcademicYearRequest } from '../../../core/models';

@Component({
  selector: 'app-academic-year-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './academic-year-list.component.html',
})
export class AcademicYearListComponent implements OnInit {
  years = signal<AcademicYear[]>([]);
  loading = signal(true);
  showModal = signal(false);
  editing = signal<AcademicYear | null>(null);

  form: CreateAcademicYearRequest = { year: new Date().getFullYear(), totalSchoolDays: 200, startDate: '', endDate: '' };

  constructor(private service: AcademicYearService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.service.getAll().subscribe({
      next: (data) => { this.years.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    this.editing.set(null);
    this.form = { year: new Date().getFullYear(), totalSchoolDays: 200, startDate: '', endDate: '' };
    this.showModal.set(true);
  }

  openEdit(year: AcademicYear): void {
    this.editing.set(year);
    this.form = { year: year.year, totalSchoolDays: year.totalSchoolDays, startDate: year.startDate.substring(0, 10), endDate: year.endDate.substring(0, 10) };
    this.showModal.set(true);
  }

  save(): void {
    const editing = this.editing();
    const obs$ = editing ? this.service.update(editing.id, this.form) : this.service.create(this.form);
    obs$.subscribe({ next: () => { this.showModal.set(false); this.load(); } });
  }

  setActive(year: AcademicYear): void {
    this.service.setActive(year.id).subscribe(() => this.load());
  }
}
