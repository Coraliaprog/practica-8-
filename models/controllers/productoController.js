const Producto = require('../models/Producto');

// Uso la misma validación para crear y para actualizar.
function validarProducto(cuerpo) {
  const { nombre, descripcion, precio } = cuerpo ?? {};

  if (typeof nombre !== 'string' || !nombre.trim() ||
      typeof descripcion !== 'string' || !descripcion.trim() ||
      precio == null || (typeof precio === 'string' && !precio.trim())) {
    return { mensaje: 'Los campos nombre, descripcion y precio son obligatorios' };
  }

  const tipoValido = typeof precio === 'number' || typeof precio === 'string';
  const precioNumerico = tipoValido ? parseFloat(precio) : NaN;

  // Reviso el valor completo y acepto cero según la consigna.
  if (!Number.isFinite(precioNumerico) ||
      precioNumerico !== Number(precio) || precioNumerico < 0) {
    return { mensaje: 'El precio debe ser un número mayor o igual a cero' };
  }

  return {
    datos: {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      precio: precioNumerico
    }
  };
}

// GET - Listar todos los productos
async function listarProductos(req, res, next) {
  try {
    const productos = await Producto.find();
    res.json(productos);
  } catch (error) {
    next(error);
  }
}

// GET - Obtener un producto por id
async function obtenerProducto(req, res, next) {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.json(producto);
  } catch (error) {
    next(error);
  }
}

// POST - Crear un producto
async function crearProducto(req, res, next) {
  try {
    const { datos, mensaje } = validarProducto(req.body);
    if (mensaje) {
      return res.status(400).json({ mensaje });
    }

    const producto = await Producto.create(datos);
    res.status(201).json(producto);
  } catch (error) {
    next(error);
  }
}

// PUT - Actualizar un producto
async function actualizarProducto(req, res, next) {
  try {
    const { datos, mensaje } = validarProducto(req.body);
    if (mensaje) {
      // Conserva el 404 de la API anterior si el producto no existe.
      const existe = await Producto.exists({ _id: req.params.id });
      if (!existe) {
        return res.status(404).json({ mensaje: 'Producto no encontrado' });
      }
      return res.status(400).json({ mensaje });
    }

    const producto = await Producto.findByIdAndUpdate(req.params.id, datos, {
      new: true,
      runValidators: true
    });

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.json(producto);
  } catch (error) {
    next(error);
  }
}

// DELETE - Eliminar un producto
async function eliminarProducto(req, res, next) {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.json({ mensaje: 'Producto eliminado', producto });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
};
