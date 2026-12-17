# Cómo contribuir a FORJA

Guía para trabajar en el proyecto en equipo. Las reglas de código (capas, nombres, estilos) están en
[`docs/convenciones.md`](docs/convenciones.md); léelas antes del primer cambio.

## Roles

- **Elkin (dueño):** decide el diseño y las prioridades, revisa y fusiona los pull requests.
- **Colaboradores:** proponen y hacen cambios por pull request. No fusionan ni empujan a `main`.

## Preparar el entorno

```bash
git clone https://github.com/ElkinAcevedo/forja-gym.git
cd forja-gym
npm ci            # instala exactamente lo de package-lock.json
npm test          # todo debe pasar antes de empezar
```

- Node.js 24 (ver [`.nvmrc`](.nvmrc)).
- En el móvil (Android) instala **FORJA Dev**: descarga `forja-dev.apk` de la
  [última release](https://github.com/ElkinAcevedo/forja-gym/releases/latest) (no hace falta
  compilar). Convive con la app normal y no toca sus datos. Solo hay que reinstalarla cuando
  cambia algo nativo; la release más reciente siempre trae el build al día.
- `npm start` sirve el código a FORJA Dev (escanea el QR). Usa siempre `npm start`, no
  `npx expo start` a secas: define `APP_VARIANT=development`.

## El flujo, paso a paso

### 1. Todo empieza en un issue

Cada tarea o bug es un [issue](https://github.com/ElkinAcevedo/forja-gym/issues). Antes de
programar, **asígnatelo** (así nadie trabaja dos veces en lo mismo). Si la idea es tuya, abre el
issue primero y espera el visto bueno de Elkin si cambia algo del diseño.

### 2. Una rama por tarea, desde `main` actualizada

```bash
git switch main
git pull
git switch -c feat/nombre-corto     # o fix/…, docs/…, refactor/…, test/…, chore/…
```

### 3. Commits pequeños con Conventional Commits en español

```bash
git commit -m "feat: añade el gráfico de volumen semanal" -m "Por qué: …"
```

Tipo en minúscula (`feat`, `fix`, `docs`, `refactor`, `test`, `build`, `chore`, `perf`),
imperativo y con un cuerpo que explique **por qué** si no es obvio. No añadas firmas de asistentes
de IA (`Co-Authored-By` de bots, "Generated with…") en commits, PRs ni archivos.

### 4. Abre el pull request pronto, en borrador

```bash
git push -u origin feat/nombre-corto
gh pr create --draft --fill
```

En la descripción escribe `Closes #N` (el número del issue) para que se cierre solo al fusionar.
Un PR = una tarea. Si crece demasiado, pártelo.

### 5. Antes de pedir revisión

```bash
npm run lint && npm run typecheck && npm test
```

La CI repite estos tres comandos; sin CI en verde no se puede fusionar. Prueba el cambio en
FORJA Dev y, si cambia la interfaz, pon capturas en el PR. Cuando esté listo:

```bash
gh pr ready
```

### 6. Revisión

- Elkin revisa. **Hace falta su aprobación** para fusionar (GitHub lo exige).
- Responde cada comentario y resuélvelo; las conversaciones abiertas bloquean la fusión.
- Si empujas cambios después de una aprobación, la aprobación se pierde y hay que pedirla otra vez.
- Si `main` avanzó, pon tu rama al día (el historial de `main` es lineal, sin merges):

  ```bash
  git fetch origin
  git rebase origin/main
  git push --force-with-lease      # solo en TU rama, nunca en la de otro
  ```

### 7. Fusión

Elkin hace **squash merge** (un commit por PR en `main`) y la rama se borra sola. Después:

```bash
git switch main
git pull
git branch -d feat/nombre-corto
```

## Pregunta antes de…

- Cambiar algo del diseño aprobado: nombre, paleta, pantallas del [mockup](docs/mockup.html).
- Añadir una dependencia (y se instala con `npx expo install`, nunca `npm install` directo).
- Tocar el esquema de la base de datos o algo que pueda borrar datos del usuario.

## Reglas que se olvidan fácil

- **Catálogo** (`src/db/seed/`): si lo cambias, sube `CATALOG_VERSION`.
- **Esquema** (`src/db/schema/`): tras cambiarlo, `npm run db:generate`; las migraciones
  generadas no se editan a mano.
- **Pesos:** se guardan en kg redondeados a 0.5; kg/lb solo al mostrar.
- **Expo SDK 58:** las APIs cambian entre versiones; consulta la documentación de esa versión.
- **Secretos:** nunca subas `.env`, claves ni credenciales.
