import type { Express } from "express";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";

// Simple in-memory user store (in production, use database)
const users: Map<string, { id: string; username: string; email: string; password: string }> = new Map();

// Initialize passport
passport.use(
  new LocalStrategy(
    {
      usernameField: "username",
      passwordField: "password",
    },
    (username, password, done) => {
      const user = Array.from(users.values()).find((u) => u.username === username);
      if (!user) {
        return done(null, false, { message: "Incorrect username." });
      }
      if (user.password !== password) {
        return done(null, false, { message: "Incorrect password." });
      }
      return done(null, user);
    }
  )
);

passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser((id: string, done) => {
  const user = users.get(id);
  done(null, user || null);
});

export function setupAuth(app: Express) {
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "your-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  // Register endpoint
  app.post("/api/auth/register", (req, res) => {
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields required" });
    }

    // Check if user already exists
    const existingUser = Array.from(users.values()).find(
      (u) => u.username === username || u.email === email
    );
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Create new user
    const id = Date.now().toString();
    const newUser = { id, username, email, password };
    users.set(id, newUser);

    // Log in the user
    req.logIn(newUser, (err) => {
      if (err) {
        return res.status(500).json({ error: "Login failed" });
      }
      res.json({
        user: { id: newUser.id, username: newUser.username, email: newUser.email },
      });
    });
  });

  // Login endpoint
  app.post("/api/auth/login", passport.authenticate("local"), (req, res) => {
    const user = req.user as any;
    res.json({
      user: { id: user.id, username: user.username, email: user.email },
    });
  });

  // Logout endpoint
  app.post("/api/auth/logout", (req, res) => {
    req.logOut((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true });
    });
  });

  // Get current user
  app.get("/api/auth/me", (req, res) => {
    if (req.isAuthenticated()) {
      const user = req.user as any;
      return res.json({
        id: user.id,
        username: user.username,
        email: user.email,
      });
    }
    res.status(401).json({ error: "Not authenticated" });
  });
}
