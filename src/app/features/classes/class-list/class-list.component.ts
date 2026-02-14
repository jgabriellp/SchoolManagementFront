import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClassService } from '../../../core/services/class.service';
import { AcademicYearService } from '../../../core/services/academic-year.service';
import { SchoolClass, CreateClassRequest, AcademicYear, ClassType } from '../../../core/models';

@Component({
  selector: 'app-class-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './class-list.component.html',
})
export class ClassListComponent implements OnInit {
  classes = signal<SchoolClass[]>([]);
  academicYears = signal<AcademicYear[]>([]);
  loading = signal(true);
  showModal = signal(false);
  selectedYearId = '';

  classTypes: ClassType[] = ['Infantil', 'Fundamental'];
  form: CreateClassRequest = { name: '', type: 'Fundamental', academicYearId: '', gradeLevel: '', shift: 'Matutino' };

  constructor(private classService: ClassService, private yearService: AcademicYearService) {}

  ngOnInit(): void {
    this.yearService.getAll().subscribe(years => {
      this.academicYears.set(years);
      const active = years.find(y => y.isActive);
      if (active) this.selectedYearId = active.id;
      this.load();
    });
  }

  load(): void {
    this.loading.set(true);
    this.classService.getAll(this.selectedYearId || undefined).subscribe({
      next: (data) => { this.classes.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    this.form = { name: '', type: 'Fundamental', academicYearId: this.selectedYearId, gradeLevel: '', shift: 'Matutino' };
    this.showModal.set(true);
  }

  save(): void {
    this.classService.create(this.form).subscribe({ next: () => { this.showModal.set(false); this.load(); } });
  }
}
