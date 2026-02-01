const { Schema, default: mongoose, model } = require("mongoose");

const bcrypt = require("bcrypt");

const UserSchema = new Schema(
  {
    image: { type: String },
    fullname: { type: String, required: true, trim: true, lowercase: true },
    email: {
      type: String,
      required: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        { message: "Invalid Email" },
      ],
    },
    password: { type: String, trim: true },
    mobile: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

UserSchema.pre("save", async function (next) {
  const count = await model("User").countDocuments({ email: this.email });
  // console.log(count);

  if (count > 0) throw next(new Error("Email is already exists"));

  next();
});

UserSchema.pre("save", async function (next) {
  const count = await model("User").countDocuments({ mobile: this.mobile });

  if (count > 0) throw next(new Error("mobile is already exists"));
  next();
});

UserSchema.pre("save", async function (next) {
  const encryptPass = await bcrypt.hash(this.password.toString(), 12);

  this.password = encryptPass;
  next();
});

const UserModel = model("User", UserSchema);

module.exports = UserModel;
