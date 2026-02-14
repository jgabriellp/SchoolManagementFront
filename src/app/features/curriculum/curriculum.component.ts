import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CurriculumService } from '../../core/services/curriculum.service';
import { CurriculumArea, Subject, CreateSubjectRequest, CreateCurriculumAreaRequest } from '../../core/models';

@Component({
  selector: 'app-curriculum',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './curriculum.component.html',
})
export class CurriculumComponent implements OnInit {
  areas = signal<CurriculumArea[]>([]);
  subjects = signal<Subject[]>([]);
  loading = signal(true);

  showAreaModal = signal(false);
  showSubjectModal = signal(false);
  editingArea = signal<CurriculumArea | null>(null);
  editingSubject = signal<Subject | null>(null);

  areaForm: CreateCurriculumAreaRequest = { name: '', displayOrder: 0 };
  subjectForm: CreateSubjectRequest = { name: '', curriculumAreaId: '', annualWorkloadHours: 0, displayOrder: 0 };

  constructor(private service: CurriculumService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.service.getAreas().subscribe(areas => {
      this.areas.set(areas);
      this.service.getSubjects().subscribe(subjects => {
        this.subjects.set(subjects);
        this.loading.set(false);
      });
    });
  }

  getSubjectsForArea(areaId: string): Subject[] {
    return this.subjects().filter(s => s.curriculumAreaId === areaId);
  }

  openCreateArea(): void {
    this.editingArea.set(null);
    this.areaForm = { name: '', displayOrder: 0 };
    this.showAreaModal.set(true);
  }

  openEditArea(area: CurriculumArea): void {
    this.editingArea.set(area);
    this.areaForm = { name: area.name, displayOrder: area.displayOrder };
    this.showAreaModal.set(true);
  }

  saveArea(): void {
    const editing = this.editingArea();
    const obs$ = editing ? this.service.updateArea(editing.id, this.areaForm) : this.service.createArea(this.areaForm);
    obs$.subscribe({ next: () => { this.showAreaModal.set(false); this.load(); } });
  }

  openCreateSubject(areaId: string): void {
    this.editingSubject.set(null);
    this.subjectForm = { name: '', curriculumAreaId: areaId, annualWorkloadHours: 0, displayOrder: 0 };
    this.showSubjectModal.set(true);
  }

  openEditSubject(subject: Subject): void {
    this.editingSubject.set(subject);
    this.subjectForm = { name: subject.name, curriculumAreaId: subject.curriculumAreaId, annualWorkloadHours: subject.annualWorkloadHours, displayOrder: subject.displayOrder };
    this.showSubjectModal.set(true);
  }

  saveSubject(): void {
    const editing = this.editingSubject();
    const obs$ = editing ? this.service.updateSubject(editing.id, this.subjectForm) : this.service.createSubject(this.subjectForm);
    obs$.subscribe({ next: () => { this.showSubjectModal.set(false); this.load(); } });
  }
}
