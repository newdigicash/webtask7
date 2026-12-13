# Semana 7 - Tarea 1
Generar el reporte de la factura usando jsPDF
## Organización
El backend construido en PHP y MySQL está en la carpeta api, mientras que el frontend elaborado en Angular está en la caperta factura. Existe una ejemplo de [factura](./factura1.pdf) generado.
## Configuración
- Tras descargar el fuente, ejecutar `docker compose up -d` o sino `docker-compose up -d` para configurar la libería PDO, crear el esquema, poblar la base de datos y luego levantar el servidor apache en el puerto **8080**.
## Ejecución
- El frontend se ejecuta en http://localhost:8080
- La api se ejecuta en http://localhost:8080/api
- MySQL se ejectua en el puerto **3306**
## Configuración para desarrollo
Ejecutar `docker compose --profile dev up -d --build` o sino `docker-compose --profile dev up -d --build` para configurar angular con nodejs, instalar jspdf, y adminer para la base de datos.
- Adminer (UI para mysql) se ejecuta en http://localhost:8081
- El proyecto de angular se ejecuta en http://localhost:4200

En caso de error, revisar la configuración en el archivo `compose.yml`
