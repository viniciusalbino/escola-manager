# 🎓 Sistema de Gestão Escolar

Sistema completo de gestão escolar desenvolvido com React, TypeScript, tRPC e MySQL. Solução integrada para administração de escolas particulares com interface web moderna e API REST pronta para consumo por aplicativos móveis.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![React](https://img.shields.io/badge/React-19-blue)
![Node](https://img.shields.io/badge/Node-22-green)

## 📋 Índice

- [Funcionalidades](#-funcionalidades)
- [Tecnologias](#-tecnologias)
- [Instalação](#-instalação)
- [Uso](#-uso)
- [API REST](#-api-rest)
- [Consumindo a API em Apps Mobile](#-consumindo-a-api-em-apps-mobile)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Banco de Dados](#-banco-de-dados)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)

## ✨ Funcionalidades

### 🏠 Dashboard
Visão geral com estatísticas em tempo real, incluindo resumo financeiro (mensalidades pagas, pendentes e atrasadas) e estatísticas de alunos (ativos, inativos, formados).

### 👨‍🎓 Gestão de Alunos
Cadastro completo de alunos com informações pessoais, documentos, contatos e controle de status (ativo, inativo, formado, transferido).

### 👪 Pais e Responsáveis
Cadastro de responsáveis com vinculação aos alunos, informações de contato e parentesco.

### 📚 Turmas
Criação e gestão de turmas com definição de série/ano, turno, capacidade e controle de ano letivo.

### 📝 Matrículas
Sistema de vinculação de alunos às turmas com controle de status e histórico.

### 📊 Gestão Acadêmica - Notas
Lançamento de notas por disciplina e bimestre, boletim completo do aluno com cálculo automático de médias.

### 📅 Controle de Frequência
Registro diário de presença com status (Presente, Falta, Atrasado, Justificado) e cálculo automático de taxa de presença.

### 💰 Gestão Financeira
Controle completo de mensalidades com múltiplos status, registro de pagamentos com diversas formas de pagamento e histórico de transações.

### 📈 Relatórios
Análises financeiras detalhadas, estatísticas de alunos, análise de mensalidades por status e visualização de dados consolidados.

### 🔐 Gestão de Usuários
Controle de acesso com roles (admin/user), interface para promover usuários a administrador e gerenciamento de permissões.

## 🛠️ Tecnologias

### Frontend
- **React 19** - Biblioteca JavaScript para interfaces
- **TypeScript** - Superset tipado do JavaScript
- **Tailwind CSS 4** - Framework CSS utility-first
- **tRPC** - Type-safe API communication
- **Wouter** - Roteamento minimalista
- **shadcn/ui** - Componentes UI reutilizáveis
- **Sonner** - Sistema de notificações toast

### Backend
- **Node.js 22** - Runtime JavaScript
- **Express** - Framework web minimalista
- **tRPC 11** - End-to-end typesafe APIs
- **Drizzle ORM** - TypeScript ORM
- **MySQL/TiDB** - Banco de dados relacional
- **Zod** - Validação de schemas TypeScript

### Autenticação
- **Manus OAuth** - Sistema de autenticação integrado
- **JWT** - Tokens seguros para sessões
- **Role-based access control** - Controle de acesso por roles

## 🚀 Instalação

### Pré-requisitos
- Node.js 22.x ou superior
- pnpm (gerenciador de pacotes)
- MySQL 8.x ou superior

### Passo a Passo

1. **Clone o repositório**
```bash
git clone https://github.com/seu-usuario/escola-manager.git
cd escola-manager
```

2. **Instale as dependências**
```bash
pnpm install
```

3. **Configure as variáveis de ambiente**
Crie um arquivo `.env` na raiz do projeto:
```env
DATABASE_URL=mysql://user:password@localhost:3306/escola_manager
JWT_SECRET=seu_secret_jwt_aqui
VITE_APP_TITLE=Sistema de Gestão Escolar
VITE_APP_LOGO=/logo.png
```

4. **Execute as migrações do banco de dados**
```bash
pnpm db:push
```

5. **Popule o banco com dados de exemplo (opcional)**
```bash
npx tsx scripts/seed.ts
```

6. **Inicie o servidor de desenvolvimento**
```bash
pnpm dev
```

O sistema estará disponível em `http://localhost:3000`

## 💻 Uso

### Acesso ao Sistema
1. Acesse `http://localhost:3000`
2. Faça login com sua conta
3. O primeiro usuário é automaticamente promovido a administrador

### Fluxo Básico de Uso
1. **Cadastrar Turmas** - Crie as turmas da escola
2. **Cadastrar Alunos** - Adicione os alunos
3. **Cadastrar Responsáveis** - Registre pais/responsáveis
4. **Criar Matrículas** - Vincule alunos às turmas
5. **Lançar Notas** - Registre as avaliações
6. **Controlar Frequência** - Marque presença diariamente
7. **Gestão Financeira** - Acompanhe mensalidades e pagamentos
8. **Visualizar Relatórios** - Analise dados consolidados

## 🔌 API REST

O sistema expõe uma API REST completa via tRPC que pode ser consumida por aplicativos móveis nativos (iOS, Android, React Native, Flutter, etc.).

### Base URL
```
https://seu-dominio.com/api/trpc
```

### Autenticação

A API utiliza autenticação baseada em sessão com cookies HTTP-only. Para aplicativos móveis, você pode:

1. **Opção 1: WebView com Cookie Sharing**
   - Use uma WebView para fazer login
   - Compartilhe os cookies com as requisições HTTP nativas

2. **Opção 2: Token Bearer (Recomendado para Mobile)**
   - Implemente endpoint de login que retorna JWT
   - Envie o token no header `Authorization: Bearer <token>`

### Endpoints Principais

#### Autenticação
```typescript
// Obter usuário atual
GET /api/trpc/auth.me

// Logout
POST /api/trpc/auth.logout
```

#### Alunos
```typescript
// Listar todos os alunos
GET /api/trpc/students.list

// Obter aluno por ID
GET /api/trpc/students.getById?input={"id":1}

// Criar novo aluno
POST /api/trpc/students.create
Body: {
  "name": "João Silva",
  "birthDate": "2010-01-15",
  "enrollmentNumber": "2025004",
  "cpf": "123.456.789-00",
  "phone": "(11) 98765-4321",
  "email": "joao@example.com",
  "address": "Rua Exemplo, 123",
  "status": "active"
}

// Atualizar aluno
POST /api/trpc/students.update
Body: {
  "id": 1,
  "name": "João Silva Santos",
  "status": "active"
}

// Deletar aluno
POST /api/trpc/students.delete
Body: { "id": 1 }
```

#### Turmas
```typescript
// Listar turmas
GET /api/trpc/classes.list

// Criar turma
POST /api/trpc/classes.create
Body: {
  "name": "1º Ano A",
  "grade": "1º Ano",
  "shift": "morning",
  "year": 2025,
  "capacity": 30,
  "status": "active"
}
```

#### Matrículas
```typescript
// Listar matrículas
GET /api/trpc/enrollments.list

// Criar matrícula
POST /api/trpc/enrollments.create
Body: {
  "studentId": 1,
  "classId": 1,
  "status": "active"
}
```

#### Notas
```typescript
// Obter notas por matrícula
GET /api/trpc/grades.getByEnrollmentId?input={"enrollmentId":1}

// Criar nota
POST /api/trpc/grades.create
Body: {
  "enrollmentId": 1,
  "subjectId": 1,
  "quarter": 1,
  "grade": 85,
  "maxGrade": 100,
  "comments": "Bom desempenho"
}
```

#### Frequência
```typescript
// Obter frequência por matrícula
GET /api/trpc/attendances.getByEnrollmentId?input={"enrollmentId":1}

// Registrar frequência
POST /api/trpc/attendances.create
Body: {
  "enrollmentId": 1,
  "subjectId": 1,
  "date": "2025-01-20",
  "status": "present",
  "comments": ""
}
```

#### Mensalidades
```typescript
// Listar mensalidades
GET /api/trpc/tuitions.list

// Obter mensalidades por aluno
GET /api/trpc/tuitions.getByStudentId?input={"studentId":1}
```

#### Pagamentos
```typescript
// Registrar pagamento
POST /api/trpc/payments.create
Body: {
  "tuitionId": 1,
  "amount": 150000,
  "paymentMethod": "PIX",
  "paymentDate": "2025-01-20",
  "notes": "Pagamento via PIX"
}
```

#### Relatórios
```typescript
// Resumo financeiro
GET /api/trpc/reports.financial

// Estatísticas de alunos
GET /api/trpc/reports.students
```

### Tipos de Dados

#### Student
```typescript
{
  id: number;
  name: string;
  birthDate: Date;
  cpf?: string;
  rg?: string;
  phone?: string;
  email?: string;
  address?: string;
  enrollmentNumber: string;
  status: "active" | "inactive" | "graduated" | "transferred";
  createdAt: Date;
  updatedAt: Date;
}
```

#### Class
```typescript
{
  id: number;
  name: string;
  grade: string;
  shift: "morning" | "afternoon" | "evening" | "fulltime";
  year: number;
  capacity: number;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}
```

#### Grade
```typescript
{
  id: number;
  enrollmentId: number;
  subjectId: number;
  quarter: number; // 1-4
  grade: number; // 0-100
  maxGrade: number; // 100
  comments?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Attendance
```typescript
{
  id: number;
  enrollmentId: number;
  subjectId: number;
  date: Date;
  status: "present" | "absent" | "late" | "excused";
  comments?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

## 📱 Consumindo a API em Apps Mobile

### React Native Example

```typescript
// api/client.ts
import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '../server/routers';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const trpc = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: 'https://seu-dominio.com/api/trpc',
      async headers() {
        const token = await AsyncStorage.getItem('auth_token');
        return {
          authorization: token ? `Bearer ${token}` : '',
        };
      },
    }),
  ],
});

// Uso em componente
import { useEffect, useState } from 'react';
import { trpc } from './api/client';

function StudentsList() {
  const [students, setStudents] = useState([]);
  
  useEffect(() => {
    async function loadStudents() {
      const data = await trpc.students.list.query();
      setStudents(data);
    }
    loadStudents();
  }, []);
  
  return (
    <View>
      {students.map(student => (
        <Text key={student.id}>{student.name}</Text>
      ))}
    </View>
  );
}
```

### Flutter Example

```dart
// api_service.dart
import 'package:http/http.dart' as http;
import 'dart:convert';

class ApiService {
  final String baseUrl = 'https://seu-dominio.com/api/trpc';
  String? authToken;
  
  Future<List<Student>> getStudents() async {
    final response = await http.get(
      Uri.parse('$baseUrl/students.list'),
      headers: {
        'Content-Type': 'application/json',
        if (authToken != null) 'Authorization': 'Bearer $authToken',
      },
    );
    
    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return (data['result']['data'] as List)
          .map((json) => Student.fromJson(json))
          .toList();
    }
    throw Exception('Failed to load students');
  }
  
  Future<void> createStudent(Student student) async {
    final response = await http.post(
      Uri.parse('$baseUrl/students.create'),
      headers: {
        'Content-Type': 'application/json',
        if (authToken != null) 'Authorization': 'Bearer $authToken',
      },
      body: json.encode(student.toJson()),
    );
    
    if (response.statusCode != 200) {
      throw Exception('Failed to create student');
    }
  }
}
```

### Swift (iOS) Example

```swift
// APIService.swift
import Foundation

class APIService {
    let baseURL = "https://seu-dominio.com/api/trpc"
    var authToken: String?
    
    func getStudents() async throws -> [Student] {
        var request = URLRequest(url: URL(string: "\(baseURL)/students.list")!)
        request.httpMethod = "GET"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        if let token = authToken {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        
        let (data, _) = try await URLSession.shared.data(for: request)
        let response = try JSONDecoder().decode(StudentsResponse.self, from: data)
        return response.result.data
    }
    
    func createStudent(_ student: Student) async throws {
        var request = URLRequest(url: URL(string: "\(baseURL)/students.create")!)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        if let token = authToken {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        
        request.httpBody = try JSONEncoder().encode(student)
        let (_, response) = try await URLSession.shared.data(for: request)
        
        guard let httpResponse = response as? HTTPURLResponse,
              httpResponse.statusCode == 200 else {
            throw APIError.requestFailed
        }
    }
}
```

### Kotlin (Android) Example

```kotlin
// ApiService.kt
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.*

interface ApiService {
    @GET("students.list")
    suspend fun getStudents(
        @Header("Authorization") token: String? = null
    ): StudentsResponse
    
    @POST("students.create")
    suspend fun createStudent(
        @Body student: Student,
        @Header("Authorization") token: String? = null
    ): CreateStudentResponse
    
    companion object {
        private const val BASE_URL = "https://seu-dominio.com/api/trpc/"
        
        fun create(): ApiService {
            val retrofit = Retrofit.Builder()
                .baseUrl(BASE_URL)
                .addConverterFactory(GsonConverterFactory.create())
                .build()
            
            return retrofit.create(ApiService::class.java)
        }
    }
}

// Uso em ViewModel
class StudentsViewModel : ViewModel() {
    private val apiService = ApiService.create()
    
    fun loadStudents() {
        viewModelScope.launch {
            try {
                val token = getAuthToken()
                val response = apiService.getStudents("Bearer $token")
                _students.value = response.result.data
            } catch (e: Exception) {
                // Handle error
            }
        }
    }
}
```

## 📁 Estrutura do Projeto

```
escola-manager/
├── client/                 # Frontend React
│   ├── public/            # Arquivos estáticos
│   └── src/
│       ├── components/    # Componentes reutilizáveis
│       ├── pages/         # Páginas da aplicação
│       ├── contexts/      # Contextos React
│       ├── hooks/         # Custom hooks
│       └── lib/           # Utilitários e configurações
├── server/                # Backend Node.js
│   ├── _core/            # Configurações do framework
│   ├── db.ts             # Funções de banco de dados
│   └── routers.ts        # Rotas tRPC
├── drizzle/              # Schema e migrações do banco
│   └── schema.ts         # Definição das tabelas
├── scripts/              # Scripts utilitários
│   └── seed.ts           # Script de seed do banco
└── shared/               # Código compartilhado
    └── const.ts          # Constantes
```

## 🗄️ Banco de Dados

### Tabelas Principais

- **users** - Usuários do sistema
- **students** - Alunos
- **parents** - Pais/Responsáveis
- **student_parents** - Relacionamento aluno-responsável
- **classes** - Turmas
- **enrollments** - Matrículas
- **subjects** - Disciplinas
- **grades** - Notas
- **attendances** - Frequência
- **tuitions** - Mensalidades
- **payments** - Pagamentos

### Diagrama ER

```
users (1) ─────── (N) students
                       │
                       ├─── (N) student_parents (N) ─── parents
                       │
                       └─── (N) enrollments ─── (1) classes
                                 │
                                 ├─── (N) grades ─── (1) subjects
                                 │
                                 ├─── (N) attendances ─── (1) subjects
                                 │
                                 └─── (N) tuitions
                                           │
                                           └─── (N) payments
```

## 🤝 Contribuindo

Contribuições são bem-vindas! Siga estes passos:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👥 Autores

- **Seu Nome** - *Desenvolvimento inicial*

## 🙏 Agradecimentos

- Equipe Manus pela plataforma de desenvolvimento
- Comunidade open source pelas ferramentas incríveis
- Todos os contribuidores do projeto

---

**Desenvolvido com ❤️ para facilitar a gestão escolar**

