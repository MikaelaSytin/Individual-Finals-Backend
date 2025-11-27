const { validationResult } = require("express-validator");
const HttpError = require("../models/http-error");
const User = require("../models/user");

// GET /api/users
const getUsers = async (req, res, next) => {
  let users;
  try {
    users = await User.find({}, "-password");
  } catch (err) {
    console.error("Fetching users failed:", err);
    const error = new HttpError(
      "Fetching users failed, please try again later.",
      500
    );
    return next(error);
  }

  res.json({
    users: users.map((user) => user.toObject({ getters: true })),
  });
};

// POST /api/users/signup
const signup = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log("Signup validation errors:", errors.array());
    return next(
      new HttpError("Invalid inputs passed, please check your data.", 422)
    );
  }

  const { firstName, lastName, mobileNumber, email, password } = req.body;
  console.log("Signup request body:", req.body);

  let existingUser;
  try {
    existingUser = await User.findOne({ email: email });
  } catch (err) {
    console.error("Error finding existing user:", err);
    const error = new HttpError(
      "Signing up failed, please try again later.",
      500
    );
    return next(error);
  }

  if (existingUser) {
    const error = new HttpError(
      "User exists already, please login instead.",
      422
    );
    return next(error);
  }

  const createdUser = new User({
    firstName,
    lastName,
    mobileNumber,
    email,
    password,
    places: [],
  });

  try {
    console.log("Saving new user:", {
      firstName,
      lastName,
      mobileNumber,
      email,
    });
    await createdUser.save();
  } catch (err) {
    console.error("Error saving new user:", err);
    const error = new HttpError(
      "Signing up failed, please try again later.",
      500
    );
    return next(error);
  }

  res.status(201).json({
    user: {
      id: createdUser.id,
      firstName: createdUser.firstName,
      lastName: createdUser.lastName,
      mobileNumber: createdUser.mobileNumber,
      email: createdUser.email,
    },
  });
};

// POST /api/users/login
const login = async (req, res, next) => {
  const { email, password } = req.body;

  console.log("[Bug B] Login attempt for email:", email);
  console.log("[Bug B] Request body received:", req.body);

  let existingUser;
  try {
    console.log("[Bug B] Running User.findOne with query:", { email });
    existingUser = await User.findOne({ email: email });
    console.log("[Bug B] User query result:", existingUser); 
    console.log("User query result:", existingUser);       

  } catch (err) {
    console.error("[Bug B] Logging in failed (DB error):", err);
    const error = new HttpError(
      "Logging in failed, please try again later.",
      500
    );
    return next(error);
  }

  if (!existingUser || existingUser.password !== password) {
    console.log(
      "[Bug B] Invalid credentials - user found?",
      !!existingUser,
      "password matches?",
      existingUser && existingUser.password === password
    );
    const error = new HttpError(
      "Invalid credentials, could not log you in.",
      401
    );
    return next(error);
  }

  console.log("[Bug B] User logged in successfully:", existingUser.email);

  res.json({
    message: "Logged in!",
    user: existingUser.toObject({ getters: true }),
  });
};

exports.getUsers = getUsers;
exports.signup = signup;
exports.login = login;
