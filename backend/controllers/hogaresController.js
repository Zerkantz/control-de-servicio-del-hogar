// Administra los hogares asociados al usuario autenticado.
const { pool } = require('../db');
const { cleanText, firstError, validateText } = require('../utils/validation');

async function listarHogares(req, res) {
  try {
    const [hogares] = await pool.query('SELECT * FROM hogares WHERE usuario_id = ? ORDER BY id ASC', [req.user.id]);
    res.json(hogares);
  } catch (error) {
    res.status(500).json({ message: 'Error al listar hogares.', error: error.message });
  }
}

async function crearHogar(req, res) {
  try {
    const { nombre, tipo, direccion } = req.body;
    const validTypes = ['Casa', 'Departamento', 'Oficina en casa', 'Casa familiar'];
    const validationError = firstError([
      validateText(nombre, 'El nombre del hogar', { min: 3, max: 100 }),
      validateText(direccion, 'La direccion', { min: 3, max: 180, required: false }),
      tipo && !validTypes.includes(tipo) ? 'El tipo de hogar no es valido.' : ''
    ]);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const [result] = await pool.query(
      'INSERT INTO hogares (usuario_id, nombre, tipo, direccion) VALUES (?, ?, ?, ?)',
      [req.user.id, cleanText(nombre), tipo || 'Casa', cleanText(direccion) || null]
    );

    res.status(201).json({
      id: result.insertId,
      usuario_id: req.user.id,
      nombre: cleanText(nombre),
      tipo: tipo || 'Casa',
      direccion: cleanText(direccion) || null
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear hogar.', error: error.message });
  }
}

module.exports = {
  listarHogares,
  crearHogar
};
