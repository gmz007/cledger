# Design philosophy

cledger is a React component library for people who do the same task many times a day in a dense, data-heavy tool. It has one look, called Ledger, and it should look and work right as soon as it is installed.

Each principle is a direction: which way to lean when a choice isn't obvious. The [design spec](DESIGN_SPEC.md) turns these directions into exact values and rules. Both are for the components and the screens built with them, not for pages about the library, such as its start page.

## The look

1. **It is a tool, not a product page.** Everything on screen is information or the structure that organises it. No illustrations, gradients or decoration.
2. **Boring is the goal.** Something that adds visual interest but no capability doesn't ship.
3. **Density is a feature.** Lean towards showing more at once, so people scroll and click less. Get there by tightening space, not by shrinking text. Only the text in a control may follow the size of the control, by half a pixel.
4. **Structure comes from lines, not effects.** Keep surfaces flat and plain. Depth is only for what really sits on top of the page.
5. **Colour carries meaning.** Use it to say what can be acted on, what is current and what needs attention. Leave the rest neutral, and never let colour carry the meaning alone.
6. **Data looks different from words.** People should be able to find, compare and copy a value without reading the text around it.
7. **Stillness over motion.** Show the result at once. Movement has to explain something that a still screen can't.
8. **Say it plainly and exactly.** Prefer the number to the adjective and the cause to the apology.

## The components

9. **Decide, so the app doesn't have to.** Prefer one good default to an option. An app can make the library fit its brand and its density, but not redesign it.
10. **Complete by default.** What every app would otherwise have to add, such as keyboard use, validation and loading, belongs in the component.
11. **Usable beats faithful.** When the design and accessibility disagree, change the design.
12. **Consistency means no surprises.** People should know what to expect before they click, and developers before they read the code. Things that do the same job look, behave and are named the same, across the design, the spec and the code. Extend what exists before adding something new.
13. **Build on the simplest base that works.** Start with what the browser does well, then a proven library, and write our own last.
14. **The app owns its data and decisions.** Components show what they are given and report what the person did. They don't fetch, save or decide.
15. **Real screens lead.** Build what a real screen needs, not what might be useful one day. When a demo can't be built with the library, that gap is the next thing to look at.

## Out of scope

- Restyling the whole library. Branding an app is in scope, giving it a different look isn't.
- Dark mode.
- Right-to-left layout.
- Charts.

Adding any of these is a change of direction, so change this page first.

## Before adding or changing something

- Which real screen needs it?
- Can an existing component do it?
- Does it follow the design spec? If the spec doesn't cover it, agree on the new rule and add it there first.
- Does it work by keyboard, in high-contrast mode and on a narrow screen?

If a change goes against a principle, change either the design or this page on purpose. Don't leave the two disagreeing.
