import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClassService } from '../../core/services/class.service';
import { CurriculumService } from '../../core/services/curriculum.service';
import { GradeService } from '../../core/services/grade.service';
import { PdfService } from '../../core/services/pdf.service';
import { SchoolClass, Subject, GradeGrid, SaveGradeEntry } from '../../core/models';

@Component({
  selector: 'app-grades',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './grades.component.html',
})
export class GradesComponent implements OnInit {
  classes = signal<SchoolClass[]>([]);
  subjects = signal<Subject[]>([]);
  gradeGrid = signal<GradeGrid | null>(null);
  loading = signal(false);
  saving = signal(false);

  selectedClassId = '';
  selectedSubjectId = '';

  constructor(
    private classService: ClassService,
    private curriculumService: CurriculumService,
    private gradeService: GradeService,
    private pdfService: PdfService
  ) {}

  ngOnInit(): void {
    this.classService.getAll().subscribe(c => this.classes.set(c));
    this.curriculumService.getSubjects().subscribe(s => this.subjects.set(s));
  }

  loadGrades(): void {
    if (!this.selectedClassId || !this.selectedSubjectId) return;
    this.loading.set(true);
    this.gradeService.getGrades(this.selectedClassId, this.selectedSubjectId).subscribe({
      next: (grid) => { this.gradeGrid.set(grid); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  getUnitNumbers(): number[] {
    const grid = this.gradeGrid();
    if (!grid) return [];
    return Array.from({ length: grid.totalUnits }, (_, i) => i + 1);
  }

  saveGrades(): void {
    const grid = this.gradeGrid();
    if (!grid) return;

    this.saving.set(true);
    const entries: SaveGradeEntry[] = grid.students.map(s => ({
      studentId: s.studentId,
      unitGrades: Object.fromEntries(
        Object.entries(s.unitGrades).filter(([, v]) => v !== null).map(([k, v]) => [k, v as number])
      ),
      recoveryGrade: s.recoveryGrade ?? undefined
    }));

    this.gradeService.saveGrades(this.selectedClassId, this.selectedSubjectId, { entries }).subscribe({
      next: () => { this.saving.set(false); this.loadGrades(); },
      error: () => this.saving.set(false)
    });
  }

  downloadPdf(): void {
    this.pdfService.downloadGradeSheet(this.selectedClassId, this.selectedSubjectId)
      .subscribe(blob => this.pdfService.openBlob(blob));
  }

  updateGrade(studentIndex: number, unit: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const grid = this.gradeGrid();
    if (!grid) return;
    const student = grid.students[studentIndex];
    student.unitGrades[unit] = value ? parseFloat(value) : null;
  }

  updateRecovery(studentIndex: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const grid = this.gradeGrid();
    if (!grid) return;
    grid.students[studentIndex].recoveryGrade = value ? parseFloat(value) : null;
  }
}
