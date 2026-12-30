/**
 * How requests go: "normal" takes a moment, "slow" shows what loading looks
 * like, and "failing" what errors look like. Tests use "instant".
 */
export type Connection = 'normal' | 'slow' | 'failing' | 'instant';

let connection: Connection = 'normal';

export const getConnection = () => connection;

export function setConnection(next: Connection) {
  connection = next;
}

/** An answer other than success. `field` names the value that is wrong. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly field?: string,
  ) {
    super(message);
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface ServerRequest<Body> {
  /** What the path has in place of `:id`. */
  id: string;
  query: URLSearchParams;
  body: Body;
}

type Handler<Body> = (request: ServerRequest<Body>) => unknown;

interface Route {
  method: Method;
  pattern: RegExp;
  handle: Handler<unknown>;
}

/** Answers a method and a path, such as `/accounts/:id`. */
export const route = <Body = undefined>(
  method: Method,
  path: string,
  handle: Handler<Body>,
): Route => ({
  method,
  pattern: new RegExp(`^${path.replace(':id', '([^/]+)')}$`),
  handle: handle as Handler<unknown>,
});

/**
 * A backend that runs in the page, for a demo without a real one. It is called
 * like `fetch`. As with a real one, only text goes in and out, so the page and
 * the server never share an object.
 */
export function createServer(routes: Route[]) {
  return async function fetch(
    url: string,
    { method, body }: { method: Method; body?: string },
  ): Promise<Response> {
    await wait(delayOf(method));
    try {
      if (connection === 'failing') {
        throw new HttpError(503, 'The server returned 503.');
      }
      const { pathname, searchParams } = new URL(url, 'https://demo.example');
      for (const { pattern, handle, ...route } of routes) {
        const match = route.method === method && pattern.exec(pathname);
        if (!match) continue;
        const result = await handle({
          id: decodeURIComponent(match[1] ?? ''),
          query: searchParams,
          body: body && JSON.parse(body),
        });
        return result === undefined
          ? new Response(null, { status: 204 })
          : Response.json(result);
      }
      throw new HttpError(404, `The server has no ${method} ${pathname}.`);
    } catch (error) {
      if (!(error instanceof HttpError)) throw error;
      const { status, message, field } = error;
      return Response.json({ message, field }, { status });
    }
  };
}

/** In milliseconds. Saving takes longer than loading, and no two are the same. */
function delayOf(method: Method) {
  if (connection === 'instant') return 0;
  if (connection === 'slow') return 3000;
  const shortest = method === 'GET' ? 200 : 400;
  return shortest * (1 + Math.random());
}

const wait = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));
