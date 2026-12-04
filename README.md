# Práctica 8 · API de productos con JWT

Usé la API de productos de la Práctica 7 como base. En esta versión separé los modelos, los controladores y las rutas, y agregué registro e inicio de sesión. La API usa Express y guarda los datos en MongoDB con Mongoose.

## Cómo arrancar

Crea un archivo `.env` en la carpeta de `app.js`. Agrega tu `MONGODB_URI`, configura `PORT=3000` y guarda una clave larga en `JWT_SECRET`. El `.env` se queda en tu computadora.

Desde esa carpeta, ejecuta:

```powershell
npm.cmd ci
npm.cmd run dev
```

Si Node en Windows no puede verificar el certificado de Atlas, prueba `node --use-system-ca app.js`.

## Pruebas con Postman

La API corre en `http://localhost:3000`.

- `POST /auth/registro` recibe `nombre`, `email` y `password`. Devuelve 201 al registrar y 409 si el correo ya existe.
- `POST /auth/login` recibe `email` y `password`. Devuelve un token que dura una hora. Con credenciales incorrectas devuelve 401.
- `GET /productos` y `GET /productos/:id` son públicos.
- `POST /productos`, `PUT /productos/:id` y `DELETE /productos/:id` requieren el token del login. En Postman se pega en **Authorization → Bearer Token**. Si falta o es inválido, la API devuelve 401.

Para crear o actualizar un producto, envía `nombre`, `descripcion` y `precio` como JSON. El POST devuelve el `_id` que se usa en la URL del PUT y del DELETE. En la colección `usuarios` de MongoDB se puede ver que la contraseña se guarda como un hash de bcrypt.
