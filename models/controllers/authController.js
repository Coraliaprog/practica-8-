const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

function tieneTexto(valor) {
  return typeof valor === 'string' && valor.trim().length > 0;
}

function datosPublicos(usuario) {
  return { _id: usuario._id, nombre: usuario.nombre, email: usuario.email };
}

async function registrar(req, res, next) {
  const { nombre, email, password } = req.body ?? {};

  if (![nombre, email, password].every(tieneTexto)) {
    return res.status(400).json({ mensaje: 'Nombre, email y password son obligatorios' });
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ mensaje: 'La contraseña supera el límite de 72 bytes' });
  }

  try {
    // El índice único de MongoDB evita duplicados incluso en registros simultáneos.
    const hash = await bcrypt.hash(password, 10);
    const usuario = await Usuario.create({ nombre, email, password: hash });

    return res.status(201).json({
      mensaje: 'Usuario registrado',
      usuario: datosPublicos(usuario)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'El email ya está registrado' });
    }
    return next(error);
  }
}

async function login(req, res, next) {
  const { email, password } = req.body ?? {};

  if (![email, password].every(tieneTexto)) {
    return res.status(400).json({ mensaje: 'Email y password son obligatorios' });
  }

  try {
    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() }).select('+password');

    if (!usuario || Buffer.byteLength(password, 'utf8') > 72 ||
        !(await bcrypt.compare(password, usuario.password))) {
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });
    }

    // El token identifica al usuario y vence una hora después del login.
    const token = jwt.sign(
      { id: usuario._id.toString() },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '1h' }
    );

    return res.status(200).json({
      mensaje: 'Login exitoso',
      token,
      usuario: datosPublicos(usuario)
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { registrar, login };
