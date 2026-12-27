# Mulheres na Ciência

**Português** · [English](README.en.md)

Explore 16 perfis de cientistas pelo mapa estelar, pela lista de biografias e pela linha do tempo. A esfera central apresenta a professora Helcy Galindo e sua pesquisa sobre esponjas marinhas no litoral de Pernambuco.

[Site publicado](https://mulheres-na-ciencia-rho.vercel.app/)

## Navegação

- [Universo](https://mulheres-na-ciencia-rho.vercel.app/universo) — explore o mapa em Three.js ou use a navegação alternativa com movimento reduzido.
- [Helcy Galindo](https://mulheres-na-ciencia-rho.vercel.app/cientistas/helcy-galindo) — conheça a pesquisa e experimente a atividade de taxonomia.
- [Desafios](https://mulheres-na-ciencia-rho.vercel.app/desafios) — investigue pistas, responda às perguntas e aplique o conhecimento em situações do cotidiano.

## Desenvolvimento local

Use Node.js 22 e pnpm 10.18.0. A interface usa React, TypeScript e Vite.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

## Verificação

```sh
pnpm check
pnpm test
pnpm build
pnpm start
```

O Vitest cobre os desafios, a navegação, a apresentação e os comandos de voz. O build gera a interface em `client/dist`. A prévia local do Vite serve a interface estática. A integração de apresentação depende da função da Vercel e de configuração própria. Os arquivos em `alexa/lambda` são necessários para a suíte de testes e ficam fora do deploy da Vercel.

[Trello público](https://trello.com/b/pNMZH9go)
