export const currentUser = 'A. Whitfield';

export const people = [
  currentUser,
  'R. Adeyemi',
  'L. Braithwaite',
  'M. Coyle',
  'D. Fournier',
  'S. Nakamura',
];

export const peopleOptions = people.map((person) => ({
  value: person,
  label: person,
}));
