import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ClassService } from '../../../core/services/class.service';
import { UserService } from '../../../core/services/user.service';
import { CurriculumService } from '../../../core/services/curriculum.service';
import { PdfService } from '../../../core/services/pdf.service';
import { SchoolClass, User, Subject } from '../../../core/models';

@Component({
  selector: 'app-class-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './class-detail.component.html',
})
export class ClassDetailComponent implements OnInit {
  classId = '';
  schoolClass = signal<SchoolClass | null>(null);
  allTeachers = signal<User[]>([]);
  allStudents = signal<User[]>([]);
  subjects = signal<Subject[]>([]);
  loading = signal(true);

  showTeacherModal = signal(false);
  showStudentModal = signal(false);
  selectedTeacherId = '';
  selectedSubjectId = '';
  selectedStudentIds: string[] = [];

  constructor(
    private route: ActivatedRoute,
    private classService: ClassService,
    private userService: UserService,
    private curriculumService: CurriculumService,
    private pdfService: PdfService
  ) {}

  ngOnInit(): void {
    this.classId = this.route.snapshot.paramMap.get('id')!;
    this.load();
    this.userService.getAll('Teacher').subscribe(t => this.allTeachers.set(t));
    this.userService.getAll('Student').subscribe(s => this.allStudents.set(s));
    this.curriculumService.getSubjects().subscribe(s => this.subjects.set(s));
  }

  load(): void {
    this.loading.set(true);
    this.classService.getById(this.classId).subscribe({
      next: (c) => { this.schoolClass.set(c); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  getTeacherName(teacherId: string): string {
    return this.allTeachers().find(t => t.id === teacherId)?.fullName || teacherId;
  }

  getSubjectName(subjectId: string): string {
    return this.subjects().find(s => s.id === subjectId)?.name || subjectId;
  }

  getStudentName(studentId: string): string {
    return this.allStudents().find(s => s.id === studentId)?.fullName || studentId;
  }

  availableStudents(): User[] {
    const enrolled = this.schoolClass()?.students || [];
    return this.allStudents().filter(s => !enrolled.includes(s.id) && s.isActive);
  }

  assignTeacher(): void {
    this.classService.assignTeacher(this.classId, { teacherId: this.selectedTeacherId, subjectId: this.selectedSubjectId }).subscribe({
      next: () => { this.showTeacherModal.set(false); this.load(); }
    });
  }

  removeTeacher(teacherId: string, subjectId: string): void {
    this.classService.removeTeacher(this.classId, teacherId, subjectId).subscribe(() => this.load());
  }

  enrollStudents(): void {
    this.classService.enrollStudents(this.classId, { studentIds: this.selectedStudentIds }).subscribe({
      next: () => { this.showStudentModal.set(false); this.selectedStudentIds = []; this.load(); }
    });
  }

  removeStudent(studentId: string): void {
    this.classService.removeStudent(this.classId, studentId).subscribe(() => this.load());
  }

  toggleStudentSelection(studentId: string): void {
    const idx = this.selectedStudentIds.indexOf(studentId);
    if (idx >= 0) {
      this.selectedStudentIds.splice(idx, 1);
    } else {
      this.selectedStudentIds.push(studentId);
    }
  }

  downloadFullDiary(): void {
    this.pdfService.downloadFullDiary(this.classId).subscribe(blob => this.pdfService.openBlob(blob));
  }
}
