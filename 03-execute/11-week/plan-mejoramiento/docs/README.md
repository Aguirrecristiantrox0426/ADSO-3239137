# Documentación de RENT-TOOLS

Esta carpeta concentra la evidencia técnica del proyecto. Los documentos describen el mismo alcance funcional y deben consultarse junto con el código fuente.

| Documento | Contenido |
|---|---|
| [constitution.md](constitution.md) | Principios, alcance y restricciones del proyecto. |
| [spec.md](spec.md) | Diez historias de usuario, requisitos, reglas de negocio y requisitos no funcionales. |
| [plan.md](plan.md) | Plan de implementación y criterios de entrega. |
| [architecture.md](architecture.md) | Componentes React, Laravel, MySQL, Docker y flujos de seguridad. |
| [data-model.md](data-model.md) | Entidades, relaciones, claves foráneas e integridad del inventario. |
| [api-contract.md](api-contract.md) | Endpoints, roles, solicitudes, respuestas y códigos HTTP. |
| [tasks.md](tasks.md) | Las 23 tareas trazables del proyecto. |
| [final-verification.md](final-verification.md) | Resultados de pruebas, compilación y servicios locales. |
| [adr/](adr/) | Decisiones de arquitectura sobre tecnología, datos, concurrencia, roles y autenticación. |

## Trazabilidad de implementación

- La API aplica autenticación con Sanctum y autorización por rol.
- Los alquileres y devoluciones usan transacciones para preservar el inventario.
- La aplicación React adapta la interfaz al rol, sin reemplazar las validaciones de backend.
- Docker inicia React, Laravel, MySQL y el sitio público mediante un único comando documentado en `infra/README.md`.
- Las pruebas automatizadas verifican flujos de identidad, catálogo, clientes, asesores, alquileres, devoluciones, categorías y dashboard.

## Estado de verificación

La verificación local registrada el 3 de diciembre de 2026 aprobó 74 pruebas y 237 aserciones. Las configuraciones de producción, como HTTPS y secretos reales, se deben definir fuera del repositorio.
