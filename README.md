# Sportzone — web MVP

React/Vite, TypeScript, Tailwind, shadcn/ui, React Query e cliente Kubb. A navegação está em `src/router.tsx`; manter páginas e componentes nos diretórios atuais.

## Executar

Requer Node.js 22.12+ e pnpm, com a API deste workspace disponível.

1. Executar `pnpm install` nesta pasta.
2. Copiar `.env.example` para `.env` e preencher os IDs públicos dos provedores OAuth.
3. Confirmar `VITE_API_URL`: somente a origem da API, sem adicionar `/api`.
4. Executar `pnpm dev`. Para produção: `pnpm build` e hospedar `dist/` com fallback de rotas para `index.html`.

Google/GitHub permanecem expostos. As URLs de callback devem coincidir com o cadastro no provedor e com a configuração correspondente da API. Não colocar segredos em variáveis `VITE_*`. IDs vazios no exemplo não significam que o OAuth esteja configurado.

## Escopo entregue

- Customer: descoberta, proximidade, disponibilidade, revisão/confirmação, histórico, detalhe, cancelamento e avaliações com API real. A entrada é Discover.
- Organização: criação, troca de organização, quadras/imagens/funcionamento/status, reservas, membros/convites/transferência e dashboard operacional. Gestão exclusiva do owner; leitura conforme permissões da API.
- Reservas confirmadas sem pagamento; valores em USD são informativos. Transporte em centavos/ISO, apresentação de horários em `America/Sao_Paulo`.
- Customer cancela antes do início; owner cancela antes do término e conclui reservas confirmadas após o término.
- Logout, troca de conta e expiração de sessão cancelam consultas e limpam cache. Uma resposta de sessão antiga não encerra uma sessão nova; falhas de rede e `403` não são tratadas como logout.

## Limitações aceitas

- Settings mostra perfil e organizações reais. Perfil/avatar são somente leitura; tema funciona e persiste neste dispositivo. Idioma, 2FA, alertas e preferências de notificação permanecem indisponíveis e identificados.
- Support preserva FAQ e formulário desabilitado, sem envio, tickets ou promessa de atendimento. Billing e Overview não fazem parte da navegação. URLs antigas de pagamento abrem o detalhe da reserva.
- Notificações existentes podem ser paginadas e marcadas como lidas; o contador de não lidas refere-se à página exibida. Não há nova automação de entrega.
- Nesta etapa final não foram repetidos navegador, integração completa, envio externo de e-mail ou login real em Google/GitHub. Evidências e limites constam em `../mvp/plans/04-fechamento.md`.
- O build mantém o aviso conhecido de bundle acima de 500 kB. Code splitting e otimização ampla não fazem parte deste fechamento.

## Verificação e contrato

Checagens curtas: `pnpm exec tsc -b`, Biome apenas nos arquivos alterados e `git diff --check`. Executar `pnpm build` uma vez ao final de alterações relevantes.

Para verificar cancelamento de consultas, limpeza de cache e política de `401`, após instalar as dependências da API:

```sh
node ../api/node_modules/tsx/dist/cli.mjs --tsconfig tsconfig.app.json scripts/check-session.mts
```

A verificação usa cookies em memória, não abre navegador e não faz requests. Não existe nova infraestrutura de testes da web.

Quando o contrato mudar: exportar OpenAPI a partir de `api` com `pnpm export:openapi`; depois executar `pnpm generate:api` aqui. Não editar `src/api/generated` manualmente. Nenhuma alteração de contrato foi necessária na etapa 04.
