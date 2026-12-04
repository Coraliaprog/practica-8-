const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
  const encabezado = req.get('Authorization') ?? '';
  const coincidencia = /^Bearer\s+(\S+)$/i.exec(encabezado);

  if (!coincidencia) {
    return res.status(401).json({ mensaje: 'Falta el token Bearer' });
  }

  try {
    req.usuario = jwt.verify(coincidencia[1], process.env.JWT_SECRET, {
      algorithms: ['HS256']
    });
  } catch {
    return res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }

  return next();
}

module.exports = verificarToken;
