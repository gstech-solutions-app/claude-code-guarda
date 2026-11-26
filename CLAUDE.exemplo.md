# [NOME DO PROJETO]: regras para o Claude Code

> Modelo mínimo do claude-code-guarda. Copie para `CLAUDE.md` na raiz do seu repositório e troque o que estiver entre [colchetes].

## Fluxo
- Trabalhe sempre numa branch `t-NN-slug`. Nunca commite direto na `main`.
- Só diga "pronto" depois de rodar `/checar` com tudo verde.
- Nunca apague nem pule um teste para ele passar.

## Comandos de verificação
Rode nesta ordem (o `/checar` usa esta lista):
1. Lint: `[ruff check . | npm run lint | bundle exec rubocop]`
2. Formatação: `[ruff format --check . | npx prettier --check .]`
3. Tipos: `[mypy . | npx tsc --noEmit]` (apague se não usar)
4. Testes: `[pytest -q | npm test | bin/rails test]`
5. Build: `[npm run build]` (apague se não houver)
