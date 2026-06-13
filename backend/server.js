// Punto de entrada del backend Express.
const cors = require('cors');
const express = require('express');
const os = require('os');
const path = require('path');
require('dotenv').config();
require('dotenv').config({ path: path.join(os.homedir(), '.env') });

const { initializeDatabase } = require('./db');
const authRoutes = require('./routes/auth');
const hogaresRoutes = require('./routes/hogares');
const pagosRoutes = require('./routes/pagos');
const serviciosRoutes = require('./routes/servicios');
const { requireAuth } = require('./middleware/auth');

const app = express();
const port = process.env.PORT || 3001;

app.use(
  cors({
    origin(origin, callback) {
      const allowed =
        !origin ||
        origin === 'http://localhost:5173' ||
        origin === 'http://127.0.0.1:5173' ||
        origin === 'http://2.25.174.243' ||
        /^http:\/\/192\.168\.\d+\.\d+:5173$/.test(origin);

      callback(allowed ? null : new Error('Origen no permitido por CORS.'), allowed);
    }
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/hogares', requireAuth, hogaresRoutes);
app.use('/api/servicios', requireAuth, serviciosRoutes);
app.use('/api/pagos', requireAuth, pagosRoutes);

initializeDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`API disponible en http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('No se pudo inicializar la base de datos:', error.message);
    process.exit(1);
  });
