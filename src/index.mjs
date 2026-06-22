import express, { json } from "express";
import { createUserValidation } from "./utils/ValidationSchemas.mjs";
import { validationResult, matchedData, checkSchema } from "express-validator";
import userrouter from "./routes/users.mjs";
import productRouter from "./routes/products.mjs";
import router from "./routes/router.mjs";
import cookieParser from "cookie-parser";
import session from "express-session";
import { Strategy as LocalStrategy } from "passport-local";
import passport from "passport";
import { users } from "./utils/constants.mjs";
import mongoose from "mongoose";
import { User } from "./mongoose/schema/user.mjs";
import { comparePassword, hashPassword } from "./utils/helper.mjs";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

const app = express();
const PORT = 3000;
app.use(express.json());
app.use(cookieParser("code word"));

mongoose
  .connect("mongodb://localhost/expressdb")
  .then(() => console.log("db connected"))
  .catch((err) => console.log(`Error:${err}`));

app.use(
  session({
    secret: "romba secret string",
    saveUninitialized: false,
    resave: false,
    cookie: {
      maxAge: 60000 * 60,
    },
  }),
);
app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new LocalStrategy(
    { usernameField: "user_name", passwordField: "password" },
    async (user_name, password, done) => {
      //   const user = users.find((user) => user.user_name === user_name);
      try {
        const user = await User.findOne({ user_name: user_name });
        if (!user) {
          return done(null, false, { message: " username not found" });
        }
        if (comparePassword(password, user.password)) {
          return done(null, false, { message: " incorrect password" });
        }
        return done(null, user);
      } catch (err) {
        console.log(err);
        return done(err, false);
      }
    },
  ),
);

passport.use(
  new GoogleStrategy(
    {
      // these details get from google cloud , create acc
      clientID:
        "193748351485-5h6e5bc9119ohs0vsdso8j3dl306q7gs.apps.googleusercontent.com",
      clientSecret: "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",
      callbackURL: "http://localhost:3000/auth/google/cb",
    },
    async function (accessToken, refreshToken, profile, done) {
      try {
        const user = await User.findOne({ googleId: profile.id });
        if (user) {
          return done(null, user);
        }
        const email = profile.emails?.[0]?.value;
        const newUser = await User.create({
          user_name: profile.displayName,
          googleId: profile.id,
          email: profile.emails?.[0]?.value,
        });
        return done(null, newUser);
      } catch (err) {
        console.log(err);
        return done(err, null);
      }
    },
  ),
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  //   const user = users.find((u) => u.id === id);
  try {
    const user = await User.findById(id);
    return done(null, user);
  } catch (err) {
    console.log(err);
    return done(err, false);
  }
});

app.use(router);

app.get("/", (req, res) => {
  console.log(req.sessionID);
  req.sessionStore.get(req.sessionID, (err, sessionData) => {
    if (err) {
      console.log(err);
    } else {
      console.log(sessionData);
    }
  });

  res.cookie("user", "admin", { maxAge: 60000, signed: true });

  res.send({ msg: "hello" });
});
// id : 1, 2, 3, 4 , 5
// uI : 0, 1, 2, 3, 4

app.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      return res.status(401).json({ message: info?.message || "login failed" });
    }
    return req.logIn(user, (err) => {
      if (err) return next(err);

      return res.json({ msg: "login successful", user });
    });
  })(req, res, next);
});

app.get(
  "/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);

app.get(
  "/auth/google/cb",
  passport.authenticate("google", { failureRedirect: "/" }),
  (req, res) => {
    res.send({ msg: "google login successful", user: req.user });
  },
);

app.listen(PORT, () => {
  console.log(`${PORT} is listening`);
});
