# Prueba Técnica para QA - Sistema de Gestión de Tareas

## 📋 Objetivo

Implementar pruebas automatizadas para una API REST (NestJS) y una interfaz de usuario (React), demostrando conocimientos en testing de APIs, pruebas end-to-end (E2E) y pruebas de componentes.

**Tiempo estimado:** 4-6 horas

## 🎯 Contexto del Proyecto

Sistema básico de gestión de tareas:
- **Backend:** API REST con NestJS (almacenamiento en memoria)
- **Frontend:** React + Vite que consume la API

### Modelo de Datos

```typescript
{
  id: number;              // Auto-incremental
  title: string;            // Requerido, mínimo 3 caracteres
  description: string;      // Opcional, por defecto ""
  status: "open" | "in_progress" | "done";
  createdAt: string;       // ISO 8601
}
```

## 🔧 API Endpoints

| Método | Endpoint | Descripción | Respuestas |
|--------|----------|-------------|------------|
| `GET` | `/api/tasks` | Lista todas las tareas | `200`: Array de tareas<br>`400`: Status inválido (query `?status=invalid`) |
| `GET` | `/api/tasks/:id` | Obtiene una tarea | `200`: Objeto tarea<br>`404`: No existe |
| `POST` | `/api/tasks` | Crea una tarea | `201/200`: Tarea creada<br>`400`: Validación fallida |
| `PATCH` | `/api/tasks/:id` | Actualiza estado | `200`: Tarea actualizada<br>`400/404`: Error |
| `DELETE` | `/api/tasks/:id` | Elimina una tarea | `200`: `{ok: true}`<br>`404`: No existe |

**Body POST:** `{ title: string, description?: string }`  
**Body PATCH:** `{ status: "open" | "in_progress" | "done" }`

**Reglas:** IDs auto-incrementales, estado por defecto `"open"`, `createdAt` se genera automáticamente.

## 🎨 Frontend (React)

Funcionalidades:
- Lista de tareas con filtro por estado
- Formulario de creación (validación: título ≥3 caracteres)
- Cambiar estado de tareas
- Eliminar tareas
- Manejo de errores y estados de carga

## ✅ Tareas de Testing

**⚠️ IMPORTANTE:** Mínimo **4 automatizaciones obligatorias**:
- 🔴 **2 pruebas de Backend (API)**
- 🔴 **2 pruebas de Frontend (E2E)**

Las demás son opcionales pero recomendadas.

### 🔌 Pruebas de API (Backend)

**Herramientas recomendadas:** Jest + Supertest

| Endpoint | Escenario | Obligatorio | Resultado Esperado |
|----------|-----------|-------------|-------------------|
| `POST /api/tasks` | Crear tarea válida con descripción | 🔴 **SÍ** | `201/200`, verificar todos los campos incluyendo `createdAt` ISO |
| `POST /api/tasks` | Crear tarea con título < 3 chars | 🔴 **SÍ** | `400 Bad Request` |
| `GET /api/tasks` | Lista vacía | ⚪ Opcional | `200` con `[]` |
| `GET /api/tasks` | Lista con datos | ⚪ Opcional | `200` con array de tareas |
| `GET /api/tasks?status=open` | Filtrar por estado válido | ⚪ Opcional | `200` solo con tareas del estado |
| `GET /api/tasks?status=invalid` | Estado inválido | ⚪ Opcional | `400 Bad Request` |
| `GET /api/tasks/:id` | Tarea existente | ⚪ Opcional | `200` con objeto completo |
| `GET /api/tasks/:id` | Tarea inexistente | ⚪ Opcional | `404 Not Found` |
| `POST /api/tasks` | Sin descripción | ⚪ Opcional | Verificar `description: ""` |
| `POST /api/tasks` | Sin título | ⚪ Opcional | `400 Bad Request` |
| `PATCH /api/tasks/:id` | Actualizar estado válido | ⚪ Opcional | `200` con estado actualizado |
| `PATCH /api/tasks/:id` | Estado inválido | ⚪ Opcional | `400 Bad Request` |
| `PATCH /api/tasks/:id` | ID inexistente | ⚪ Opcional | `404 Not Found` |
| `DELETE /api/tasks/:id` | Eliminar existente | ⚪ Opcional | `200` con `{ok: true}` |
| `DELETE /api/tasks/:id` | ID inexistente | ⚪ Opcional | `404 Not Found` |

### 🖥️ Pruebas E2E (Frontend)

**Herramientas recomendadas:** Playwright o Cypress

| Escenario | Obligatorio | Verificaciones |
|-----------|-------------|----------------|
| Crear tarea válida | 🔴 **SÍ** | Formulario se llena, aparece en lista, se limpia formulario |
| Validación título corto | 🔴 **SÍ** | Botón deshabilitado, mensaje "Title min 3 chars" |
| Carga inicial | ⚪ Opcional | Título, formulario y sección de tareas visibles |
| Lista vacía | ⚪ Opcional | Mensaje "No tasks yet." |
| Filtrar por estado | ⚪ Opcional | Solo muestra tareas del estado seleccionado |
| Cambiar estado | ⚪ Opcional | Cambio se refleja inmediatamente |
| Eliminar tarea | ⚪ Opcional | Tarea desaparece de la lista |
| Manejo de errores | ⚪ Opcional | Mensajes de error visibles |

### 🧪 Pruebas de Componentes (Opcional)

**Herramientas:** React Testing Library + Vitest

- Renderizado del componente
- Interacciones con formulario
- Validaciones
- Manejo de estados (loading, error)

## 🚀 Instrucciones de Ejecución

### Prerrequisitos

- Node.js (versión 18 o superior)
- npm (incluido con Node.js)

### Backend

1. Navega al directorio del backend:
```bash
cd backend
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia el servidor en modo desarrollo:
```bash
npm run start:dev
```

El backend estará disponible en `http://localhost:3000`

**Nota:** El servidor se reiniciará automáticamente cuando detecte cambios en los archivos.

### Frontend

1. Navega al directorio del frontend:
```bash
cd frontend
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia el servidor de desarrollo:
```bash
npm run dev
```

El frontend estará disponible en `http://localhost:5173`

**Nota:** El frontend está configurado para comunicarse con el backend en `http://localhost:3000`. Si necesitas cambiar la URL del backend, configura la variable de entorno `VITE_API_URL` antes de ejecutar `npm run dev`.

### Ejecutar ambos servicios

Para ejecutar el proyecto completo, abre dos terminales:

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Luego accede a `http://localhost:5173` en tu navegador.

## 📤 Entregables

### 🔴 OBLIGATORIO

1. **4 automatizaciones mínimas:** 2 backend + 2 frontend
2. **Pull Request (PR):**
   - Crear una rama nueva (ej: `feature/add-tests` o `tests/qa-automation`)
   - Hacer commit de todos los cambios (tests, configuración, documentación)
   - Crear un PR desde tu rama hacia `main` (o la rama principal del repositorio)
   - El PR debe incluir:
     - Título descriptivo
     - Descripción breve de los tests implementados
     - Enlace al video de ejecución (si está disponible)
     - Mención de qué automatizaciones obligatorias se completaron
3. **Archivo `HOW-RUN-TESTS.md`** con:
   - Prerrequisitos (versiones Node.js, npm)
   - Instalación paso a paso
   - Comandos para ejecutar cada suite de tests
   - Troubleshooting común
4. **Video de ejecución:**
   - Muestra las 4 automatizaciones obligatorias (2-5 min)
   - Subir a Google Drive
   - Compartir solo el enlace (permitir acceso con enlace)
   - Incluir enlace en el PR o en la entrega

### ✅ OPCIONAL (Recomendado)

- Tests adicionales de API y Frontend
- Tests de componentes
- Casos límite y manejo de errores

## 📊 Criterios de Evaluación

| Criterio | Peso | Aspectos |
|----------|------|----------|
| **Cobertura** | 40% | Escenarios críticos, casos límite, éxito/fallo |
| **Calidad del Código** | 30% | Claridad, organización, helpers/fixtures, setup/teardown |
| **Estructura** | 15% | Organización de archivos, separación API/UI |
| **Documentación** | 10% | `HOW-RUN-TESTS.md` completo |
| **PR y Entrega** | 5% | PR bien estructurado, video compartido correctamente |

## 💡 Tips

- Agrupa tests por funcionalidad/endpoint
- Crea helpers para datos reutilizables
- Asegura independencia entre tests
- Nombres descriptivos y assertions claras
- Prioriza lo obligatorio si falta tiempo

## ❓ Preguntas Frecuentes

**¿Puedo modificar el código del backend/frontend?**  
No, solo agregar tests.

**¿Qué pasa si encuentro un bug?**  
Documéntalo en tus tests o en un archivo separado.

**¿Herramientas de testing?**  
Jest+Supertest (API), Playwright/Cypress (E2E). Otras estándar son aceptables.

**¿TypeScript obligatorio?**  
Recomendado pero no obligatorio.

**¿Qué debe tener HOW-RUN-TESTS.md?**  
Todo lo necesario para que otra persona ejecute los tests desde cero.

**¿Cómo entregar el video?**  
Google Drive con permisos de "cualquiera con el enlace", compartir solo el enlace en el PR.

**¿Cómo debo crear el Pull Request?**  
1. Crea una rama nueva desde `main`: `git checkout -b feature/add-tests`
2. Haz commit de tus cambios: tests, configuraciones y `HOW-RUN-TESTS.md`
3. Push de tu rama: `git push origin feature/add-tests`
4. Crea el PR en GitHub/GitLab/Bitbucket desde tu rama hacia `main`
5. Incluye en la descripción del PR qué tests implementaste y el enlace al video

---

**¡Buena suerte! 🚀**
