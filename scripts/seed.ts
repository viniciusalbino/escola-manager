import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../drizzle/schema";

async function seed() {
  const db = drizzle(process.env.DATABASE_URL!);

  console.log("🌱 Seeding database...");

  // Create subjects
  const subjectsData = [
    { name: "Matemática", code: "MAT", description: "Matemática básica e avançada", workload: 80 },
    { name: "Português", code: "PORT", description: "Língua Portuguesa", workload: 80 },
    { name: "História", code: "HIST", description: "História do Brasil e Mundial", workload: 60 },
    { name: "Geografia", code: "GEO", description: "Geografia física e humana", workload: 60 },
    { name: "Ciências", code: "CIEN", description: "Ciências Naturais", workload: 60 },
    { name: "Inglês", code: "ING", description: "Língua Inglesa", workload: 40 },
  ];

  console.log("Creating subjects...");
  for (const subject of subjectsData) {
    await db.insert(schema.subjects).values(subject);
  }

  // Create classes
  const classesData = [
    { name: "1º Ano A", grade: "1º Ano", shift: "morning" as const, year: 2025, capacity: 30, status: "active" as const },
    { name: "2º Ano A", grade: "2º Ano", shift: "morning" as const, year: 2025, capacity: 30, status: "active" as const },
    { name: "3º Ano A", grade: "3º Ano", shift: "afternoon" as const, year: 2025, capacity: 25, status: "active" as const },
  ];

  console.log("Creating classes...");
  for (const classData of classesData) {
    await db.insert(schema.classes).values(classData);
  }

  // Create parents
  const parentsData = [
    { name: "João Silva", cpf: "123.456.789-00", phone: "(11) 98765-4321", email: "joao.silva@email.com", relationship: "Pai" },
    { name: "Maria Santos", cpf: "987.654.321-00", phone: "(11) 98765-1234", email: "maria.santos@email.com", relationship: "Mãe" },
    { name: "Pedro Oliveira", cpf: "456.789.123-00", phone: "(11) 98765-5678", email: "pedro.oliveira@email.com", relationship: "Pai" },
    { name: "Ana Costa", cpf: "321.654.987-00", phone: "(11) 98765-8765", email: "ana.costa@email.com", relationship: "Mãe" },
  ];

  console.log("Creating parents...");
  const parentIds: number[] = [];
  for (const parent of parentsData) {
    const result = await db.insert(schema.parents).values(parent);
    parentIds.push(Number(result[0].insertId));
  }

  // Create students
  const studentsData = [
    { 
      name: "Lucas Silva Santos", 
      birthDate: new Date("2015-03-15"), 
      cpf: "111.222.333-44",
      phone: "(11) 98765-4321",
      email: "lucas.silva@email.com",
      enrollmentNumber: "2025001",
      status: "active" as const 
    },
    { 
      name: "Julia Oliveira Costa", 
      birthDate: new Date("2014-07-22"), 
      cpf: "222.333.444-55",
      phone: "(11) 98765-5678",
      email: "julia.oliveira@email.com",
      enrollmentNumber: "2025002",
      status: "active" as const 
    },
    { 
      name: "Gabriel Santos Lima", 
      birthDate: new Date("2013-11-08"), 
      cpf: "333.444.555-66",
      phone: "(11) 98765-8765",
      email: "gabriel.santos@email.com",
      enrollmentNumber: "2025003",
      status: "active" as const 
    },
  ];

  console.log("Creating students...");
  const studentIds: number[] = [];
  for (const student of studentsData) {
    const result = await db.insert(schema.students).values(student);
    studentIds.push(Number(result[0].insertId));
  }

  // Link students to parents
  console.log("Linking students to parents...");
  await db.insert(schema.studentParents).values([
    { studentId: studentIds[0], parentId: parentIds[0], isPrimary: true },
    { studentId: studentIds[0], parentId: parentIds[1], isPrimary: false },
    { studentId: studentIds[1], parentId: parentIds[2], isPrimary: true },
    { studentId: studentIds[1], parentId: parentIds[3], isPrimary: false },
    { studentId: studentIds[2], parentId: parentIds[0], isPrimary: true },
  ]);

  // Create enrollments
  console.log("Creating enrollments...");
  const enrollmentIds: number[] = [];
  const enrollmentsData = [
    { studentId: studentIds[0], classId: 1, status: "active" as const },
    { studentId: studentIds[1], classId: 2, status: "active" as const },
    { studentId: studentIds[2], classId: 3, status: "active" as const },
  ];
  
  for (const enrollment of enrollmentsData) {
    const result = await db.insert(schema.enrollments).values(enrollment);
    enrollmentIds.push(Number(result[0].insertId));
  }

  // Create tuitions
  console.log("Creating tuitions...");
  const now = new Date();
  for (let i = 0; i < enrollmentIds.length; i++) {
    for (let month = 0; month < 3; month++) {
      const dueDate = new Date(now.getFullYear(), now.getMonth() + month, 10);
      const status = month === 0 ? "paid" as const : "pending" as const;
      const paidDate = month === 0 ? new Date() : null;
      
      await db.insert(schema.tuitions).values({
        enrollmentId: enrollmentIds[i],
        amount: 150000,
        dueDate,
        paidDate,
        status,
        paymentMethod: month === 0 ? "Cartão de Crédito" : null,
        discount: 0,
        fine: 0,
      });
    }
  }

  // Create some grades
  console.log("Creating grades...");
  for (let i = 0; i < enrollmentIds.length; i++) {
    for (let subjectId = 1; subjectId <= 6; subjectId++) {
      await db.insert(schema.grades).values({
        enrollmentId: enrollmentIds[i],
        subjectId,
        quarter: 1,
        grade: Math.floor(Math.random() * 30) + 70,
        maxGrade: 100,
      });
    }
  }

  // Create some attendances
  console.log("Creating attendances...");
  const statuses = ["present", "present", "present", "present", "absent", "late"] as const;
  for (let i = 0; i < enrollmentIds.length; i++) {
    for (let day = 0; day < 10; day++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
      for (let subjectId = 1; subjectId <= 6; subjectId++) {
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        await db.insert(schema.attendances).values({
          enrollmentId: enrollmentIds[i],
          subjectId,
          date,
          status,
        });
      }
    }
  }

  console.log("✅ Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("❌ Error seeding database:", error);
  process.exit(1);
});

