# RENT-TOOLS

RENT-TOOLS es un sistema web para gestionar el alquiler de herramientas de construcción. Permite administrar usuarios, categorías, herramientas, clientes, asesores, alquileres, devoluciones e inventario mediante una aplicación React y una API Laravel.

> **Compromiso académico:** “El aprendiz se compromete a entregar el proyecto rent-tools totalmente terminado y a sustentarlo el jueves 26 de noviembre de 2026, 6:00 p. m.”

## Componentes

| Carpeta | Propósito |
|---|---|
| `app/` | Aplicación operativa React para administradores y asesores. |
| `api/` | API Laravel, reglas de negocio, autenticación y pruebas. |
| `docs/` | Especificación, arquitectura, contrato de API, modelo de datos y evidencias. |
| `infra/` | Contenedores Docker y guía de ejecución local con MySQL. |
| `page/` | Sitio público estático del producto. |
| `tool/` | Utilidades que consumen la API para preparar datos. |

## Inicio local con Docker

1. Instale Docker Desktop y asegúrese de que los puertos `4173`, `8000` y `8080` estén disponibles.
2. Entre a la carpeta de infraestructura:

   ```powershell
   cd infra
   Copy-Item .env.example .env
   docker compose up -d --build
   ```

3. Verifique los servicios:

   ```powershell
   docker compose ps
   ```

4. Abra la aplicación en `http://localhost:4173`, la API en `http://localhost:8000/api/v1/health` y el sitio público en `http://localhost:8080`.

El archivo `.env` es local y no se debe versionar. Use valores propios para las variables de base de datos y las cuentas de demostración cuando comparta el entorno.

## Verificación

La validación local más reciente registró 74 pruebas automatizadas y 237 aserciones aprobadas. Consulte [la verificación final](docs/final-verification.md) para conocer el alcance y las evidencias.
