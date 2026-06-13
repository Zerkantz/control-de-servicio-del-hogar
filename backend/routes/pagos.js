// Define las rutas REST para el recurso de pagos.
const express = require('express');
const {
  listarPagos,
  obtenerPago,
  crearPago,
  actualizarPago,
  eliminarPago
} = require('../controllers/pagosController');

const router = express.Router();

router.get('/', listarPagos);
router.get('/:id', obtenerPago);
router.post('/', crearPago);
router.put('/:id', actualizarPago);
router.delete('/:id', eliminarPago);

module.exports = router;
