# Carabayllo Chat — Frontend

Interfaz web de chat para el asistente de trámites y servicios de la Municipalidad Distrital de Carabayllo. Consume la API del backend RAG (`RAG-Backend-Carabayllo`).

## Estado

Repositorio inicial. La interfaz aún no está implementada.

## Stack previsto

- React + TypeScript
- Vite
- Tailwind CSS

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
