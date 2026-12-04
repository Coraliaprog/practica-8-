# Práctica 8 — Arquitectura MVC y autenticación con JWT

API de productos con Express y Mongoose basada en la Práctica 7. Los GET son públicos. El registro y el login son públicos, y crear, actualizar y eliminar productos requiere un token JWT válido.

## Ejecutar en Windows

1. Extrae el ZIP y abre en Visual Studio la carpeta que contiene app.js y package.json.
2. Copia el archivo .env de la Práctica 7 a esta carpeta. Conserva su MONGODB_URI y usa PORT=3000 para seguir las direcciones de abajo. Si no tienes el archivo anterior, usa .env.example como plantilla y escribe tu URI en el archivo .env.
3. Genera una clave JWT y agrega el resultado en una línea JWT_SECRET=... de tu .env. Si esa línea ya existe, reemplaza su valor.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

4. Desde la terminal abierta en la carpeta del proyecto, ejecuta ambos comandos en orden.

```powershell
npm.cmd ci
npm.cmd run dev
```

5. Deja la terminal abierta. Debe aparecer el mensaje de conexión con MongoDB y la URL http://localhost:3000/productos. Usa en el video un usuario de prueba y deja fuera de la grabación el archivo .env.

## Pruebas en Postman

Usa http://localhost:3000 como prefijo. Para POST y PUT, selecciona Body → raw → JSON. Para GET y DELETE, selecciona Body → none. Para una petición autenticada, selecciona Authorization → Bearer Token y pega solo el token.

Para el primer registro, envía este JSON con una contraseña de prueba inventada. Si ya lo ensayaste con ese correo, cámbialo por uno nuevo antes de grabar.

```json
{
  "nombre": "Coralia Prueba",
  "email": "practica8@example.com",
  "password": "PON_AQUI_UNA_CLAVE_SOLO_DE_PRUEBA"
}
```

Para el login, envía solo email y password, con los mismos valores del registro. Para crear el producto, usa el siguiente JSON y copia el _id que devuelve la API. Para actualizarlo, conserva los tres campos y cambia solo el precio a 850.

```json
{
  "nombre": "Mouse de prueba",
  "descripcion": "Producto para demostrar la autenticación",
  "precio": 600
}
```

| # | Petición | Qué enviar | Resultado |
|---|---|---|---|
| 1 | POST /auth/registro | Datos del usuario nuevo | 201, usuario sin contraseña |
| 2 | POST /auth/registro | Los mismos datos | 409, email repetido |
| 3 | POST /auth/login | Correo y contraseña correctos | 200, copia el token |
| 4 | POST /auth/login | Correo correcto y contraseña incorrecta | 401 |
| 5 | GET /productos | No Auth | 200 |
| 6 | POST /productos | Datos del producto y No Auth | 401 |
| 7 | POST /productos | Mismos datos y token válido | 201, copia el _id |
| 8 | PUT /productos/ID_COPIADO | Mismo ID y token válido, con precio 850 | 200 |
| 9 | DELETE /productos/ID_COPIADO | Mismo ID y Bearer Token con el valor token-invalido | 401 |
| 10 | DELETE /productos/ID_COPIADO | Mismo ID y token válido | 200 |

El JWT dura una hora. Si vence, vuelve a iniciar sesión para generar otro. En Atlas o Compass, abre la colección usuarios de la misma base de datos y busca el correo de prueba. El campo password muestra un hash bcrypt que empieza con $2a$ o $2b$.

## Entrega

Sube a GitHub el contenido del proyecto con el código y sus archivos de configuración. Deja fuera .env y node_modules. En YouTube muestra el código, las diez pruebas y el hash. Completa los dos enlaces al final de Practica_8_Coralia_Cruceta.txt y entrega únicamente ese TXT en el aula.
