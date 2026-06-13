// Rutas para hogares del usuario.
const express = require('express');
const { crearHogar, listarHogares } = require('../controllers/hogaresController');

const router = express.Router();

router.get('/', listarHogares);
router.post('/', crearHogar);

module.exports = router;
