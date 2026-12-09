const { z } = require("zod");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const profileFields = {
  teacherId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  department: z.string().trim().min(1),
  email: z
    .string()
    .trim()
    .refine((value) => value === "" || emailPattern.test(value))
    .optional(),
  phone: z.string().optional(),
};

const createTeacherSchema = z.object(profileFields).strict();
const updateTeacherSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    department: z.string().trim().min(1).optional(),
    email: z
      .string()
      .trim()
      .refine((value) => value === "" || emailPattern.test(value))
      .optional(),
    phone: z.string().optional(),
  })
  .strict();

module.exports = { createTeacherSchema, updateTeacherSchema };
