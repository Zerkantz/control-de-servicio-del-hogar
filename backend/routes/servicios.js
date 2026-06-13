// Rutas para servicios del hogar.
const express = require('express');
const { crearServicio, listarServicios } = require('../controllers/serviciosController');

const router = express.Router();

router.get('/', listarServicios);
router.post('/', crearServicio);

module.exports = router;
