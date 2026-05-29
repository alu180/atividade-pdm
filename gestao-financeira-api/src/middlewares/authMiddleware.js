// src/middlewares/authMiddleware.js
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "segredo_desenvolvimento";

/**
 * Middleware de autenticação JWT.
 *
 * Espera o header:
 *   Authorization: Bearer <token>
 *
 * Se o token for válido, injeta `req.user` com o payload decodificado
 * ({ sub, name, email }) e chama `next()`.
 *
 * Caso contrário, responde 401.
 */
export function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token não fornecido" });
  }

  const token = authHeader.slice(7); // remove "Bearer "

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // disponível nos handlers das rotas protegidas
    next();
  } catch (e) {
    if (e.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expirado" });
    }
    return res.status(401).json({ error: "Token inválido" });
  }
}
