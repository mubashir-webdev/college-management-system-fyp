const { z } = require("zod");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const object = z.object;

const createStudentSchema = object({
  studentId: z
    .string({
      message: "Student ID, name, department, and semester are required",
    })
    .trim()
    .min(1, "Student ID, name, department, and semester are required"),
  name: z
    .string({
      message: "Student ID, name, department, and semester are required",
    })
    .trim()
    .min(1, "Student ID, name, department, and semester are required"),
  department: z
    .string({
      message: "Student ID, name, department, and semester are required",
    })
    .trim()
    .min(1, "Student ID, name, department, and semester are required"),
  semester: z.coerce
    .number()
    .int("Student semester must be an integer from 1 to 12")
    .min(1)
    .max(12),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || emailPattern.test(value),
      "Student email address is invalid"
    )
    .optional(),
  phone: z.string().optional(),
  status: z
    .enum(["active", "inactive", "graduated"], {
      message: "Student status must be active, inactive, or graduated",
    })
    .optional(),
}).strict();

const updateStudentSchema = object({
  name: z
    .string()
    .trim()
    .min(1, "Student update contains an invalid value")
    .optional(),
  department: z
    .string()
    .trim()
    .min(1, "Student update contains an invalid value")
    .optional(),
  phone: z.string().optional(),
  semester: z.coerce
    .number()
    .int("Student semester must be an integer from 1 to 12")
    .min(1)
    .max(12)
    .optional(),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || emailPattern.test(value),
      "Student email address is invalid"
    )
    .optional(),
  status: z
    .enum(["active", "inactive", "graduated"], {
      message: "Student status must be active, inactive, or graduated",
    })
    .optional(),
}).strict();

module.exports = { createStudentSchema, updateStudentSchema };
