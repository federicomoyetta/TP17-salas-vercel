function exigirSesion(req, res, next) {
  if (req.session?.usuario?.id) {
    return next();
  }

  if (req.originalUrl.startsWith("/api/")) {
    return res.status(401).json({
      error: "Iniciá sesión.",
    });
  }

  return res.redirect(303, "/auth/login");
}

module.exports = {
  exigirSesion,
};
