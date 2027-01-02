/** The options of a Select whose values are shown as they are. */
export const toOptions = <Name extends string>(names: readonly Name[]) =>
  names.map((name) => ({ value: name, label: name }));
