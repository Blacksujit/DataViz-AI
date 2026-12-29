# Contributing to DataViz AI

Thanks for helping. Bug reports, sales files that are read wrongly, new styles and fixes are all welcome.

## Setup

```bash
npm install
npm run dev   # http://localhost:3000
npm test
```

## The one rule

Every figure on screen or in the voice-over is computed in code from the user's data. Generated pixels and generated
text never introduce a number. A change that breaks this will not be merged.

## Making a change

1. Open an issue first for anything larger than a fix.
2. For a new feature, add a short spec in `docs/specs/`: problem, behaviour, how to check it.
3. Keep the pull request focused and run `npm test` and `npm run build`.
4. For anything visible, attach a screenshot at desktop and phone width.

Reuse other people's work only when its licence allows it, and credit it in the README.

Never attach a file with real customer data to an issue. Replace names and figures first.
