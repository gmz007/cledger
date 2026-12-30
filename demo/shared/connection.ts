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

// Every function of a demo's API starts with one of these two.

/** Takes as long as loading would, and fails if the connection does. */
export const simulateLoad = () => simulate(200);

/** Takes as long as saving would, and fails if the connection does. */
export const simulateSave = () => simulate(400);

/** Takes up to twice the shortest time, in milliseconds. */
async function simulate(shortest: number) {
  const usual = shortest * (1 + Math.random());
  const delays = { normal: usual, failing: usual, slow: 3000, instant: 0 };
  await new Promise((resolve) => setTimeout(resolve, delays[connection]));
  if (connection === 'failing') throw new Error('The connection failed.');
}
