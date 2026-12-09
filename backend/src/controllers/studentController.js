const Student = require("../models/Student");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Create a new student
const createStudent = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "A student object is required",
      });
    }

    const allowedFields = new Set([
      "studentId",
      "name",
      "email",
      "phone",
      "department",
      "semester",
      "status",
    ]);
    const unknownFields = Object.keys(req.body).filter(
      (field) => !allowedFields.has(field)
    );

    if (unknownFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Unknown student field: ${unknownFields[0]}`,
      });
    }

    const body = req.validated || req.body;
    const { studentId, name, email, phone, department, semester, status } =
      body;
    const parsedSemester =
      typeof semester === "number" || typeof semester === "string"
        ? Number(semester)
        : Number.NaN;

    if (
      typeof studentId !== "string" ||
      !studentId.trim() ||
      typeof name !== "string" ||
      !name.trim() ||
      typeof department !== "string" ||
      !department.trim() ||
      semester === undefined ||
      semester === null ||
      semester === "" ||
      !Number.isInteger(parsedSemester) ||
      parsedSemester < 1 ||
      parsedSemester > 12 ||
      (email !== undefined &&
        email !== null &&
        (typeof email !== "string" ||
          (email.trim() !== "" && !emailPattern.test(email.trim()))))
    ) {
      return res.status(400).json({
        success: false,
        message: "Student ID, name, department, and semester are required",
      });
    }

    if (
      status !== undefined &&
      !["active", "inactive", "graduated"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Student status must be active, inactive, or graduated",
      });
    }

    const normalizedStudentId = studentId.trim();
    const normalizedEmail =
      typeof email === "string" && email.trim()
        ? email.trim().toLowerCase()
        : undefined;
    const duplicateConditions = [{ studentId: normalizedStudentId }];
    if (normalizedEmail) {
      duplicateConditions.push({ email: normalizedEmail });
    }
    const existingStudent = await Student.findOne({
      $or: duplicateConditions,
    });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: "A student with this ID already exists",
      });
    }

    const student = await Student.create({
      studentId: normalizedStudentId,
      name: name.trim(),
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
      ...(typeof phone === "string" ? { phone: phone.trim() } : {}),
      department: department.trim(),
      semester: parsedSemester,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Student created successfully",
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A student with this ID already exists",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Student data contains an invalid value",
      });
    }

    console.error("Create student failed:", error.name || "Error");
    return res.status(500).json({
      success: false,
      message: "Server error while creating student",
    });
  }
};

// Get all students
const getStudents = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const requestedLimit = Number.parseInt(req.query.limit, 10) || 20;
    const limit = Math.min(100, Math.max(1, requestedLimit));
    const filter = {};
    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const escaped = req.query.search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { studentId: { $regex: escaped, $options: "i" } },
      ];
    }
    if (["active", "inactive", "graduated"].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const total = await Student.countDocuments(filter);
    const students = await Student.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: students.length,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      students,
    });
  } catch (error) {
    console.error("Get students error:", error.name || "Error");

    return res.status(500).json({
      success: false,
      message: "Server error while fetching students",
    });
  }
};

// Get one student by student ID
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findOne({
      studentId: req.params.studentId,
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    console.error("Get student error:", error.name || "Error");

    return res.status(500).json({
      success: false,
      message: "Server error while fetching student",
    });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    const body = req.validated || req.body;
    const updates = {};
    for (const field of [
      "name",
      "email",
      "phone",
      "department",
      "semester",
      "status",
    ]) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
    }
    if (updates.name !== undefined) updates.name = updates.name.trim();
    if (updates.department !== undefined)
      updates.department = updates.department.trim();
    if (updates.phone !== undefined) updates.phone = updates.phone.trim();
    if (updates.email !== undefined) {
      if (typeof updates.email === "string" && updates.email.trim()) {
        updates.email = updates.email.trim().toLowerCase();
      } else {
        delete updates.email;
      }
    }

    const student = await Student.findOneAndUpdate(
      { studentId },
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Student update conflicts with an existing record",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Student update contains an invalid value",
      });
    }

    console.error("Update student failed:", error.name || "Error");
    return res.status(500).json({
      success: false,
      message: "Server error while updating student",
    });
  }
};

/**
 * Delete a student using their studentId
 */
const deleteStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findOneAndUpdate(
      { studentId },
      { $set: { status: "inactive" } },
      { returnDocument: "after", runValidators: true }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student deactivated successfully",
      student,
    });
  } catch (error) {
    console.error("Delete student error:", error.name || "Error");

    return res.status(500).json({
      success: false,
      message: "Server error while deleting student",
    });
  }
};

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
