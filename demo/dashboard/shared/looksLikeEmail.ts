export const looksLikeEmail = (value: string) =>
  /^\S+@\S+\.\S+$/.test(value.trim());
