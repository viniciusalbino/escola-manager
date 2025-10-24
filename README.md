# Sistema de Gestão Escolar

Sistema completo de gestão escolar desenvolvido com React, TypeScript, tRPC e MySQL, oferecendo uma solução integrada para administração de escolas particulares.

## 🎯 Funcionalidades

### 1. Dashboard
- Visão geral com estatísticas em tempo real
- Resumo financeiro (mensalidades pagas, pendentes e atrasadas)
- Estatísticas de alunos (ativos, inativos, formados)
- Cards informativos com métricas principais

### 2. Gestão de Alunos
- Cadastro completo de alunos (nome, CPF, RG, data de nascimento, contatos)
- Número de matrícula único
- Controle de status (ativo, inativo, formado, transferido)
- Edição e exclusão de registros

### 3. Pais e Responsáveis
- Cadastro de responsáveis
- Vinculação com alunos
- Informações de contato e parentesco
- Gestão de responsáveis primários e secundários

### 4. Turmas
- Criação e gestão de turmas
- Definição de série/ano, turno e capacidade
- Controle de ano letivo
- Status de turmas (ativa/inativa)

### 5. Matrículas
- Vinculação de alunos às turmas
- Controle de status de matrícula
- Histórico de matrículas por aluno
- Data de matrícula automática

### 6. Gestão Acadêmica - Notas
- Lançamento de notas por disciplina e bimestre
- Boletim completo do aluno
- Cálculo automático de médias
- Visualização por disciplina
- Sistema de notas de 0 a 100

### 7. Controle de Frequência
- Registro diário de presença
- Status: Presente, Falta, Atrasado, Justificado
- Cálculo automático de taxa de presença
- Histórico completo por aluno e disciplina
- Observações por registro

### 8. Gestão Financeira
- Controle de mensalidades
- Status: Pendente, Pago, Atrasado, Cancelado
- Registro de pagamentos com múltiplas formas
- Histórico de transações
- Cálculo de descontos e multas

### 9. Relatórios
- Resumo financeiro detalhado
- Estatísticas de alunos
- Análise de mensalidades por status
- Taxa de pagamento e inadimplência
- Visualização de dados consolidados

## 🎨 Design

O sistema utiliza uma paleta de cores escolares serenas:
- **Azul marinho** (#1E3A5F) - Profissionalismo e confiança
- **Verde suave** (#4CAF50) - Crescimento e educação
- **Azul claro** (#5B9BD5) - Calma e serenidade
- Interface limpa e moderna
- Design responsivo para desktop e mobile

## 🛠️ Tecnologias

### Frontend
- React 19
- TypeScript
- Tailwind CSS 4
- tRPC para comunicação type-safe
- Wouter para roteamento
- shadcn/ui para componentes
- Sonner para notificações

### Backend
- Node.js
- Express
- tRPC 11
- Drizzle ORM
- MySQL/TiDB

### Autenticação
- Manus OAuth integrado
- Controle de acesso por roles (admin/user)
- Sessões seguras com JWT

## 📊 Banco de Dados

O sistema possui 11 tabelas principais:
- `users` - Usuários do sistema
- `students` - Alunos
- `parents` - Pais/Responsáveis
- `student_parents` - Relacionamento aluno-responsável
- `classes` - Turmas
- `enrollments` - Matrículas
- `subjects` - Disciplinas
- `grades` - Notas
- `attendances` - Frequência
- `tuitions` - Mensalidades
- `payments` - Pagamentos

## 🚀 Como Usar

### Acesso ao Sistema
1. Faça login com sua conta Manus
2. O primeiro usuário (owner) é automaticamente admin

### Dados de Exemplo
O sistema já vem com dados de exemplo:
- 3 alunos cadastrados
- 4 responsáveis
- 3 turmas
- 6 disciplinas
- Matrículas, notas e frequências de exemplo
- Mensalidades com diferentes status

### Fluxo Básico
1. **Cadastrar Turmas** - Crie as turmas da escola
2. **Cadastrar Alunos** - Adicione os alunos
3. **Cadastrar Responsáveis** - Registre pais/responsáveis
4. **Criar Matrículas** - Vincule alunos às turmas
5. **Lançar Notas** - Registre as avaliações
6. **Controlar Frequência** - Marque presença diariamente
7. **Gestão Financeira** - Acompanhe mensalidades e pagamentos
8. **Visualizar Relatórios** - Analise dados consolidados

## 📱 API REST

O backend expõe uma API REST completa via tRPC com endpoints para:
- CRUD de todas as entidades
- Consultas relacionadas (ex: notas por matrícula)
- Relatórios e estatísticas
- Validação automática de dados

### Exemplo de Uso da API
```typescript
// Listar alunos
const students = await trpc.students.list.useQuery();

// Criar novo aluno
const newStudent = await trpc.students.create.useMutation({
  name: "João Silva",
  birthDate: new Date("2010-01-15"),
  enrollmentNumber: "2025004",
  status: "active"
});

// Buscar notas de um aluno
const grades = await trpc.grades.getByEnrollmentId.useQuery({
  enrollmentId: 1
});
```

## 🔐 Segurança

- Autenticação obrigatória para todas as rotas
- Controle de acesso baseado em roles
- Validação de dados no backend com Zod
- Proteção contra SQL injection via ORM
- Sessões seguras com cookies HTTP-only

## 💡 Recursos Adicionais

- **Responsivo** - Funciona em desktop, tablet e mobile
- **Tempo Real** - Atualizações automáticas de dados
- **Validação** - Formulários com validação completa
- **Feedback Visual** - Notificações toast para ações
- **Estados de Loading** - Skeleton loaders durante carregamento
- **Tratamento de Erros** - Mensagens claras de erro

## 🎓 Casos de Uso

### Para Diretores
- Visão geral da escola no dashboard
- Acompanhamento financeiro em tempo real
- Estatísticas de alunos e turmas

### Para Secretaria
- Cadastro e gestão de alunos
- Controle de matrículas
- Emissão de documentos

### Para Coordenação Pedagógica
- Lançamento de notas
- Controle de frequência
- Acompanhamento acadêmico

### Para Financeiro
- Gestão de mensalidades
- Registro de pagamentos
- Controle de inadimplência
- Relatórios financeiros

## 📈 Próximas Melhorias Sugeridas

- Exportação de relatórios em PDF
- Envio de notificações por e-mail/SMS
- Geração automática de boletos
- Portal do aluno/responsável
- Aplicativo mobile nativo
- Integração com sistemas de pagamento
- Calendário escolar
- Gestão de biblioteca
- Controle de estoque
- Sistema de mensagens

## 🤝 Suporte

Para suporte ou dúvidas sobre o sistema, entre em contato através do painel de administração.

---

**Desenvolvido com ❤️ para facilitar a gestão escolar**

