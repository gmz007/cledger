import { queryOptions, type QueryKey } from '@tanstack/react-query';

/**
 * How loading and saving go: "normal" takes a moment, "slow" shows what loading
 * looks like, and "failing" what errors look like. Tests use "instant".
 */
export type Connection = 'normal' | 'slow' | 'failing' | 'instant';

let connection: Connection = 'normal';

export const getConnection = () => connection;

export function setConnection(next: Connection) {
  connection = next;
}

/** A change that is refused because of what is in one field of the form. */
export class FieldError extends Error {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message);
  }
}

/** Reads records after a short delay. Pass the result to useQuery. */
export const load = <Result>(queryKey: QueryKey, read: () => Result) =>
  queryOptions({ queryKey, queryFn: () => afterDelay(200, read) });

/** Turns a function that changes records into one that takes a moment. */
export const change =
  <Input = void, Result = void>(
    apply: (input: Input) => Result | Promise<Result>,
  ) =>
  (input: Input): Promise<Result> =>
    afterDelay(400, () => apply(input));

/** Takes up to twice the shortest time, in milliseconds. */
async function afterDelay<Result>(
  shortest: number,
  run: () => Result | Promise<Result>,
): Promise<Result> {
  const delays = {
    normal: shortest * (1 + Math.random()),
    failing: shortest * (1 + Math.random()),
    slow: 3000,
    instant: 0,
  };
  await new Promise((resolve) => setTimeout(resolve, delays[connection]));
  if (connection === 'failing') throw new Error('The connection failed.');
  return run();
}
