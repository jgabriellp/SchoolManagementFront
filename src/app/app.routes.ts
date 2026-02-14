import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './layout/layout.component';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'schools',
        canActivate: [roleGuard('SuperAdmin')],
        loadComponent: () => import('./features/schools/school-list/school-list.component').then(m => m.SchoolListComponent)
      },
      {
        path: 'academic-years',
        canActivate: [roleGuard('SuperAdmin', 'Admin')],
        loadComponent: () => import('./features/academic-years/academic-year-list/academic-year-list.component').then(m => m.AcademicYearListComponent)
      },
      {
        path: 'curriculum',
        canActivate: [roleGuard('SuperAdmin', 'Admin', 'Coordinator')],
        loadComponent: () => import('./features/curriculum/curriculum.component').then(m => m.CurriculumComponent)
      },
      {
        path: 'users',
        canActivate: [roleGuard('SuperAdmin', 'Admin', 'Coordinator')],
        loadComponent: () => import('./features/users/user-list/user-list.component').then(m => m.UserListComponent)
      },
      {
        path: 'classes',
        canActivate: [roleGuard('SuperAdmin', 'Admin', 'Coordinator', 'Teacher')],
        loadComponent: () => import('./features/classes/class-list/class-list.component').then(m => m.ClassListComponent)
      },
      {
        path: 'classes/:id',
        canActivate: [roleGuard('SuperAdmin', 'Admin', 'Coordinator', 'Teacher')],
        loadComponent: () => import('./features/classes/class-detail/class-detail.component').then(m => m.ClassDetailComponent)
      },
      {
        path: 'grades',
        canActivate: [roleGuard('SuperAdmin', 'Admin', 'Coordinator', 'Teacher')],
        loadComponent: () => import('./features/grades/grades.component').then(m => m.GradesComponent)
      },
      {
        path: 'attendance',
        canActivate: [roleGuard('SuperAdmin', 'Admin', 'Coordinator', 'Teacher')],
        loadComponent: () => import('./features/attendance/attendance.component').then(m => m.AttendanceComponent)
      },
      {
        path: 'reports',
        canActivate: [roleGuard('SuperAdmin', 'Admin', 'Coordinator', 'Teacher')],
        loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent)
      },
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
