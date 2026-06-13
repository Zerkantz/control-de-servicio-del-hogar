# Despliegue equipo_07ricardo_martinez

Servidor: `2.25.174.243`

Usuario SSH: `equipo_07ricardo_martinez`

Frontend:

```text
http://2.25.174.243/equipo_07ricardo_martinez/
```

API:

```text
http://2.25.174.243/equipo_07ricardo_martinez/api/
```

Base de datos:

```text
db_equipo_07ricardo_martinez
```

Usa CMD para los comandos de `scp` y `ssh`.

## 1. Preparar frontend

Desde la raiz del proyecto:

```cmd
cd frontend
npm.cmd install
npm.cmd run build -- --base=/equipo_07ricardo_martinez/
```

Debe existir:

```text
frontend\dist\index.html
frontend\dist\assets
```

## 2. Subir frontend

Sin llave explicita:

```cmd
scp -r dist\* equipo_07ricardo_martinez@2.25.174.243:/home/equipo_07ricardo_martinez/public/
```

Con llave `id_ed25519`:

```cmd
scp -i C:\Users\Ricardo\.ssh\id_ed25519 -r dist\* equipo_07ricardo_martinez@2.25.174.243:/home/equipo_07ricardo_martinez/public/
```

## 3. Subir backend

Desde la raiz del proyecto:

```cmd
scp -r backend\controllers backend\middleware backend\routes backend\utils backend\package.json backend\package-lock.json backend\server.js backend\db.js equipo_07ricardo_martinez@2.25.174.243:/home/equipo_07ricardo_martinez/app/
scp backend\database.shared.sql equipo_07ricardo_martinez@2.25.174.243:/home/equipo_07ricardo_martinez/
```

No subas:

```text
backend\node_modules
backend\.env
```

## 4. Entrar al servidor

```cmd
ssh equipo_07ricardo_martinez@2.25.174.243
```

Con llave:

```cmd
ssh -i C:\Users\Ricardo\.ssh\id_ed25519 equipo_07ricardo_martinez@2.25.174.243
```

## 5. Revisar variables del servidor

Dentro del SSH:

```bash
cat ~/.env
```

Debes ver valores similares:

```env
MYSQL_HOST=localhost
MYSQL_USER=equipo_07ricardo_martinez
MYSQL_PASS=...
MYSQL_DB=db_equipo_07ricardo_martinez
```

## 6. Instalar backend

Dentro del SSH:

```bash
cd ~/app
npm install --omit=dev
```

## 7. Importar base de datos

Dentro del SSH:

```bash
mysql -u equipo_07ricardo_martinez -p db_equipo_07ricardo_martinez < ~/database.shared.sql
```

Cuando pida contrasena, pega el valor de `MYSQL_PASS` que viste en `cat ~/.env`.

Verifica tablas:

```bash
mysql -u equipo_07ricardo_martinez -p
```

Dentro de MySQL:

```sql
USE db_equipo_07ricardo_martinez;
SHOW TABLES;
EXIT;
```

## 8. Arrancar o reiniciar backend

Primera vez:

```bash
pm2 start ~/ecosystem.config.js
```

Si ya estaba corriendo:

```bash
pm2 restart equipo_07ricardo_martinez
```

Revisar estado:

```bash
pm2 list
```

Revisar errores:

```bash
pm2 logs equipo_07ricardo_martinez
```

## 9. Prueba final

Abre:

```text
http://2.25.174.243/equipo_07ricardo_martinez/
```

Credenciales iniciales:

```text
Email: ricardo@controlhogar.local
Contrasena: Ricardo123
```

En F12 > Network:

- `200`: funciona.
- `401`: el backend responde, pero las credenciales son incorrectas o el token no sirve.
- `404`: revisar que el frontend llame a `/equipo_07ricardo_martinez/api/`.
- `500`: revisar `pm2 logs equipo_07ricardo_martinez`.
- `502`: backend apagado o con error; revisar `pm2 list`.
