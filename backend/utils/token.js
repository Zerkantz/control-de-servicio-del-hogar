// Crea y valida tokens firmados para sesiones de la API.
const crypto = require('crypto');

const secret = process.env.AUTH_SECRET || 'control-hogar-dev-secret';

function encode(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function sign(payload) {
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}

function createToken(user) {
  const payload = encode({
    id: user.id,
    email: user.email,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7
  });
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;

  const [payload, signature] = token.split('.');
  if (sign(payload) !== signature) return null;

  const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (!data.exp || Date.now() > data.exp) return null;

  return data;
}

module.exports = {
  createToken,
  verifyToken
};
