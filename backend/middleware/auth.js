// Protege rutas usando el token enviado en Authorization Bearer.
const { pool } = require('../db');
const { verifyToken } = require('../utils/token');

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    const payload = verifyToken(token);

    if (!payload) {
      return res.status(401).json({ message: 'Sesion no valida o expirada.' });
    }

    const [users] = await pool.query('SELECT id, nombre, email FROM usuarios WHERE id = ?', [payload.id]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Usuario no encontrado.' });
    }

    req.user = users[0];
    next();
  } catch (error) {
    res.status(401).json({ message: 'No se pudo validar la sesion.', error: error.message });
  }
}

module.exports = {
  requireAuth
};
