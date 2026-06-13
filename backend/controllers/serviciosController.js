// Gestiona los servicios reales que pertenecen a cada hogar.
const { pool } = require('../db');
const { cleanText, firstError, validateAmount, validateDate, validateText } = require('../utils/validation');

async function listarServicios(req, res) {
  try {
    const params = [req.user.id];
    let where = 's.usuario_id = ?';

    if (req.query.hogar_id) {
      where += ' AND s.hogar_id = ?';
      params.push(req.query.hogar_id);
    }

    const [servicios] = await pool.query(
      `SELECT s.*, h.nombre AS hogar_nombre
       FROM servicios s
       JOIN hogares h ON h.id = s.hogar_id
       WHERE ${where}
       ORDER BY s.nombre ASC`,
      params
    );
    res.json(servicios);
  } catch (error) {
    res.status(500).json({ message: 'Error al listar servicios.', error: error.message });
  }
}

async function crearServicio(req, res) {
  try {
    const {
      hogar_id,
      categoria = 'Luz',
      tipo = 'Contrato formal',
      nombre,
      proveedor,
      frecuencia = 'Bimestral',
      monto_estimado,
      proximo_vencimiento,
      estado = 'Activo'
    } = req.body;
    const validCategories = ['Luz', 'Agua', 'Internet'];
    const validTypes = ['Contrato formal', 'Compartido', 'Incluido en renta', 'Organismo municipal', 'Pipa', 'Recarga'];
    const validFrequencies = ['Mensual', 'Bimestral', 'Quincenal', 'Variable'];
    const validStatuses = ['Activo', 'Pausado', 'Incluido'];
    const validationError = firstError([
      !hogar_id ? 'El hogar es obligatorio.' : '',
      validateText(nombre, 'El nombre del servicio', { min: 3, max: 80 }),
      validateText(proveedor, 'El proveedor', { min: 2, max: 80, required: false }),
      validateAmount(monto_estimado, 'El monto estimado', { required: false }),
      validateDate(proximo_vencimiento, 'El proximo vencimiento', { required: false, allowPast: false }),
      !validCategories.includes(categoria) ? 'La categoria del servicio no es valida.' : '',
      !validTypes.includes(tipo) ? 'El tipo de servicio no es valido.' : '',
      !validFrequencies.includes(frecuencia) ? 'La frecuencia no es valida.' : '',
      !validStatuses.includes(estado) ? 'El estado del servicio no es valido.' : ''
    ]);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const [hogares] = await pool.query('SELECT id FROM hogares WHERE id = ? AND usuario_id = ?', [hogar_id, req.user.id]);
    if (hogares.length === 0) {
      return res.status(404).json({ message: 'Hogar no encontrado.' });
    }

    const [result] = await pool.query(
      `INSERT INTO servicios
       (usuario_id, hogar_id, categoria, tipo, nombre, proveedor, frecuencia, monto_estimado, proximo_vencimiento, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        hogar_id,
        categoria,
        tipo,
        cleanText(nombre),
        cleanText(proveedor) || null,
        frecuencia,
        monto_estimado ? Number(String(monto_estimado).replace(/,/g, '')) : null,
        proximo_vencimiento || null,
        estado
      ]
    );

    res.status(201).json({
      id: result.insertId,
      usuario_id: req.user.id,
      hogar_id,
      categoria,
      tipo,
      nombre: cleanText(nombre),
      proveedor: cleanText(proveedor) || null,
      frecuencia,
      monto_estimado: monto_estimado ? Number(String(monto_estimado).replace(/,/g, '')) : null,
      proximo_vencimiento: proximo_vencimiento || null,
      estado
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear servicio.', error: error.message });
  }
}

module.exports = {
  listarServicios,
  crearServicio
};
