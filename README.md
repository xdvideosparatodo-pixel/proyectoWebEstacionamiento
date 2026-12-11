JOSUE ARTURO MOLLINEDO MIRANDA
MAMANI CHOQUEHUANCA ADHEMAR
JARANDILLA NACHO FABRICIO 
MAMANI HUALLPA HUGO LANDO JUNIOR
BRAYAN ELIAS RIOS BARRENECHEA
# Sistema de Gestion de Estacionamiento (Musk Parking)

Proyecto web desarrollado en Flask con base de datos MySQL y autenticacion JWT.

## Requisitos previos

* Python 3.8 o superior
* Git
* MySQL o XAMPP

## Instalacion y ejecucion

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd <NOMBRE_DE_LA_CARPETA>
2. Instalar dependencias
pip install -r requirements.txt
3. Crear y activar el entorno virtual
python -m venv env
env\Scripts\activate
4. Configurar la base de datos
1. Inicia MySQL en XAMPP.
2. Abre phpMyAdmin en http://localhost/phpmyadmin.
3. Crea una base de datos llamada estacionamiento.
4. Selecciona la base de datos, entra a Importar, elige el archivo estacionamiento.sql y haz clic en Continuar.
5. Configurar variables de entorno
Crea un archivo .env en la raiz del proyecto con el siguiente contenido:
env
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DB=estacionamiento
JWT_SECRET=clave_secreta

6. Ejecutar el servidor
bash
python App.py
Usa el código con precaución.
Abre el navegador e ingresa a http://127.0.0.1:5000.
