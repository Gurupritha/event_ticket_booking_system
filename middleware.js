const { HttpError } = require("./errors");

const requireUser = (auth) => (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  req.user = auth.authenticate(scheme === "Bearer" ? token : "");
  next();
};

function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") throw new HttpError(403, "Admin access required");
  next();
}

module.exports = { requireUser, requireAdmin };
