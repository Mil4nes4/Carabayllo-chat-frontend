# Guía de contribución

## Flujo de trabajo

1. Crea una rama corta desde `main`: `feat/…`, `fix/…`, `chore/…`, `docs/…`, `test/…` o `refactor/…`.
2. Haz commits atómicos (un cambio lógico por commit) con [Conventional Commits](https://www.conventionalcommits.org/) en inglés, en imperativo y sin punto final. Ejemplo: `feat(chat): stream assistant answers`.
3. Abre un pull request hacia `main`. Debe pasar el workflow `Quality`.

Los hooks de husky ejecutan lint-staged y `typecheck` antes de cada commit, y commitlint valida el mensaje.

## Scripts

| Comando                 | Uso                              |
| ----------------------- | -------------------------------- |
| `npm run dev`           | Servidor de desarrollo           |
| `npm run build`         | Typecheck y build de producción  |
| `npm run lint`          | ESLint (incluye reglas de capas) |
| `npm run format`        | Prettier                         |
| `npm run typecheck`     | `tsc -b`                         |
| `npm test`              | Tests con Vitest                 |
| `npm run test:coverage` | Tests con cobertura              |

## Arquitectura

Arquitectura hexagonal en `src/`. Las dependencias solo apuntan hacia `domain`; ESLint lo verifica.

| Capa                       | Puede importar              |
| -------------------------- | --------------------------- |
| `domain`                   | `domain`                    |
| `application`              | `domain`                    |
| `infrastructure`           | `domain`                    |
| `interfaces`               | `application`, `domain`     |
| `main.tsx`, `container.ts` | todas (raíz de composición) |

`src/container.ts` es el único lugar donde se conectan los adaptadores con los casos de uso.
