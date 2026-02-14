import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClassService } from '../../core/services/class.service';
import { AttendanceService } from '../../core/services/attendance.service';
import { PdfService } from '../../core/services/pdf.service';
import { SchoolClass, AttendanceGrid, AttendanceStatus } from '../../core/models';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance.component.html',
})
export class AttendanceComponent implements OnInit {
  classes = signal<SchoolClass[]>([]);
  grid = signal<AttendanceGrid | null>(null);
  loading = signal(false);
  saving = signal(false);

  selectedClassId = '';
  selectedMonth: number;
  selectedYear: number;
  selectedDay = 1;

  months = [
    { value: 1, label: 'Janeiro' }, { value: 2, label: 'Fevereiro' }, { value: 3, label: 'Marco' },
    { value: 4, label: 'Abril' }, { value: 5, label: 'Maio' }, { value: 6, label: 'Junho' },
    { value: 7, label: 'Julho' }, { value: 8, label: 'Agosto' }, { value: 9, label: 'Setembro' },
    { value: 10, label: 'Outubro' }, { value: 11, label: 'Novembro' }, { value: 12, label: 'Dezembro' }
  ];

  dailyAttendance: { studentId: string; studentName: string; status: AttendanceStatus }[] = [];
  viewMode = signal<'grid' | 'daily'>('grid');

  constructor(
    private classService: ClassService,
    private attendanceService: AttendanceService,
    private pdfService: PdfService
  ) {
    const now = new Date();
    this.selectedMonth = now.getMonth() + 1;
    this.selectedYear = now.getFullYear();
  }

  ngOnInit(): void {
    this.classService.getAll().subscribe(c => this.classes.set(c));
  }

  loadGrid(): void {
    if (!this.selectedClassId) return;
    this.loading.set(true);
    this.attendanceService.getMonthly(this.selectedClassId, this.selectedMonth, this.selectedYear).subscribe({
      next: (grid) => { this.grid.set(grid); this.loading.set(false); this.prepareDailyAttendance(); },
      error: () => this.loading.set(false)
    });
  }

  prepareDailyAttendance(): void {
    const grid = this.grid();
    if (!grid) return;
    this.dailyAttendance = grid.students.map(s => ({
      studentId: s.studentId,
      studentName: s.studentName,
      status: (s.days[this.selectedDay.toString()] as AttendanceStatus) || 'Present'
    }));
  }

  getDaysInMonth(): number[] {
    const days = new Date(this.selectedYear, this.selectedMonth, 0).getDate();
    return Array.from({ length: days }, (_, i) => i + 1);
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Present': return 'bg-green-100 text-green-700';
      case 'Absent': return 'bg-red-100 text-red-700';
      case 'Justified': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-500';
    }
  }

  getStatusAbbr(status: string): string {
    switch (status) {
      case 'Present': return 'P';
      case 'Absent': return 'F';
      case 'Justified': return 'J';
      default: return '-';
    }
  }

  saveDailyAttendance(): void {
    this.saving.set(true);
    this.attendanceService.save(this.selectedClassId, {
      day: this.selectedDay,
      month: this.selectedMonth,
      year: this.selectedYear,
      entries: this.dailyAttendance.map(a => ({ studentId: a.studentId, status: a.status }))
    }).subscribe({
      next: () => { this.saving.set(false); this.loadGrid(); },
      error: () => this.saving.set(false)
    });
  }

  downloadPdf(): void {
    this.pdfService.downloadAttendanceSheet(this.selectedClassId, this.selectedMonth, this.selectedYear)
      .subscribe(blob => this.pdfService.openBlob(blob));
  }
}
