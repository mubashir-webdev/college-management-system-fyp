const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const User = require("../src/models/User");

const rotatePrincipalPassword = async () => {
  try {
    const newPassword = process.env.NEW_PRINCIPAL_PASSWORD;
    if (typeof newPassword !== "string" || newPassword.length < 12) {
      throw new Error(
        "NEW_PRINCIPAL_PASSWORD is required and must be at least 12 characters."
      );
    }

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is required.");
    }
    await mongoose.connect(process.env.MONGO_URI);
    const activePrincipals = await User.find({
      role: "principal",
      status: "active",
    });

    if (activePrincipals.length !== 1) {
      throw new Error("Exactly one active principal is required.");
    }

    const password = await bcrypt.hash(newPassword, 12);
    await User.updateOne(
      { _id: activePrincipals[0]._id },
      { $set: { password } }
    );
    process.stdout.write("Principal password updated.\n");
  } catch (error) {
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

rotatePrincipalPassword();
