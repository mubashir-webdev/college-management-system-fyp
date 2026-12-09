const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const requirePermission = require("../middleware/permissionMiddleware");
const validate = require("../middleware/validate");
const {
  createSubjectSchema,
  updateSubjectSchema,
} = require("../validators/subjectValidator");
const {
  createSubject,
  getSubjects,
  getSubjectByCode,
  updateSubject,
  deactivateSubject,
} = require("../controllers/subjectController");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  requirePermission("subjects.view"),
  getSubjects
);

router.get(
  "/:subjectCode",
  authMiddleware,
  requirePermission("subjects.view"),
  getSubjectByCode
);

router.post(
  "/",
  authMiddleware,
  requirePermission("subjects.create"),
  validate(createSubjectSchema),
  createSubject
);

router.patch(
  "/:subjectCode",
  authMiddleware,
  requirePermission("subjects.update"),
  validate(updateSubjectSchema),
  updateSubject
);

router.delete(
  "/:subjectCode",
  authMiddleware,
  requirePermission("subjects.delete"),
  deactivateSubject
);

module.exports = router;
