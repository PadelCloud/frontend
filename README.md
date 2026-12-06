# Frontend de PadelCloud

Documentación común (CLAUDE.md, entregas, guía de estilo y mockup): [PadelCloud/docs](https://github.com/PadelCloud/docs). Cada servicio está en el repositorio de su pareja: [jugadores](https://github.com/PadelCloud/jugadores) (P1) · [clubes](https://github.com/PadelCloud/clubes) (P2) · [reservas](https://github.com/PadelCloud/reservas) (P3) · [partidos](https://github.com/PadelCloud/partidos) (P4).

Un único frontend en **React + Vite + React Router**. Solo habla con el **API Gateway** (`/api/v1/...`) y envía el JWT que emite Jugadores.

- **Parte común** (todo `src/` salvo `src/features/`): router, layout, login, cliente HTTP con el token, toggles por plan y componentes base. La mantiene todo el equipo.
- **Pantallas de cada servicio** en `src/features/<servicio>/`: cada una es de su pareja (CODEOWNERS). Una pareja no toca la carpeta de otra.
- Guía de estilo: [docs/frontend/README.md §5](https://github.com/PadelCloud/docs/blob/main/frontend/README.md#5-guía-de-estilo). Referencia visual de todas las pantallas: [mockup](https://github.com/PadelCloud/docs/tree/main/frontend/mockup).

## Arrancar

```bash
npm ci
npm run dev:mock   # sin backend: cada feature responde con sus datos de prueba
npm run dev        # contra el gateway (VITE_GATEWAY_URL, por defecto http://localhost:8080)
```

Abre http://localhost:5173. En modo mock el login muestra cuentas de prueba (contraseña `padel1234`): una jugadora, una admin con club y un admin sin club (para probar el alta de club).

| Script | Qué hace |
|---|---|
| `npm run dev` / `dev:mock` | Servidor de desarrollo (con o sin backend) |
| `npm run build` / `build:mock` | Build estático en `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Tests unitarios (Vitest): cliente HTTP, token y planes |

Variables en [.env.example](.env.example). Todo lo que empieza por `VITE_` acaba en el JavaScript del navegador: **nunca secretos**.

### Docker

```bash
docker build -t padelcloud-frontend .
docker run -p 8081:80 -e GATEWAY_URL=http://gateway:8080 padelcloud-frontend
```

nginx sirve la SPA y reenvía `/api/` al gateway (`GATEWAY_URL`). `--build-arg VITE_USE_MOCKS=true` genera una demo sin backend.

## Estructura

```
src/
  main.jsx, App.jsx        # arranque y rutas (las de cada feature se descubren solas)
  config.js
  api/                     # client.js (JWT, X-Request-Id, errores), errors.js, mock.js
  auth/                    # AuthProvider (sesión), RequireAuth, token.js, login simulado
  plan/                    # plans.js (planes y nombres de SPACE), PlanGate (toggle por plan)
  layout/                  # AppLayout, barra lateral, pestañas móviles, logo
  components/              # Button, HoldButton, Drawer, Toaster, Segmented, Switch, Field, Meter, CourtArt…
  hooks/useAsync.js        # estado de carga/error de una llamada
  pages/                   # login, inicio del jugador, 404
  styles/                  # tokens.css, base.css, layout.css, components.css
  features/
    index.js               # registro de features
    clubes/                # P2 · Clubes/Pistas
    jugadores/             # P1 (por crear)
    reservas/              # P3 (por crear)
    partidos/              # P4 (por crear: partidos, torneos y ranking)
```

## Cómo añade una pareja sus pantallas

1. Crea `src/features/<servicio>/index.jsx`. La parte común lo descubre solo, **sin tocar el router**:

   ```jsx
   import { lazy } from 'react';
   import { CalendarDays } from 'lucide-react';

   const MisReservas = lazy(() => import('./pages/MisReservasPage.jsx'));

   export default {
     routes: [
       // public: sin login · roles: ['jugador'] o ['admin_club'] · layout: false para pantallas sin menú (p. ej. /registro)
       { path: '/reservas', element: <MisReservas />, roles: ['jugador'] },
     ],
     nav: [
       // tab: true la pone en la barra inferior del móvil (máximo 5 por rol)
       { to: '/reservas', label: 'Mis reservas', tabLabel: 'Reservas', icon: CalendarDays, roles: ['jugador'], order: 20, tab: true },
     ],
   };
   ```

2. Llama a tu servicio con el cliente común: `api.get('/reservas', { query })`, `api.post(...)`. Añade el token, el `X-Request-Id` y lanza `ApiError` con el formato de [comunicacion.md §4](https://github.com/PadelCloud/docs/blob/main/entregas/01-diseno/comunicacion.md#4-errores). Muéstralo con `<ErrorNotice error={err} />`: los errores de plan proponen mejorar de plan.
3. Para trabajar sin backend, crea `src/features/<servicio>/mocks.js` con tus manejadores (mira [clubes/mocks.js](src/features/clubes/mocks.js)). Solo se cargan con `VITE_USE_MOCKS=true`.
4. Oculta o bloquea lo que depende del plan del club con `<PlanGate plan={club.plan} feature="cancelacionLluvia">`. Es solo interfaz: la comprobación de verdad la hace tu servicio con SPACE.
5. Estilos propios en `src/features/<servicio>/<servicio>.css`, usando los tokens (`var(--court)`, `var(--ball)`…) y las clases base (`.card`, `.btn`, `.chip`…).

Rutas ya reservadas por la parte común: `/login`, `/inicio` (inicio del jugador), `/`. Enlaces entre features: la ficha del club enlaza a `/reservas/nueva?clubId=&pistaId=` cuando P3 registre esa ruta, y el login enlaza a `/registro` (P1).
