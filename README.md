# School Management API

API para gerenciamento escolar multi-tenant construida com ASP.NET Core 8.0 e MongoDB.

## Stack

- **ASP.NET Core 8.0**
- **MongoDB** (multi-tenant - um banco por escola)
- **JWT** para autenticacao/autorizacao
- **QuestPDF** para geracao de PDFs
- **Swagger/OpenAPI** para documentacao interativa

## Estrutura do Projeto

```
SchoolManagementApi/
├── Controllers/              # Endpoints HTTP
├── DTOs/                     # Data Transfer Objects (por feature)
├── Models/                   # Entidades de dominio
│   ├── Admin/                # SuperAdminUser, School, GradingConfiguration, UserSchoolMapping
│   ├── Tenant/               # User, Class, Subject, Grade, Attendance, Report, AcademicYear
│   └── Enums/                # UserRole, AttendanceStatus, Bimester, ClassType
├── Services/                 # Camada de logica de negocio
├── Repositories/             # Camada de acesso a dados
│   ├── Admin/                # Repositorios do banco admin
│   ├── Tenant/               # Repositorios por escola
│   └── Interfaces/           # Contratos dos repositorios
├── Infrastructure/           # Concerns transversais
│   ├── Auth/                 # JWT, Password Hashing, Tenant Context
│   ├── Middleware/           # Exception handling, Tenant resolution
│   └── MongoDb/              # Configuracao do banco
├── Configuration/            # Classes de settings
├── Extensions/               # Setup de injecao de dependencia
├── Filters/                  # Filtros de autorizacao
├── Program.cs                # Startup da aplicacao
├── appsettings.json          # Configuracao
└── Dockerfile                # Containerizacao Docker
```

## Como Rodar

### Pre-requisitos

- **.NET 8.0 SDK** ou superior
- **MongoDB** rodando na porta 27017

### 1. Subir o MongoDB

```bash
# Via Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Ou usar MongoDB Community instalado localmente
mongod
```

### 2. Rodar a API

```bash
cd SchoolManagementApi
dotnet run
```

### 3. Acessar

- **Swagger UI**: http://localhost:5161/swagger
- **Health Check**: http://localhost:5161/health

### Via Docker

```bash
docker build -t school-management-api .
docker run -d -p 8080:8080 -e "MongoDb__ConnectionString=mongodb://host.docker.internal:27017" --name school-api school-management-api
# Acessar: http://localhost:8080/swagger
```

### Via Visual Studio

1. Abrir `SchoolManagementApi.sln`
2. Selecionar perfil "http" ou "https"
3. Pressionar F5

---

## Arquitetura Multi-Tenant

O sistema usa **um banco admin** (`school_admin`) e **um banco separado por escola** (`school_{slug}_{hash}`).

- **Banco admin**: colecoes `schools`, `super_admins` e `user_school_mappings`
- **Banco tenant** (por escola): colecoes `users`, `academic_years`, `classes`, `curriculum_areas`, `subjects`, `grade_records`, `attendance_records`, `development_reports`

### Resolucao do Tenant

Toda request que **nao** seja para `/api/auth/super-admin`, `/api/auth/login`, `/api/schools`, `/swagger` ou `/health` passa pelo middleware de resolucao de tenant. O middleware busca o `school_id` nesta ordem:

1. **Claim `school_id` no JWT** (principal - quando autenticado como usuario de uma escola)
2. **Header `X-School-Id`** (fallback - usado durante o login da escola)

> **IMPORTANTE:** Se nenhum dos dois for fornecido, endpoints que dependem de tenant retornarao:
> ```json
> { "success": false, "message": "Tenant not resolved. DatabaseName is not set.", "errors": null }
> ```

---

## Roles e Permissoes

| Role            | Acesso                                                        |
|-----------------|---------------------------------------------------------------|
| **SuperAdmin**  | Gerencia escolas (`/api/schools`). Nao pertence a nenhuma escola. |
| **Admin**       | Tudo dentro da escola (usuarios, turmas, curriculo, ano letivo) |
| **Coordinator** | Usuarios (leitura), turmas, notas, frequencia, relatorios      |
| **Teacher**     | Notas, frequencia, relatorios (das suas turmas)               |
| **Student**     | Consulta (a ser implementado no frontend)                     |

> **Nota:** O token do SuperAdmin **nao** contem `school_id`. Para acessar endpoints de tenant, o SuperAdmin deve enviar o header `X-School-Id`.

---

## Formato padrao de resposta (ApiResponse)

Todas as respostas seguem este envelope:

```json
{
  "success": true,
  "message": "Success",
  "data": { },
  "errors": null
}
```

Em caso de erro:

```json
{
  "success": false,
  "message": "Descricao do erro",
  "data": null,
  "errors": ["detalhe 1", "detalhe 2"]
}
```

---

## Fluxo Completo de Uso (passo a passo)

### Passo 1 - Login como SuperAdmin

O SuperAdmin e criado automaticamente no primeiro startup.

**Credenciais padrao:**
- Email: `admin@schoolmanagement.com`
- Senha: `Admin@123456`

```
POST /api/auth/super-admin/login
```

**Request:**
```json
{
  "email": "admin@schoolmanagement.com",
  "password": "Admin@123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "a1b2c3d4-e5f6-...",
    "expiresAt": "2026-02-14T13:00:00Z",
    "user": {
      "id": "65a1b2c3d4e5f6a7b8c9d0e1",
      "fullName": "Super Admin",
      "email": "admin@schoolmanagement.com",
      "role": "SuperAdmin",
      "schoolId": null,
      "schoolSlug": null
    }
  },
  "errors": null
}
```

### Passo 2 - Criar uma escola (como SuperAdmin)

> **IMPORTANTE:** Ao criar a escola, o Admin inicial e criado automaticamente no banco da escola.
> Voce **nao** precisa (e nao consegue) criar o Admin por `/api/users` separadamente.

```
POST /api/schools
Authorization: Bearer {token-do-superadmin}
```

**Request:**
```json
{
  "name": "Escola Teste",
  "cnpj": "12345678000199",
  "email": "contato@escolateste.com",
  "phone": "79988120322",
  "city": "Aracaju",
  "state": "SE",
  "adminEmail": "admin@escolateste.com",
  "adminPassword": "123456",
  "adminFullName": "Admin Escola Teste"
}
```

**Response:**
```json
{
  "success": true,
  "message": "School created successfully.",
  "data": {
    "id": "65b2c3d4e5f6a7b8c9d0e1f2",
    "name": "Escola Teste",
    "slug": "escola-teste",
    "cnpj": "12345678000199",
    "email": "contato@escolateste.com",
    "phone": "79988120322",
    "city": "Aracaju",
    "state": "SE",
    "isActive": true,
    "plan": "",
    "createdAt": "2026-02-14T12:00:00Z"
  },
  "errors": null
}
```

> O mapeamento email → escola do admin e criado automaticamente. O login funciona sem precisar do `id` da escola.

### Passo 3 - Login como Admin da escola

```
POST /api/auth/login
```

> O header `X-School-Id` e **opcional**. Se omitido, o backend resolve a escola automaticamente a partir do email usando a colecao `user_school_mappings` do banco admin. Se fornecido, e usado diretamente (retrocompativel).

**Request:**
```json
{
  "email": "admin@escolateste.com",
  "password": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "f1e2d3c4-b5a6-...",
    "expiresAt": "2026-02-14T13:00:00Z",
    "user": {
      "id": "65c3d4e5f6a7b8c9d0e1f2a3",
      "fullName": "Admin Escola Teste",
      "email": "admin@escolateste.com",
      "role": "Admin",
      "schoolId": "65b2c3d4e5f6a7b8c9d0e1f2",
      "schoolSlug": "escola-teste"
    }
  },
  "errors": null
}
```

> **A partir daqui, use o `accessToken` do Admin da escola em todas as requests.**
> O JWT ja contem `school_id`, entao o tenant e resolvido automaticamente.

### Passo 4 - Criar ano letivo

```
POST /api/academic-years
Authorization: Bearer {token-do-admin-da-escola}
```

**Request:**
```json
{
  "year": 2026,
  "totalSchoolDays": 200,
  "startDate": "2026-02-02",
  "endDate": "2026-12-15"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Academic year created.",
  "data": {
    "id": "65d4e5f6a7b8c9d0e1f2a3b4",
    "year": 2026,
    "totalSchoolDays": 200,
    "startDate": "2026-02-02T00:00:00Z",
    "endDate": "2026-12-15T00:00:00Z",
    "isActive": false
  },
  "errors": null
}
```

Ativar o ano letivo:
```
PATCH /api/academic-years/{id}/set-active
Authorization: Bearer {token-do-admin-da-escola}
```

### Passo 5 - Criar areas curriculares e disciplinas

**Criar area curricular:**
```
POST /api/curriculum/areas
Authorization: Bearer {token-do-admin-da-escola}
```

**Request:**
```json
{
  "name": "Linguagens",
  "displayOrder": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Curriculum area created.",
  "data": {
    "id": "65e5f6a7b8c9d0e1f2a3b4c5",
    "name": "Linguagens",
    "displayOrder": 1,
    "isActive": true
  },
  "errors": null
}
```

**Criar disciplina:**
```
POST /api/curriculum/subjects
Authorization: Bearer {token-do-admin-da-escola}
```

**Request:**
```json
{
  "name": "Matematica",
  "curriculumAreaId": "65e5f6a7b8c9d0e1f2a3b4c5",
  "annualWorkloadHours": 120,
  "displayOrder": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Subject created.",
  "data": {
    "id": "65f6a7b8c9d0e1f2a3b4c5d6",
    "name": "Matematica",
    "curriculumAreaId": "65e5f6a7b8c9d0e1f2a3b4c5",
    "curriculumAreaName": "Linguagens",
    "annualWorkloadHours": 120,
    "displayOrder": 1,
    "isActive": true
  },
  "errors": null
}
```

### Passo 6 - Criar usuarios (professores e alunos)

```
POST /api/users
Authorization: Bearer {token-do-admin-da-escola}
```

**Criar professor:**
```json
{
  "fullName": "Prof. Maria Silva",
  "email": "maria@escolateste.com",
  "password": "123456",
  "role": "Teacher",
  "cpf": "12345678901",
  "phone": "79988001122",
  "dateOfBirth": "1985-03-15"
}
```

**Criar aluno:**
```json
{
  "fullName": "Joao Pedro Santos",
  "email": "joao@escolateste.com",
  "password": "123456",
  "role": "Student",
  "cpf": "98765432100",
  "phone": "79988003344",
  "dateOfBirth": "2015-06-20",
  "registrationNumber": "2026001",
  "parentName": "Carlos Santos"
}
```

**Response (ambos):**
```json
{
  "success": true,
  "message": "User created successfully.",
  "data": {
    "id": "66a7b8c9d0e1f2a3b4c5d6e7",
    "fullName": "Prof. Maria Silva",
    "email": "maria@escolateste.com",
    "role": "Teacher",
    "cpf": "12345678901",
    "phone": "79988001122",
    "dateOfBirth": "1985-03-15T00:00:00Z",
    "registrationNumber": null,
    "parentName": null,
    "isActive": true,
    "createdAt": "2026-02-14T12:00:00Z"
  },
  "errors": null
}
```

**Roles disponiveis:** `Admin`, `Coordinator`, `Teacher`, `Student`

### Passo 7 - Criar turma e vincular professor/alunos

**Criar turma:**
```
POST /api/classes
Authorization: Bearer {token-do-admin-da-escola}
```

```json
{
  "name": "5A",
  "type": "Fundamental",
  "academicYearId": "65d4e5f6a7b8c9d0e1f2a3b4",
  "gradeLevel": "5o Ano",
  "shift": "Matutino"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Class created.",
  "data": {
    "id": "66b8c9d0e1f2a3b4c5d6e7f8",
    "name": "5A",
    "type": "Fundamental",
    "academicYearId": "65d4e5f6a7b8c9d0e1f2a3b4",
    "gradeLevel": "5o Ano",
    "shift": "Matutino",
    "teacherAssignments": [],
    "students": [],
    "createdAt": "2026-02-14T12:00:00Z"
  },
  "errors": null
}
```

**Vincular professor a disciplina na turma:**
```
POST /api/classes/{classId}/teachers
Authorization: Bearer {token-do-admin-da-escola}
```

```json
{
  "teacherId": "66a7b8c9d0e1f2a3b4c5d6e7",
  "subjectId": "65f6a7b8c9d0e1f2a3b4c5d6"
}
```

**Matricular alunos na turma:**
```
POST /api/classes/{classId}/students
Authorization: Bearer {token-do-admin-da-escola}
```

```json
{
  "studentIds": ["66c9d0e1f2a3b4c5d6e7f8a9", "66d0e1f2a3b4c5d6e7f8a9b0"]
}
```

**Remover professor:**
```
DELETE /api/classes/{classId}/teachers?teacherId={id}&subjectId={id}
Authorization: Bearer {token-do-admin-da-escola}
```

**Remover aluno:**
```
DELETE /api/classes/{classId}/students/{studentId}
Authorization: Bearer {token-do-admin-da-escola}
```

### Passo 8 - Lancar notas

```
POST /api/classes/{classId}/grades?subjectId={subjectId}
Authorization: Bearer {token-do-professor-ou-admin}
```

**Request:**
```json
{
  "entries": [
    {
      "studentId": "66c9d0e1f2a3b4c5d6e7f8a9",
      "unitGrades": { "1": 8.5, "2": 7.0, "3": 9.0 },
      "recoveryGrade": null
    },
    {
      "studentId": "66d0e1f2a3b4c5d6e7f8a9b0",
      "unitGrades": { "1": 6.0, "2": 5.5 },
      "recoveryGrade": null
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Grades recorded and averages calculated.",
  "errors": null
}
```

**Consultar grade de notas:**
```
GET /api/classes/{classId}/grades?subjectId={subjectId}
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "classId": "66b8c9d0e1f2a3b4c5d6e7f8",
    "className": "5A",
    "subjectId": "65f6a7b8c9d0e1f2a3b4c5d6",
    "subjectName": "Matematica",
    "unitsPerSemester": 3,
    "totalUnits": 6,
    "students": [
      {
        "studentId": "66c9d0e1f2a3b4c5d6e7f8a9",
        "studentName": "Joao Pedro Santos",
        "registrationNumber": "2026001",
        "unitGrades": { "1": 8.5, "2": 7.0, "3": 9.0 },
        "semester1Average": 8.17,
        "semester2Average": null,
        "annualAverage": null,
        "recoveryGrade": null,
        "finalGrade": null
      }
    ]
  },
  "errors": null
}
```

**Logica de calculo de medias:**
- `semester1Average` = media das unidades 1 ate `unitsPerSemester`
- `semester2Average` = media das unidades (`unitsPerSemester` + 1) ate `totalUnits`
- `annualAverage` = (`semester1Average` + `semester2Average`) / 2
- `finalGrade` = max(`annualAverage`, `recoveryGrade`) se houver recuperacao

### Passo 9 - Registrar frequencia

```
POST /api/classes/{classId}/attendance
Authorization: Bearer {token-do-professor-ou-admin}
```

**Request:**
```json
{
  "day": 14,
  "month": 2,
  "year": 2026,
  "entries": [
    { "studentId": "66c9d0e1f2a3b4c5d6e7f8a9", "status": "Present" },
    { "studentId": "66d0e1f2a3b4c5d6e7f8a9b0", "status": "Absent" }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Attendance recorded.",
  "errors": null
}
```

**Consultar grid mensal:**
```
GET /api/classes/{classId}/attendance?month=2&year=2026
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "classId": "66b8c9d0e1f2a3b4c5d6e7f8",
    "className": "5A",
    "month": 2,
    "year": 2026,
    "students": [
      {
        "studentId": "66c9d0e1f2a3b4c5d6e7f8a9",
        "studentName": "Joao Pedro Santos",
        "registrationNumber": "2026001",
        "days": { "10": "Present", "11": "Present", "14": "Present" },
        "totalPresences": 3,
        "totalAbsences": 0,
        "totalJustified": 0
      }
    ]
  },
  "errors": null
}
```

**Consultar resumo anual:**
```
GET /api/classes/{classId}/attendance/annual-summary?year=2026
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "studentId": "66c9d0e1f2a3b4c5d6e7f8a9",
      "studentName": "Joao Pedro Santos",
      "totalAbsences": 5,
      "totalPresences": 95,
      "totalJustified": 2,
      "totalSchoolDays": 200,
      "attendancePercentage": 97.5
    }
  ],
  "errors": null
}
```

**Status de frequencia:** `Present`, `Absent`, `Justified`

### Passo 10 - Relatorios de desenvolvimento

**Criar/atualizar relatorio:**
```
POST /api/classes/{classId}/reports
Authorization: Bearer {token-do-professor-ou-admin}
```

**Request:**
```json
{
  "studentId": "66c9d0e1f2a3b4c5d6e7f8a9",
  "bimester": 1,
  "reportText": "O aluno demonstrou excelente desempenho em todas as atividades propostas."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Report saved.",
  "data": {
    "id": "66e1f2a3b4c5d6e7f8a9b0c1",
    "studentId": "66c9d0e1f2a3b4c5d6e7f8a9",
    "studentName": "Joao Pedro Santos",
    "classId": "66b8c9d0e1f2a3b4c5d6e7f8",
    "className": "5A",
    "bimester": "First",
    "reportText": "O aluno demonstrou excelente desempenho em todas as atividades propostas.",
    "signatures": [],
    "createdAt": "2026-02-14T12:00:00Z",
    "updatedAt": "2026-02-14T12:00:00Z"
  },
  "errors": null
}
```

**Listar relatorios por bimestre:**
```
GET /api/classes/{classId}/reports?bimester=1
Authorization: Bearer {token}
```

**Assinar relatorio:**
```
POST /api/classes/{classId}/reports/{reportId}/sign
Authorization: Bearer {token}
```

**Bimestres:** `1` (First), `2` (Second), `3` (Third), `4` (Fourth)

### Passo 11 - Gerar PDFs

Todos retornam arquivo PDF binario (`Content-Type: application/pdf`).

```
GET /api/pdf/classes/{classId}/attendance-sheet?month=2&year=2026
GET /api/pdf/classes/{classId}/grade-sheet?subjectId={subjectId}
GET /api/pdf/classes/{classId}/reports?bimester=1
GET /api/pdf/classes/{classId}/full-diary?month=2&year=2026&subjectId={subjectId}&bimester=1
Authorization: Bearer {token}
```

> O `full-diary` aceita `subjectId` e `bimester` como opcionais. Se omitidos, as respectivas secoes nao sao incluidas no PDF.

---

## Referencia completa de endpoints

### Autenticacao (`/api/auth`)

| Metodo | Rota                    | Auth | Headers extras          | Descricao                              |
|--------|-------------------------|------|-------------------------|----------------------------------------|
| POST   | `/super-admin/login`    | Nao  | -                       | Login do SuperAdmin                    |
| POST   | `/login`                | Nao  | `X-School-Id` (opcional)| Login de usuario da escola             |
| POST   | `/refresh`              | Nao  | -                       | Renovar access token                   |
| GET    | `/me`                   | Sim  | -                       | Dados do usuario autenticado           |

> `X-School-Id` e **opcional** no login da escola. Se omitido, a escola e resolvida automaticamente pelo email via `user_school_mappings`.

### Escolas (`/api/schools`) - SuperAdmin

| Metodo | Rota                    | Descricao                    |
|--------|-------------------------|------------------------------|
| GET    | `/`                     | Listar todas as escolas      |
| GET    | `/{id}`                 | Buscar escola por ID         |
| POST   | `/`                     | Criar nova escola + admin    |
| PUT    | `/{id}`                 | Atualizar escola             |
| PATCH  | `/{id}/toggle-active`   | Ativar/desativar escola      |

### Usuarios (`/api/users`) - Requer tenant

| Metodo | Rota                    | Role             | Descricao                          |
|--------|-------------------------|------------------|------------------------------------|
| GET    | `/`                     | Admin/Coordinator| Listar usuarios (filtro: `?role=`) |
| GET    | `/{id}`                 | Admin/Coordinator| Buscar usuario por ID              |
| POST   | `/`                     | Admin            | Criar usuario                      |
| PUT    | `/{id}`                 | Admin            | Atualizar usuario                  |
| PATCH  | `/{id}/toggle-active`   | Admin            | Ativar/desativar usuario           |

**Update user (campos opcionais):**
```json
{
  "fullName": "Novo Nome",
  "phone": "79988009900",
  "dateOfBirth": "1985-03-15",
  "parentName": "Novo Nome do Pai",
  "isActive": true
}
```

### Ano Letivo (`/api/academic-years`) - Requer tenant

| Metodo | Rota                    | Role  | Descricao                      |
|--------|-------------------------|-------|--------------------------------|
| GET    | `/`                     | Todos | Listar anos letivos            |
| GET    | `/{id}`                 | Todos | Buscar ano letivo por ID       |
| POST   | `/`                     | Admin | Criar ano letivo               |
| PUT    | `/{id}`                 | Admin | Atualizar ano letivo           |
| PATCH  | `/{id}/set-active`      | Admin | Definir como ano ativo         |

### Curriculo (`/api/curriculum`) - Requer tenant

| Metodo | Rota                | Role              | Descricao                              |
|--------|---------------------|-------------------|----------------------------------------|
| GET    | `/areas`            | Todos             | Listar areas curriculares              |
| POST   | `/areas`            | Admin/Coordinator | Criar area curricular                  |
| PUT    | `/areas/{id}`       | Admin/Coordinator | Atualizar area curricular              |
| GET    | `/subjects`         | Todos             | Listar disciplinas (`?curriculumAreaId=`) |
| POST   | `/subjects`         | Admin/Coordinator | Criar disciplina                       |
| PUT    | `/subjects/{id}`    | Admin/Coordinator | Atualizar disciplina                   |

### Turmas (`/api/classes`) - Requer tenant

| Metodo | Rota                              | Role              | Descricao                              |
|--------|-----------------------------------|-------------------|----------------------------------------|
| GET    | `/`                               | Todos             | Listar turmas (`?academicYearId=`)     |
| GET    | `/{id}`                           | Todos             | Detalhes da turma                      |
| POST   | `/`                               | Admin/Coordinator | Criar turma                            |
| POST   | `/{id}/teachers`                  | Admin/Coordinator | Vincular professor + disciplina        |
| DELETE | `/{id}/teachers`                  | Admin/Coordinator | Remover vinculo (`?teacherId=&subjectId=`) |
| POST   | `/{id}/students`                  | Admin/Coordinator | Matricular alunos                      |
| DELETE | `/{id}/students/{studentId}`      | Admin/Coordinator | Remover aluno da turma                 |

### Notas (`/api/classes/{classId}/grades`) - Requer tenant

| Metodo | Rota               | Role                          | Descricao                           |
|--------|--------------------|---------------------------------|-------------------------------------|
| GET    | `/?subjectId=`     | Admin/Coordinator/Teacher     | Grade de notas por disciplina       |
| POST   | `/?subjectId=`     | Admin/Coordinator/Teacher     | Lancar/atualizar notas              |

### Frequencia (`/api/classes/{classId}/attendance`) - Requer tenant

| Metodo | Rota                          | Role                          | Descricao                           |
|--------|-------------------------------|-------------------------------|--------------------------------------|
| GET    | `/?month=&year=`              | Admin/Coordinator/Teacher     | Grid mensal de frequencia            |
| POST   | `/`                           | Admin/Coordinator/Teacher     | Registrar chamada diaria             |
| GET    | `/annual-summary?year=`       | Admin/Coordinator/Teacher     | Resumo anual de presenca             |

### Relatorios (`/api/classes/{classId}/reports`) - Requer tenant

| Metodo | Rota                   | Role                          | Descricao                           |
|--------|------------------------|-------------------------------|--------------------------------------|
| GET    | `/?bimester=`          | Admin/Coordinator/Teacher     | Listar relatorios do bimestre        |
| POST   | `/`                    | Admin/Coordinator/Teacher     | Criar/atualizar relatorio            |
| POST   | `/{reportId}/sign`     | Admin/Coordinator/Teacher     | Assinar relatorio                    |

### PDFs (`/api/pdf`) - Requer tenant

| Metodo | Rota                                   | Role                          | Descricao               |
|--------|----------------------------------------|-------------------------------|--------------------------|
| GET    | `/classes/{classId}/attendance-sheet`   | Admin/Coordinator/Teacher     | PDF frequencia (`?month=&year=`) |
| GET    | `/classes/{classId}/grade-sheet`        | Admin/Coordinator/Teacher     | PDF notas (`?subjectId=`) |
| GET    | `/classes/{classId}/reports`            | Admin/Coordinator/Teacher     | PDF relatorios (`?bimester=`) |
| GET    | `/classes/{classId}/full-diary`         | Admin/Coordinator/Teacher     | PDF diario completo      |

---

## Autenticacao (JWT)

### Fluxo

1. **Login**: `POST /api/auth/login` com email/senha (header `X-School-Id` opcional — a escola e resolvida automaticamente pelo email)
2. **Receber tokens**: access token JWT (60min) + refresh token (30 dias)
3. **Usar API**: enviar `Authorization: Bearer {accessToken}` em todas as requests
4. **Renovar**: `POST /api/auth/refresh` quando o access token expirar

### Claims do JWT

**SuperAdmin:**
| Claim   | Descricao       |
|---------|-----------------|
| `sub`   | ID do usuario   |
| `email` | Email           |
| `role`  | `SuperAdmin`    |

**Usuarios de escola:**
| Claim         | Descricao                  |
|---------------|----------------------------|
| `sub`         | ID do usuario              |
| `email`       | Email                      |
| `role`        | Admin/Coordinator/Teacher/Student |
| `school_id`   | ID da escola               |
| `school_slug` | Slug da escola             |

### Refresh token

```
POST /api/auth/refresh
```

**Request:**
```json
{
  "refreshToken": "a1b2c3d4-e5f6-..."
}
```

**Response:** mesmo formato do login.

---

## Modelos de Dominio

### Escola (banco admin)
```
School {
  id, name, slug, cnpj, email, phone, city, state,
  databaseName, isActive, plan,
  gradingConfig: { totalUnits, unitsPerSemester, minimumPassingGrade },
  createdAt, updatedAt
}
```

### Mapeamento Email-Escola (banco admin)
```
UserSchoolMapping {
  id, email (unique), schoolId
}
```

> Criado automaticamente ao criar uma escola (admin da escola) ou ao criar um usuario via `/api/users`. Permite que o login resolva a escola pelo email sem necessidade do header `X-School-Id`.

### Usuario (banco tenant)
```
User {
  id, fullName, email, passwordHash, role,
  cpf, phone, dateOfBirth,
  registrationNumber (alunos), parentName (alunos),
  isActive, refreshToken, refreshTokenExpiryTime,
  createdAt, updatedAt
}
```

### Turma
```
Class {
  id, name, type (Infantil/Fundamental),
  academicYearId, gradeLevel, shift,
  teacherAssignments: [{ teacherId, subjectId }],
  studentIds: [objectId],
  createdAt, updatedAt
}
```

### Registro de Notas
```
GradeRecord {
  id, studentId, classId, subjectId, academicYearId,
  unitGrades: { "1": 8.5, "2": 7.0, ... },
  semester1Average, semester2Average, annualAverage,
  recoveryGrade, finalGrade,
  updatedAt
}
```

### Registro de Frequencia
```
AttendanceRecord {
  id, studentId, classId, month, year,
  days: { "1": "Present", "2": "Absent", ... },
  updatedAt
}
```

### Relatorio de Desenvolvimento
```
DevelopmentReport {
  id, studentId, classId, academicYearId,
  bimester (1-4), reportText,
  signatures: [{ signedBy, role, signedAt }],
  createdAt, updatedAt
}
```

### Enums

- **UserRole**: `SuperAdmin`, `Admin`, `Coordinator`, `Teacher`, `Student`
- **AttendanceStatus**: `Present`, `Absent`, `Justified`
- **Bimester**: `1` (First), `2` (Second), `3` (Third), `4` (Fourth)
- **ClassType**: `Infantil`, `Fundamental`

---

## Configuracao

### appsettings.json

```json
{
  "MongoDb": {
    "ConnectionString": "mongodb://localhost:27017",
    "AdminDatabaseName": "school_admin"
  },
  "Jwt": {
    "Secret": "YourSuperSecretKeyThatIsAtLeast32CharactersLong!",
    "Issuer": "SchoolManagementApi",
    "Audience": "SchoolManagementApp",
    "AccessTokenExpirationMinutes": 60,
    "RefreshTokenExpirationDays": 30
  },
  "SuperAdmin": {
    "DefaultEmail": "admin@schoolmanagement.com",
    "DefaultPassword": "Admin@123456"
  },
  "AllowedOrigins": ["http://localhost:4200"]
}
```

### CORS

Configurado para `http://localhost:4200` por padrao. Para alterar, edite `AllowedOrigins` no `appsettings.json`.
