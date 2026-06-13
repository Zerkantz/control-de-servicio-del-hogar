// Rutas de autenticacion de usuarios.
const express = require('express');
const { login, perfil, registrar } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/register', registrar);
router.post('/login', login);
router.get('/me', requireAuth, perfil);

module.exports = router;
