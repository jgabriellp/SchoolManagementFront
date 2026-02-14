import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PdfService {
  private readonly API = `${environment.apiUrl}/pdf/classes`;

  constructor(private http: HttpClient) {}

  downloadAttendanceSheet(classId: string, month: number, year: number): Observable<Blob> {
    const params = new HttpParams().set('month', month).set('year', year);
    return this.http.get(`${this.API}/${classId}/attendance-sheet`, { params, responseType: 'blob' });
  }

  downloadGradeSheet(classId: string, subjectId: string): Observable<Blob> {
    const params = new HttpParams().set('subjectId', subjectId);
    return this.http.get(`${this.API}/${classId}/grade-sheet`, { params, responseType: 'blob' });
  }

  downloadReports(classId: string, bimester: number): Observable<Blob> {
    const params = new HttpParams().set('bimester', bimester);
    return this.http.get(`${this.API}/${classId}/reports`, { params, responseType: 'blob' });
  }

  downloadFullDiary(classId: string): Observable<Blob> {
    return this.http.get(`${this.API}/${classId}/full-diary`, { responseType: 'blob' });
  }

  openBlob(blob: Blob): void {
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
}
