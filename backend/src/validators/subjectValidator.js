const { z } = require("zod");

const createSubjectSchema = z
  .object({
    subjectCode: z.string().trim().min(1),
    name: z.string().trim().min(1),
  })
  .strict();

const updateSubjectSchema = z
  .object({
    name: z.string().trim().min(1),
  })
  .strict();

module.exports = { createSubjectSchema, updateSubjectSchema };
