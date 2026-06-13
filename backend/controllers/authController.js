// Maneja registro, login y perfil del usuario.
const { pool } = require('../db');
const { hashPassword, verifyPassword } = require('../utils/password');
const { createToken } = require('../utils/token');
const { cleanText, firstError, validateEmail, validateText } = require('../utils/validation');

function publicUser(user) {
  return {
    id: user.id,
    nombre: user.nombre,
    email: user.email
  };
}

async function registrar(req, res) {
  try {
    const { nombre, email, password } = req.body;
    const validationError = firstError([
      validateText(nombre, 'El nombre', { min: 3, max: 100 }),
      validateEmail(email),
      !password || password.length < 6 ? 'La contrasena debe tener al menos 6 caracteres.' : '',
      password && password.length > 72 ? 'La contrasena es demasiado larga.' : ''
    ]);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const normalizedEmail = cleanText(email).toLowerCase();
    const [existing] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Ya existe una cuenta con ese email.' });
    }

    const { hash, salt } = hashPassword(password);
    const [result] = await pool.query(
      'INSERT INTO usuarios (nombre, email, password_hash, password_salt) VALUES (?, ?, ?, ?)',
      [cleanText(nombre), normalizedEmail, hash, salt]
    );

    const user = { id: result.insertId, nombre: cleanText(nombre), email: normalizedEmail };
    await pool.query('INSERT INTO hogares (usuario_id, nombre, tipo) VALUES (?, ?, ?)', [user.id, 'Casa principal', 'Casa']);

    res.status(201).json({ user, token: createToken(user) });
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar usuario.', error: error.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    const validationError = firstError([validateEmail(email), !password ? 'La contrasena es obligatoria.' : '']);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const [users] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [cleanText(email).toLowerCase()]);
    if (users.length === 0 || !verifyPassword(password, users[0].password_salt, users[0].password_hash)) {
      return res.status(401).json({ message: 'Credenciales incorrectas.' });
    }

    const user = publicUser(users[0]);
    res.json({ user, token: createToken(user) });
  } catch (error) {
    res.status(500).json({ message: 'Error al iniciar sesion.', error: error.message });
  }
}

async function perfil(req, res) {
  res.json(req.user);
}

module.exports = {
  registrar,
  login,
  perfil
};
