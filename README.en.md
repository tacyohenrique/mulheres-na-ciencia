# Women in Science

[Português](README.md) · **English**

Explore 16 scientist profiles through a star map, a biography list and a timeline. The central sphere features Professor Helcy Galindo and her research on marine sponges off the coast of Pernambuco.

[Live site](https://mulheres-na-ciencia-rho.vercel.app/)

## Explore

- [Universe](https://mulheres-na-ciencia-rho.vercel.app/universo) — Explore the Three.js map or use the reduced-motion navigation.
- [Helcy Galindo](https://mulheres-na-ciencia-rho.vercel.app/cientistas/helcy-galindo) — Learn about her research and try the taxonomy activity.
- [Challenges](https://mulheres-na-ciencia-rho.vercel.app/desafios) — Investigate clues, answer questions and apply what you learn to everyday situations.

## Local development

Use Node.js 22 and pnpm 10.18.0. The interface uses React, TypeScript and Vite.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

## Verification

```sh
pnpm check
pnpm test
pnpm build
pnpm start
```

Vitest covers challenges, navigation, presentations and voice commands. The build writes the interface to `client/dist`. Vite previews the static site locally. The presentation integration requires a Vercel function and separate configuration. Tests require `alexa/lambda`, which is excluded from Vercel deployment.

[Public Trello board](https://trello.com/b/pNMZH9go)
