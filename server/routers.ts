import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ==================== STUDENTS ====================
  students: router({
    list: adminProcedure.query(async () => {
      return await db.getAllStudents();
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentById(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        birthDate: z.date(),
        cpf: z.string().optional(),
        rg: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        enrollmentNumber: z.string().min(1),
        status: z.enum(["active", "inactive", "graduated", "transferred"]).default("active"),
      }))
      .mutation(async ({ input }) => {
        return await db.createStudent(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        birthDate: z.date().optional(),
        cpf: z.string().optional(),
        rg: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        status: z.enum(["active", "inactive", "graduated", "transferred"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateStudent(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteStudent(input.id);
        return { success: true };
      }),
  }),

  // ==================== PARENTS ====================
  parents: router({
    list: adminProcedure.query(async () => {
      return await db.getAllParents();
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getParentById(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        cpf: z.string().optional(),
        rg: z.string().optional(),
        phone: z.string().min(1),
        email: z.string().email().optional(),
        address: z.string().optional(),
        relationship: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createParent(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        cpf: z.string().optional(),
        rg: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        address: z.string().optional(),
        relationship: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateParent(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteParent(input.id);
        return { success: true };
      }),

    linkStudent: adminProcedure
      .input(z.object({
        studentId: z.number(),
        parentId: z.number(),
        isPrimary: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        await db.linkStudentParent(input);
        return { success: true };
      }),

    getByStudentId: adminProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getParentsByStudentId(input.studentId);
      }),

    getStudentsByParentId: adminProcedure
      .input(z.object({ parentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentsByParentId(input.parentId);
      }),
  }),

  // ==================== CLASSES ====================
  classes: router({
    list: adminProcedure.query(async () => {
      return await db.getAllClasses();
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getClassById(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        grade: z.string().min(1),
        shift: z.enum(["morning", "afternoon", "evening", "fulltime"]),
        year: z.number(),
        capacity: z.number(),
        status: z.enum(["active", "inactive"]).default("active"),
      }))
      .mutation(async ({ input }) => {
        return await db.createClass(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        grade: z.string().optional(),
        shift: z.enum(["morning", "afternoon", "evening", "fulltime"]).optional(),
        year: z.number().optional(),
        capacity: z.number().optional(),
        status: z.enum(["active", "inactive"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateClass(id, data);
        return { success: true };
      }),
  }),

  // ==================== ENROLLMENTS ====================
  enrollments: router({
    list: adminProcedure.query(async () => {
      return await db.getAllEnrollments();
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getEnrollmentById(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        studentId: z.number(),
        classId: z.number(),
        status: z.enum(["active", "inactive", "completed"]).default("active"),
      }))
      .mutation(async ({ input }) => {
        return await db.createEnrollment(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["active", "inactive", "completed"]),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateEnrollment(id, data);
        return { success: true };
      }),

    getByStudentId: adminProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getEnrollmentsByStudentId(input.studentId);
      }),
  }),

  // ==================== SUBJECTS ====================
  subjects: router({
    list: adminProcedure.query(async () => {
      return await db.getAllSubjects();
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getSubjectById(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        code: z.string().min(1),
        description: z.string().optional(),
        workload: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createSubject(input);
      }),
  }),

  // ==================== GRADES ====================
  grades: router({
    getByEnrollmentId: adminProcedure
      .input(z.object({ enrollmentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getGradesByEnrollmentId(input.enrollmentId);
      }),

    create: adminProcedure
      .input(z.object({
        enrollmentId: z.number(),
        subjectId: z.number(),
        quarter: z.number().min(1).max(4),
        grade: z.number().min(0),
        maxGrade: z.number().default(100),
        comments: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createGrade(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        grade: z.number().min(0).optional(),
        comments: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateGrade(id, data);
        return { success: true };
      }),
  }),

  // ==================== ATTENDANCES ====================
  attendances: router({
    getByEnrollmentId: adminProcedure
      .input(z.object({ 
        enrollmentId: z.number(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getAttendancesByEnrollmentId(input.enrollmentId, input.startDate, input.endDate);
      }),

    create: adminProcedure
      .input(z.object({
        enrollmentId: z.number(),
        subjectId: z.number(),
        date: z.date(),
        status: z.enum(["present", "absent", "late", "excused"]),
        comments: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createAttendance(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["present", "absent", "late", "excused"]).optional(),
        comments: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateAttendance(id, data);
        return { success: true };
      }),
  }),

  // ==================== TUITIONS ====================
  tuitions: router({
    list: adminProcedure.query(async () => {
      return await db.getAllTuitions();
    }),

    getByEnrollmentId: adminProcedure
      .input(z.object({ enrollmentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTuitionsByEnrollmentId(input.enrollmentId);
      }),

    create: adminProcedure
      .input(z.object({
        enrollmentId: z.number(),
        amount: z.number().min(0),
        dueDate: z.date(),
        status: z.enum(["pending", "paid", "overdue", "cancelled"]).default("pending"),
        discount: z.number().default(0),
        fine: z.number().default(0),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createTuition(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        amount: z.number().min(0).optional(),
        dueDate: z.date().optional(),
        paidDate: z.date().optional(),
        status: z.enum(["pending", "paid", "overdue", "cancelled"]).optional(),
        paymentMethod: z.string().optional(),
        discount: z.number().optional(),
        fine: z.number().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTuition(id, data);
        return { success: true };
      }),
  }),

  // ==================== PAYMENTS ====================
  payments: router({
    getByTuitionId: adminProcedure
      .input(z.object({ tuitionId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPaymentsByTuitionId(input.tuitionId);
      }),

    create: adminProcedure
      .input(z.object({
        tuitionId: z.number(),
        amount: z.number().min(0),
        paymentDate: z.date().default(() => new Date()),
        paymentMethod: z.string().min(1),
        transactionId: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Create payment
        const result = await db.createPayment(input);
        
        // Update tuition status to paid
        await db.updateTuition(input.tuitionId, {
          status: "paid",
          paidDate: input.paymentDate,
          paymentMethod: input.paymentMethod,
        });
        
        return result;
      }),
  }),

  // ==================== USERS ====================
  users: router({
    list: adminProcedure.query(async () => {
      return await db.getAllUsers();
    }),

    updateRole: adminProcedure
      .input(z.object({
        userId: z.number(),
        role: z.enum(['admin', 'user']),
      }))
      .mutation(async ({ input }) => {
        await db.updateUserRole(input.userId, input.role);
        return { success: true };
      }),
  }),

  // ==================== REPORTS ====================
  reports: router({
    financial: adminProcedure.query(async () => {
      return await db.getFinancialSummary();
    }),

    students: adminProcedure.query(async () => {
      return await db.getStudentStatistics();
    }),
  }),
});

export type AppRouter = typeof appRouter;

