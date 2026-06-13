// Contiene la logica de negocio para consultar y modificar pagos.
const { pool } = require('../db');
const { cleanText, firstError, validateAmount, validateDate, validateText } = require('../utils/validation');

function isValidEstado(estado) {
  return ['Pendiente', 'Pagado'].includes(estado);
}

function validatePaymentBeforeLimit(paymentDate, limitDate) {
  if (!paymentDate || !limitDate) return '';
  return String(paymentDate).split('T')[0] >= String(limitDate).split('T')[0]
    ? 'La fecha limite debe ser posterior a la fecha de pago.'
    : '';
}

function validatePago(payload) {
  const { servicio, servicio_id, hogar_id, monto, fecha_limite, fecha_pago, estado, proveedor, notas } = payload;

  return firstError([
    !hogar_id ? 'El hogar es obligatorio.' : '',
    !servicio_id ? validateText(servicio, 'El servicio', { min: 3, max: 50 }) : '',
    validateText(proveedor, 'El proveedor', { min: 2, max: 80, required: false }),
    validateAmount(monto),
    validateDate(fecha_limite, 'La fecha limite', { allowPast: false, allowFuture: true, maxFutureYears: 1 }),
    estado === 'Pagado' && !fecha_pago ? 'La fecha de pago es obligatoria cuando el estado es Pagado.' : '',
    validateDate(fecha_pago, 'La fecha de pago', { required: false, allowFuture: false }),
    validatePaymentBeforeLimit(fecha_pago, fecha_limite),
    validateText(notas, 'Las notas', { min: 0, max: 255, required: false }),
    !isValidEstado(estado) ? 'El estado debe ser Pendiente o Pagado.' : ''
  ]);
}

async function listarPagos(req, res) {
  try {
    const params = [req.user.id];
    let where = 'p.usuario_id = ?';

    if (req.query.hogar_id) {
      where += ' AND p.hogar_id = ?';
      params.push(req.query.hogar_id);
    }

    const [pagos] = await pool.query(
      `SELECT p.*, h.nombre AS hogar_nombre, s.nombre AS servicio_nombre, s.categoria, s.tipo, s.frecuencia
       FROM pagos p
       LEFT JOIN hogares h ON h.id = p.hogar_id
       LEFT JOIN servicios s ON s.id = p.servicio_id
       WHERE ${where}
       ORDER BY p.fecha_limite ASC, p.id ASC`,
      params
    );
    res.json(pagos);
  } catch (error) {
    res.status(500).json({ message: 'Error al listar pagos.', error: error.message });
  }
}

async function obtenerPago(req, res) {
  try {
    const [pagos] = await pool.query('SELECT * FROM pagos WHERE id = ? AND usuario_id = ?', [req.params.id, req.user.id]);

    if (pagos.length === 0) {
      return res.status(404).json({ message: 'Pago no encontrado.' });
    }

    res.json(pagos[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener el pago.', error: error.message });
  }
}

async function crearPago(req, res) {
  try {
    const validationError = validatePago(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { servicio_id, hogar_id, servicio, monto, fecha_limite, estado, proveedor, notas, fecha_pago } = req.body;
    const serviceName = await resolveServiceName(req.user.id, hogar_id, servicio_id, servicio);
    const cleanAmount = Number(String(monto).replace(/,/g, ''));
    const [result] = await pool.query(
      `INSERT INTO pagos
       (servicio, monto, fecha_limite, estado, usuario_id, hogar_id, servicio_id, proveedor, notas, fecha_pago)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        serviceName,
        cleanAmount,
        fecha_limite,
        estado,
        req.user.id,
        hogar_id,
        servicio_id || null,
        cleanText(proveedor) || null,
        cleanText(notas) || null,
        fecha_pago || null
      ]
    );

    res.status(201).json({
      id: result.insertId,
      servicio: serviceName,
      monto: cleanAmount,
      fecha_limite,
      estado,
      usuario_id: req.user.id,
      hogar_id,
      servicio_id: servicio_id || null,
      proveedor: cleanText(proveedor) || null,
      notas: cleanText(notas) || null,
      fecha_pago: fecha_pago || null
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear el pago.', error: error.message });
  }
}

async function actualizarPago(req, res) {
  try {
    const validationError = validatePago(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { servicio_id, hogar_id, servicio, monto, fecha_limite, estado, proveedor, notas, fecha_pago } = req.body;
    const serviceName = await resolveServiceName(req.user.id, hogar_id, servicio_id, servicio);
    const cleanAmount = Number(String(monto).replace(/,/g, ''));
    const [result] = await pool.query(
      `UPDATE pagos
       SET servicio = ?, monto = ?, fecha_limite = ?, estado = ?, hogar_id = ?, servicio_id = ?, proveedor = ?, notas = ?, fecha_pago = ?
       WHERE id = ? AND usuario_id = ?`,
      [
        serviceName,
        cleanAmount,
        fecha_limite,
        estado,
        hogar_id,
        servicio_id || null,
        cleanText(proveedor) || null,
        cleanText(notas) || null,
        fecha_pago || null,
        req.params.id,
        req.user.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Pago no encontrado.' });
    }

    res.json({
      id: Number(req.params.id),
      servicio: serviceName,
      monto: cleanAmount,
      fecha_limite,
      estado,
      hogar_id,
      servicio_id: servicio_id || null,
      proveedor: cleanText(proveedor) || null,
      notas: cleanText(notas) || null,
      fecha_pago: fecha_pago || null
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar el pago.', error: error.message });
  }
}

async function eliminarPago(req, res) {
  try {
    const [result] = await pool.query('DELETE FROM pagos WHERE id = ? AND usuario_id = ?', [req.params.id, req.user.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Pago no encontrado.' });
    }

    res.json({ message: 'Pago eliminado correctamente.' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar el pago.', error: error.message });
  }
}

async function resolveServiceName(userId, homeId, serviceId, fallbackName) {
  if (serviceId) {
    const [services] = await pool.query(
      'SELECT nombre FROM servicios WHERE id = ? AND usuario_id = ? AND hogar_id = ?',
      [serviceId, userId, homeId]
    );

    if (services.length === 0) {
      throw new Error('Servicio no encontrado para este hogar.');
    }

    return services[0].nombre;
  }

  return cleanText(fallbackName);
}

module.exports = {
  listarPagos,
  obtenerPago,
  crearPago,
  actualizarPago,
  eliminarPago
};
