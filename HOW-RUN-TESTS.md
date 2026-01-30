# HOW-RUN-TESTS

Guía práctica para ejecutar el backend y el frontend, correr las pruebas obligatorias y opcionales, y entender los archivos creados para soportar el flujo de testing.

---

## Prerrequisitos
- Node.js 18+ y npm 8+
- Windows PowerShell (comandos en esta guía)

Verifica versiones:
```powershell
node --version
npm --version
```

---

## Despliegue

### Backend (NestJS)
- Objetivo: levantar API en `http://localhost:3000` para las E2E del frontend.
```powershell
cd backend
npm install
npm run start:dev
```

### Frontend (React + Vite)
- Objetivo: levantar UI en `http://localhost:5173` (solo si quieres validar manualmente).
- El frontend consume `http://localhost:3000`. Para cambiar:
```powershell
set VITE_API_URL=http://otro-host:puerto
cd frontend
npm install
npm run dev
```

---

## Pruebas

### Backend (API) — Obligatorio y Opcional
- Herramientas: Jest + Supertest. Suite: [backend/test/tasks.e2e-spec.ts](backend/test/tasks.e2e-spec.ts)
- Ejecuta toda la suite (incluye obligatorios + opcionales) y genera resumen:
```powershell
cd backend
npm run qatest:e2e
```
- Resultado clave: [backend/test-results/RESULT.md](backend/test-results/RESULT.md) con estado por endpoint.
- Comandos opcionales:
```powershell
npm run qatest:e2e:json   # crea backend/test-results/results.json
npm run qatest:e2e:junit  # crea backend/test-results/junit.xml
npm run qatest:e2e:html   # genera reporte HTML y lo abre
```

### Frontend (E2E) — Obligatorio y Opcional
- Herramientas: Playwright. Config: [frontend/playwright.config.ts](frontend/playwright.config.ts)
- Requiere backend corriendo en `http://localhost:3000`.
- Ejecuta toda la suite:
```powershell
cd frontend
npm run test:e2e
```
- Ejecuciones alternativas:
```powershell
npm run test:e2e -- tests/e2e/validation.spec.ts
npm run test:e2e -- tests/e2e/create-task.spec.ts
npm run test:e2e:headed
npm run test:e2e:debug
npm run test:e2e:report
npm run test:e2e:ui      # UI Mode interactivo
npx playwright test --ui
```
- Nota: Las E2E limpian datos de tareas entre casos a través del backend (ver limpieza en [frontend/tests/e2e/validation.spec.ts](frontend/tests/e2e/validation.spec.ts)).

### Frontend (Componentes) — Opcional
- Herramientas: Vitest + React Testing Library.
- Ejecuta pruebas de componentes:
```powershell
cd frontend
npm run test:unit
```
- Cobertura de ejemplos: render básico, validación de título, creación (limpia formulario y aparece en lista), filtro, cambio de estado, eliminación y errores.

---

## Comandos en orden (de punta a punta)
1. Backend: pruebas API (mínimo obligatorio)
```powershell
cd backend
npm install
npm run qatest:e2e
```
2. Backend: levantar servidor para E2E del frontend
```powershell
cd backend
npm run start:dev
```
3. Frontend: pruebas E2E (mínimo obligatorio)
```powershell
cd frontend
npm install
npm run test:e2e
```
4. Frontend: pruebas de componentes (opcional)
```powershell
cd frontend
npm run test:unit
```

---

## Archivos creados y propósito

### Backend
- [backend/scripts/run-e2e-and-generate-md.js](backend/scripts/run-e2e-and-generate-md.js):
	- Orquesta la ejecución de Jest E2E y, al terminar, genera el resumen en RESULT.md.
- [backend/scripts/generate-results-md.js](backend/scripts/generate-results-md.js):
	- Convierte `test-results/results.json` en `RESULT.md`, agrupando por endpoint y marcando PASÓ/FALLÓ con timestamp.
- [backend/test-results/RESULT.md](backend/test-results/RESULT.md):
	- Resumen legible para desarrolladores tras cada ejecución de backend.

### Frontend
- [frontend/vite.config.ts](frontend/vite.config.ts):
	- Añade bloque `test` para Vitest: `environment: 'jsdom'`, `globals`, `setupFiles` y limita a `tests/unit/**`.
- [frontend/vitest.setup.ts](frontend/vitest.setup.ts):
	- Carga `@testing-library/jest-dom` para mejores aserciones (toBeVisible, toHaveValue, etc.).
- [frontend/tests/unit/App.spec.tsx](frontend/tests/unit/App.spec.tsx):
	- Pruebas de componentes que simulan el backend vía `fetch` mockeado y validan los escenarios del README.
- [frontend/tests/e2e/validation.spec.ts](frontend/tests/e2e/validation.spec.ts):
	- Selectores robustos (`getByLabel('Status')`, `getByRole('listitem').filter`) y limpieza de datos antes de cada test.

---

## Notas y troubleshooting
- Antes de E2E del frontend, confirma que el backend está corriendo en `http://localhost:3000`.
- Cambiar API del frontend: `set VITE_API_URL=http://localhost:3001` y luego `npm run dev`.
- Si el puerto 5173 está ocupado, cierra servidores previos de Vite o reinicia la terminal.

---

## Entrega (según README)
- Mínimo 4 automatizaciones obligatorias: 2 backend + 2 frontend.
- Adjunta este HOW-RUN-TESTS.md en el PR y verifica `backend/test-results/RESULT.md`.

Fecha de actualización: Enero 30, 2026