import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClassService } from '../../core/services/class.service';
import { ReportService } from '../../core/services/report.service';
import { PdfService } from '../../core/services/pdf.service';
import { UserService } from '../../core/services/user.service';
import { SchoolClass, DevelopmentReport, User } from '../../core/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.component.html',
})
export class ReportsComponent implements OnInit {
  classes = signal<SchoolClass[]>([]);
  reports = signal<DevelopmentReport[]>([]);
  students = signal<User[]>([]);
  loading = signal(false);
  showModal = signal(false);
  saving = signal(false);

  selectedClassId = '';
  selectedBimester = 1;
  bimesters = [1, 2, 3, 4];
  bimesterLabels: Record<number, string> = { 1: '1o Bimestre', 2: '2o Bimestre', 3: '3o Bimestre', 4: '4o Bimestre' };

  editingReport: { studentId: string; bimester: number; reportText: string } = { studentId: '', bimester: 1, reportText: '' };

  constructor(
    private classService: ClassService,
    private reportService: ReportService,
    private pdfService: PdfService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.classService.getAll().subscribe(c => this.classes.set(c));
  }

  loadReports(): void {
    if (!this.selectedClassId) return;
    this.loading.set(true);
    this.reportService.getReports(this.selectedClassId, this.selectedBimester).subscribe({
      next: (data) => { this.reports.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    const cls = this.classes().find(c => c.id === this.selectedClassId);
    if (cls) {
      this.userService.getAll('Student').subscribe(students => {
        this.students.set(students.filter(s => cls.students.includes(s.id)));
      });
    }
    this.editingReport = { studentId: '', bimester: this.selectedBimester, reportText: '' };
    this.showModal.set(true);
  }

  openEdit(report: DevelopmentReport): void {
    this.editingReport = { studentId: report.studentId, bimester: this.selectedBimester, reportText: report.reportText };
    this.showModal.set(true);
  }

  save(): void {
    this.saving.set(true);
    this.reportService.createOrUpdate(this.selectedClassId, this.editingReport).subscribe({
      next: () => { this.saving.set(false); this.showModal.set(false); this.loadReports(); },
      error: () => this.saving.set(false)
    });
  }

  sign(report: DevelopmentReport): void {
    this.reportService.sign(this.selectedClassId, report.id).subscribe(() => this.loadReports());
  }

  downloadPdf(): void {
    this.pdfService.downloadReports(this.selectedClassId, this.selectedBimester)
      .subscribe(blob => this.pdfService.openBlob(blob));
  }
}
