const { Router } = require("express");

function authRoutes(auth) {
  const router = Router();
  router.post("/register", (req, res) => res.status(201).json({ user: auth.register(req.body) }));
  router.post("/login", (req, res) => res.json(auth.login(req.body)));
  return router;
}

module.exports = { authRoutes };
