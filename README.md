# Carabayllo Chat — Frontend

Interfaz web de chat para el asistente de trámites y servicios de la Municipalidad Distrital de Carabayllo. Consume la API del backend RAG (`RAG-Backend-Carabayllo`).

## Estado

Interfaz de chat funcional: respuestas en streaming, fuentes, calificación, historial local y tema claro/oscuro.

## Stack previsto

- React 19 + TypeScript (strict)
- Vite
- Tailwind CSS
- Vitest + Testing Library
- ESLint + Prettier, con reglas de capas (arquitectura hexagonal)

## Desarrollo

```
npm install
npm run dev
```

Ver [CONTRIBUTING.md](CONTRIBUTING.md) para el flujo de trabajo y los scripts, y [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) para la arquitectura.

## Configuración

Copia `.env.example` a `.env` y ajusta la URL del backend:

```
VITE_API_URL=http://localhost:8000
```

## API del backend

| Endpoint                     | Uso                                                                 |
| ---------------------------- | ------------------------------------------------------------------- |
| `POST /query/stream`         | Chat con respuesta en streaming (SSE: `delta`, `complete`, `error`) |
| `POST /query`                | Consulta sin streaming                                              |
| `GET /conversations/{id}`    | Historial de una conversación                                       |
| `POST /messages/{id}/rating` | Calificación de una respuesta                                       |

Las rutas con `conversation_id` requieren el header `X-Conversation-Token`.
