# Arquitectura

El frontend sigue la misma arquitectura hexagonal que el backend. Las dependencias apuntan siempre hacia `domain`, y ESLint (`eslint-plugin-boundaries`) lo verifica en cada commit y en CI.

```
src/
  domain/          Entidades (Message, Answer, Source…), ChatError y los puertos
                   ChatGateway y ConversationStore. No depende de nada.
  application/     Casos de uso: SendMessage, LoadConversation, RateMessage,
                   ListConversations, DeleteConversation. Solo usa domain.
  infrastructure/  Adaptadores: HttpChatGateway (fetch, SSE, zod) y
                   LocalConversationStore (localStorage).
  interfaces/      React: componentes, hooks (useChat, useConversations, useTheme),
                   páginas y estilos. Usa application y domain.
  config.ts        Validación de variables de entorno.
  container.ts     Raíz de composición: conecta adaptadores y casos de uso.
  main.tsx         Punto de entrada.
```

## Flujo de una consulta

1. `Composer` entrega el texto a `useChat.send`.
2. `SendMessage` valida la consulta y llama a `ChatGateway.streamAnswer`.
3. `HttpChatGateway` hace `POST /query/stream` y lee los eventos SSE (`delta`, `complete`, `error`).
4. Cada `delta` llega a la interfaz como un fragmento de texto; `complete` cierra con la respuesta, las fuentes, el `conversation_id` y el token.
5. `SendMessage` guarda la conversación en `ConversationStore` y `useChat` actualiza la pantalla.

## Decisiones

- **Streaming como `AsyncGenerator<string, Answer>`**: emite fragmentos y devuelve la respuesta final. Detener la respuesta cancela el `fetch` con `AbortController`.
- **Errores tipados**: todo fallo llega a la interfaz como `ChatError` con un `code`. El adaptador traduce los códigos HTTP; los mensajes para la persona viven en `infrastructure/http/errors.ts`.
- **Validación en el borde**: las respuestas del backend se validan con zod antes de entrar a la aplicación.
- **Historial local**: el backend no lista conversaciones. Cada conversación guarda su `conversation_id` y `X-Conversation-Token` en `localStorage`. Si el backend rechaza la conversación (404 o 403), se elimina del dispositivo.
- **Tema**: variables CSS en `interfaces/styles/index.css`. Cambiar la identidad visual es editar ese archivo.
- **Markdown**: el HTML crudo no se interpreta y los enlaces externos abren con `rel="noreferrer noopener"`. El renderizador se carga bajo demanda.

## Pruebas

| Capa                | Herramienta                                             |
| ------------------- | ------------------------------------------------------- |
| domain, application | Vitest con fakes en memoria (`application/testing`)     |
| infrastructure      | Vitest con `fetch` inyectado y flujos SSE simulados     |
| interfaces          | Vitest + Testing Library                                |
| flujo completo      | Playwright (`npm run test:e2e`) con el backend simulado |

## Variables de entorno

| Variable       | Uso             | Valor por defecto       |
| -------------- | --------------- | ----------------------- |
| `VITE_API_URL` | URL del backend | `http://localhost:8000` |

El backend debe incluir el dominio del frontend en `CORS_ALLOW_ORIGINS`.
