require('dotenv').config({ quiet: true });

const express = require('express');
const mongoose = require('mongoose');
const Usuario = require('./models/Usuario');
const productoRoutes = require('./routes/productoRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const puerto = process.env.PORT || 3000;

// Esto permite leer los datos que llegan en JSON.
app.use(express.json());

app.use('/productos', productoRoutes);
app.use('/auth', authRoutes);

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Devuelve errores en JSON, incluso cuando el cuerpo está mal escrito.
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ mensaje: error.message });
  }

  const estado = error.status || 500;
  const mensaje = error.type === 'entity.parse.failed'
    ? 'El cuerpo de la petición debe ser JSON válido'
    : 'No se pudo procesar la solicitud';

  if (estado >= 500) {
    console.error('Error al procesar la solicitud:', error.name);
  }
  res.status(estado).json({ mensaje });
});

async function iniciar() {
  if (!process.env.MONGODB_URI) {
    console.error('Falta MONGODB_URI en el archivo .env');
    process.exitCode = 1;
    return;
  }

  if (!process.env.JWT_SECRET?.trim()) {
    console.error('Falta JWT_SECRET en el archivo .env');
    process.exitCode = 1;
    return;
  }

  // Empieza a aceptar solicitudes después de conectar y preparar el índice de email.
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000
    });
    await Usuario.init();
    console.log('Conexión a MongoDB exitosa');

    app.listen(puerto, () => {
      console.log(`API disponible en http://localhost:${puerto}/productos`);
    });
  } catch (error) {
    console.error('Error al preparar MongoDB:', error.name);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
}

iniciar();
