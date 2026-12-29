import type { createServer } from './mockServer';

/** A request that failed. `field` names the value to correct, if there is one. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly field?: string,
  ) {
    super(message);
  }
}

/**
 * Sends and receives JSON. With a real backend, pass the `fetch` of the browser
 * in place of the server.
 */
export const createClient = (fetch: ReturnType<typeof createServer>) =>
  async function request<Result = void>(
    method: Parameters<typeof fetch>[1]['method'],
    path: string,
    body?: unknown,
  ): Promise<Result> {
    const response = await fetch(path, { method, body: JSON.stringify(body) });
    if (response.status === 204) return undefined as Result;
    const result = await response.json();
    if (!response.ok) {
      throw new ApiError(response.status, result.message, result.field);
    }
    return result;
  };
