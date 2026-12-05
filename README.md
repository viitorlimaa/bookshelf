# BookShelf

Aplicação web para organizar uma biblioteca pessoal, acompanhar leituras e visualizar o progresso da coleção.

[Demo](https://bookshelf-mobr.vercel.app/) · [API / Swagger](https://db-bookshelf.onrender.com/api) · [Repositório do backend](https://github.com/viitorlimaa/db-bookshelf)

![Dashboard do BookShelf](docs/readme-dashboard.jpg)

## Visão geral

O BookShelf centraliza o cadastro e o acompanhamento de livros em um painel simples e responsivo.

- Cadastro, edição e exclusão de livros.
- Dashboard com quantidade de livros, leituras em andamento, finalizados e páginas lidas.
- Busca e filtros combináveis por gênero e status, refletidos na URL.
- Tema claro, escuro e conforme o sistema.

## Stack

| Frontend | Qualidade | Infraestrutura |
| --- | --- | --- |
| Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/Radix | Vitest, ESLint, TypeScript | Vercel |

## Arquitetura

```mermaid
flowchart LR
  Browser[Navegador] --> Next[Vercel / Next.js]
  Next --> API[Render / NestJS]
  API --> DB[(PostgreSQL)]
```

- Server Components lêem da API com cache de 60 s e tags por coleção ou livro.
- Server Actions criam, editam e excluem registros e invalidam o cache afetado.
- Leituras são públicas; login administrativo e chave de API protegem as escritas.
- Leituras têm timeout de 8 s e um error boundary informa quando o servidor está acordando.
- O backend gratuito no Render pode dormir; o workflow de keep-alive consulta `/health`.
- Biblioteca carregada no servidor; filtros são aplicados no cliente e preservados na URL.

## Rodando localmente

Pré-requisitos: Node.js 20+ e backend PostgreSQL/NestJS disponível. Siga a [configuração do backend](https://github.com/viitorlimaa/db-bookshelf#readme).

```bash
git clone https://github.com/viitorlimaa/bookshelf.git
cd bookshelf
cp .env.example .env.local
npm ci
npm run dev
```

No PowerShell: `Copy-Item .env.example .env.local`.

| Variável | Obrigatória | Finalidade |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE` | Sim | URL pública da API, por exemplo `http://localhost:3001` |
| `ADMIN_API_KEY` | Sim | Chave compartilhada com o backend para autorizar escritas; somente no servidor |
| `ADMIN_PASSWORD` | Sim | Senha de login administrativo; somente no servidor |
| `SESSION_SECRET` | Sim | Segredo aleatório de pelo menos 32 caracteres para assinar a sessão; somente no servidor |

No Vercel, configure `ADMIN_API_KEY`, `ADMIN_PASSWORD` e `SESSION_SECRET` em **Project Settings → Environment Variables**. Configure o mesmo `ADMIN_API_KEY` no Render. Não use prefixo `NEXT_PUBLIC_` nesses segredos e nunca os coloque no repositório.
A senha administrativa não é publicada no repositório; forneça-a ao avaliador somente se solicitada.

Acesse `http://localhost:3000`. Substitua os valores de exemplo no `.env.local` por segredos locais próprios antes de testar as escritas.

## Scripts

| Comando | Função |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Servidor do build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificação TypeScript |
| `npm test` | Testes Vitest |

## Testes e CI

Os testes cobrem regras puras de estatísticas, progresso, normalização de dados e filtros combináveis. A CI de pull requests valida typecheck, testes, lint e build em Node.js 20, bloqueando alterações que falhem em qualquer etapa.

## Desempenho

Medições da produção em 05/12/2026 com Lighthouse 12.8.2 em modo mobile:

| Página | Performance | FCP | LCP | Speed Index | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home (`/`) | 95 | 0,9 s | 2,6 s | 2,3 s | 140 ms | 0 |
| Biblioteca (`/library`) | 84 | 1,6 s | 3,0 s | 5,8 s | 240 ms | 0 |

O primeiro acesso pode demorar enquanto a API gratuita no Render acorda.

## Decisões técnicas

- **Data Cache com tags — menos chamadas à API — trade-off:** dados podem esperar até 60 s, apesar da invalidação imediata após mutações.
- **Server Actions como repasse para a API — validação no formulário e no backend — trade-off:** dependem da API remota e não oferecem reprocessamento offline.
- **Filtros na URL — navegação compartilhável — trade-off:** alteração de parâmetro gera nova navegação e o debounce da busca adiciona 400 ms.
- **Vitest para regras puras — testes rápidos e isolados — trade-off:** não substitui testes de integração com o backend.

## Limitações conhecidas

- O primeiro acesso à API pode demorar quando o serviço gratuito está acordando.
- As leituras são públicas; as escritas exigem a senha administrativa e a chave de API compartilhada com o backend.
- Há um único login administrativo, sem cadastro de usuários, recuperação de senha ou múltiplos papéis.
- Não há paginação: a biblioteca atual carrega toda a coleção.
- O serviço gratuito não garante disponibilidade contínua nem baixa latência.

## Licença

Este projeto está licenciado sob a licença MIT. Consulte o arquivo [LICENSE](./LICENSE).
