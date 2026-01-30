Título

QA: Automatizaciones Backend y Frontend + Documentación de ejecución
Rama

feature/add-tests
Descripción

Se agregaron pruebas obligatorias y opcionales para backend y frontend, más pruebas de componentes. Se documentó la ejecución en HOW-RUN-TESTS.md y se generan artefactos de resultados. Se registran 3 discrepancias en endpoints GET documentadas para revisión.
Cambios Clave

Backend: tasks.e2e-spec.ts, run-e2e-and-generate-md.js, generate-results-md.js, actualización de scripts en package.json.
Frontend E2E: create-task.spec.ts, validation.spec.ts.
Componentes: App.spec.tsx, configuración en vite.config.ts y vitest.setup.ts.
Documentación: HOW-RUN-TESTS.md.
Automatizaciones Implementadas

Backend (obligatorias):
POST /api/tasks crea válida (201, campos, createdAt ISO).
POST /api/tasks título < 3 → 400.
Backend (opcionales destacadas):
GET lista vacía (200).
GET por id existente (200) e inexistente (404).
GET ?status=open filtra (200).
GET ?status=invalid inválido (400).
PATCH estado válido/invalid/ID inexistente.
DELETE existente/inexistente.
Frontend E2E (obligatorias):
Crear tarea válida aparece y limpia formulario.
Validación título corto: botón deshabilitado y mensaje.
Frontend E2E (opcionales):
Carga inicial, lista vacía, filtro por estado, cambio de estado, eliminar, manejo de errores.
Componentes (opcionales): cobertura de render, validaciones, creación, filtro, cambio de estado, eliminación y errores en App.spec.tsx.
Cómo Ejecutar

Ver guía en HOW-RUN-TESTS.md.
Orden sugerido:
Backend pruebas: cd backend → npm run qatest:e2e
Backend server: npm run start:dev
Frontend E2E: cd frontend → npm run test:e2e
Frontend componentes: npm run test:unit
Artefactos

resuelve a ::1.
Video

https://drive.google.com/drive/folders/1LVppWvJFlsxLQeY1Bu6xqXDLbn5JesaD?usp=sharing