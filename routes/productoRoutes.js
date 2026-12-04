const express = require('express');
const mongoose = require('mongoose');
const verificarToken = require('../middlewares/auth');
const {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productoController');

const router = express.Router();

// Valida el formato del ID antes de consultar MongoDB.
function validarId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ mensaje: 'Id no válido' });
  }
  return next();
}

router.get('/', listarProductos);
router.get('/:id', validarId, obtenerProducto);
router.post('/', verificarToken, crearProducto);
router.put('/:id', verificarToken, validarId, actualizarProducto);
router.delete('/:id', verificarToken, validarId, eliminarProducto);

module.exports = router;
