import { eq, and, gte, lte, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users,
  students, InsertStudent,
  parents, InsertParent,
  studentParents, InsertStudentParent,
  classes, InsertClass,
  enrollments, InsertEnrollment,
  subjects, InsertSubject,
  grades, InsertGrade,
  attendances, InsertAttendance,
  tuitions, InsertTuition,
  payments, InsertPayment
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ==================== STUDENTS ====================

export async function getAllStudents() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(students).orderBy(desc(students.createdAt));
}

export async function getStudentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(students).where(eq(students.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createStudent(student: InsertStudent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(students).values(student);
  return result;
}

export async function updateStudent(id: number, student: Partial<InsertStudent>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(students).set(student).where(eq(students.id, id));
}

export async function deleteStudent(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(students).where(eq(students.id, id));
}

// ==================== PARENTS ====================

export async function getAllParents() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(parents).orderBy(desc(parents.createdAt));
}

export async function getParentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(parents).where(eq(parents.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createParent(parent: InsertParent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(parents).values(parent);
  return result;
}

export async function updateParent(id: number, parent: Partial<InsertParent>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(parents).set(parent).where(eq(parents.id, id));
}

export async function deleteParent(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(parents).where(eq(parents.id, id));
}

// ==================== STUDENT-PARENT RELATIONSHIP ====================

export async function linkStudentParent(link: InsertStudentParent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(studentParents).values(link);
}

export async function getParentsByStudentId(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      parent: parents,
      isPrimary: studentParents.isPrimary,
    })
    .from(studentParents)
    .innerJoin(parents, eq(studentParents.parentId, parents.id))
    .where(eq(studentParents.studentId, studentId));
  return result;
}

export async function getStudentsByParentId(parentId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      student: students,
      isPrimary: studentParents.isPrimary,
    })
    .from(studentParents)
    .innerJoin(students, eq(studentParents.studentId, students.id))
    .where(eq(studentParents.parentId, parentId));
  return result;
}

// ==================== CLASSES ====================

export async function getAllClasses() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(classes).orderBy(desc(classes.year), classes.grade);
}

export async function getClassById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(classes).where(eq(classes.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createClass(classData: InsertClass) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(classes).values(classData);
  return result;
}

export async function updateClass(id: number, classData: Partial<InsertClass>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(classes).set(classData).where(eq(classes.id, id));
}

// ==================== ENROLLMENTS ====================

export async function getAllEnrollments() {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      enrollment: enrollments,
      student: students,
      class: classes,
    })
    .from(enrollments)
    .innerJoin(students, eq(enrollments.studentId, students.id))
    .innerJoin(classes, eq(enrollments.classId, classes.id))
    .orderBy(desc(enrollments.createdAt));
  return result;
}

export async function getEnrollmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select({
      enrollment: enrollments,
      student: students,
      class: classes,
    })
    .from(enrollments)
    .innerJoin(students, eq(enrollments.studentId, students.id))
    .innerJoin(classes, eq(enrollments.classId, classes.id))
    .where(eq(enrollments.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createEnrollment(enrollment: InsertEnrollment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(enrollments).values(enrollment);
  return result;
}

export async function updateEnrollment(id: number, enrollment: Partial<InsertEnrollment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(enrollments).set(enrollment).where(eq(enrollments.id, id));
}

export async function getEnrollmentsByStudentId(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(enrollments).where(eq(enrollments.studentId, studentId));
}

// ==================== SUBJECTS ====================

export async function getAllSubjects() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(subjects).orderBy(subjects.name);
}

export async function getSubjectById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(subjects).where(eq(subjects.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createSubject(subject: InsertSubject) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(subjects).values(subject);
  return result;
}

// ==================== GRADES ====================

export async function getGradesByEnrollmentId(enrollmentId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      grade: grades,
      subject: subjects,
    })
    .from(grades)
    .innerJoin(subjects, eq(grades.subjectId, subjects.id))
    .where(eq(grades.enrollmentId, enrollmentId))
    .orderBy(grades.quarter);
  return result;
}

export async function createGrade(grade: InsertGrade) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(grades).values(grade);
  return result;
}

export async function updateGrade(id: number, grade: Partial<InsertGrade>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(grades).set(grade).where(eq(grades.id, id));
}

// ==================== ATTENDANCES ====================

export async function getAttendancesByEnrollmentId(enrollmentId: number, startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) return [];
  
  let query = db
    .select({
      attendance: attendances,
      subject: subjects,
    })
    .from(attendances)
    .innerJoin(subjects, eq(attendances.subjectId, subjects.id))
    .where(eq(attendances.enrollmentId, enrollmentId));

  const result = await query.orderBy(desc(attendances.date));
  return result;
}

export async function createAttendance(attendance: InsertAttendance) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(attendances).values(attendance);
  return result;
}

export async function updateAttendance(id: number, attendance: Partial<InsertAttendance>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(attendances).set(attendance).where(eq(attendances.id, id));
}

// ==================== TUITIONS ====================

export async function getTuitionsByEnrollmentId(enrollmentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(tuitions)
    .where(eq(tuitions.enrollmentId, enrollmentId))
    .orderBy(tuitions.dueDate);
}

export async function getAllTuitions() {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      tuition: tuitions,
      enrollment: enrollments,
      student: students,
      class: classes,
    })
    .from(tuitions)
    .innerJoin(enrollments, eq(tuitions.enrollmentId, enrollments.id))
    .innerJoin(students, eq(enrollments.studentId, students.id))
    .innerJoin(classes, eq(enrollments.classId, classes.id))
    .orderBy(desc(tuitions.dueDate));
  return result;
}

export async function createTuition(tuition: InsertTuition) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(tuitions).values(tuition);
  return result;
}

export async function updateTuition(id: number, tuition: Partial<InsertTuition>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(tuitions).set(tuition).where(eq(tuitions.id, id));
}

// ==================== PAYMENTS ====================

export async function getPaymentsByTuitionId(tuitionId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(payments)
    .where(eq(payments.tuitionId, tuitionId))
    .orderBy(desc(payments.paymentDate));
}

export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(payments).values(payment);
  return result;
}

// ==================== REPORTS ====================

export async function getFinancialSummary() {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db
    .select({
      totalPending: sql<number>`SUM(CASE WHEN ${tuitions.status} = 'pending' THEN ${tuitions.amount} ELSE 0 END)`,
      totalPaid: sql<number>`SUM(CASE WHEN ${tuitions.status} = 'paid' THEN ${tuitions.amount} ELSE 0 END)`,
      totalOverdue: sql<number>`SUM(CASE WHEN ${tuitions.status} = 'overdue' THEN ${tuitions.amount} ELSE 0 END)`,
      count: sql<number>`COUNT(*)`,
    })
    .from(tuitions);
  
  return result[0];
}

export async function getStudentStatistics() {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db
    .select({
      totalActive: sql<number>`SUM(CASE WHEN ${students.status} = 'active' THEN 1 ELSE 0 END)`,
      totalInactive: sql<number>`SUM(CASE WHEN ${students.status} = 'inactive' THEN 1 ELSE 0 END)`,
      totalGraduated: sql<number>`SUM(CASE WHEN ${students.status} = 'graduated' THEN 1 ELSE 0 END)`,
      total: sql<number>`COUNT(*)`,
    })
    .from(students);
  
  return result[0];
}



// ==================== USERS ====================
export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).orderBy(users.createdAt);
}

export async function updateUserRole(userId: number, role: 'admin' | 'user') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

