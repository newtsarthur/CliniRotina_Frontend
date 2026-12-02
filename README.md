# CliniRotina Frontend

![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?logo=shadcnui&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

> **CliniRotina** — Sistema de organização de rotinas de saúde para idosos (projeto da faculdade).  
> Frontend em **React + Vite + TypeScript**, estilizado com **Tailwind CSS** e componentes **shadcn/ui**. Deploy na **Vercel** (SPA rewrite).

---

## 📁 Estrutura de pastas

```
CliniRotina_Frontend/
├── public/                     # Assets estáticos
├── src/
│   ├── components/             # Componentes reutilizáveis
│   │   ├── ui/                 # Componentes base shadcn/ui (Button, Dialog, Table, etc.)
│   │   ├── AppLayout.tsx       # Layout principal com sidebar/header
│   │   ├── ProtectedRoute.tsx  # Wrapper de rotas autenticadas
│   │   └── SeletorIdoso.tsx    # Select de idosos vinculados
│   ├── pages/                  # Páginas/rotas da aplicação
│   │   ├── Login.tsx           # Tela de login
│   │   ├── Register.tsx        # Cadastro de usuário
│   │   ├── Medicamentos.tsx    # CRUD medicamentos + benchmarks paralelos
│   │   ├── Consultas.tsx       # CRUD compromissos médicos
│   │   ├── Vinculos.tsx        # Gestão de vínculos cuidador–idoso
│   │   ├── AcessoNegado.tsx    # Tela 403
│   │   └── NotFound.tsx        # Tela 404
│   ├── services/
│   │   └── api.ts              # Cliente Axios + tipos + endpoints
│   ├── hooks/                  # Custom hooks
│   ├── lib/                    # Utilitários (cn, etc.)
│   ├── App.tsx                 # Rotas + providers
│   ├── main.tsx                # Entry point
│   └── index.css               # Estilos globais + Tailwind
├── package.json                # Dependências e scripts
├── vercel.json                 # Configuração SPA rewrite
├── tsconfig.json               # Config TypeScript
├── vite.config.ts              # Config Vite
├── tailwind.config.ts          # Config Tailwind
└── .env                        # Variáveis de ambiente (não versionado)
```

---

## 🚀 Como rodar localmente

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variável de ambiente (opcional)
# Crie .env.local com: VITE_API_URL=http://localhost:8000
# O padrão já é http://localhost:8000

# 3. Subir o dev server
npm run dev
# Acesse: http://localhost:5173 (porta padrão do Vite)
```

---

## ⚙️ Variáveis de ambiente

| Variável | Obrigatória? | Padrão | Descrição |
|----------|:------------:|--------|-----------|
| `VITE_API_URL` | Não | `http://localhost:8000` | URL base da API (backend) |

> No arquivo `src/services/api.ts`: `const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000" });`

---

## 📦 Scripts do `package.json`

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia servidor de desenvolvimento (Vite) |
| `npm run build` | Build de produção (`vite build`) — gera pasta `dist/` |
| `npm run build:dev` | Build em modo development |
| `npm run lint` | Executa ESLint |
| `npm run preview` | Pré-visualiza build de produção localmente |

---

## 🌐 Deploy na Vercel

O projeto é um **SPA (Single Page Application)**. O `vercel.json` já configura o rewrite para `index.html`:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

- Build command: `npm run build` (já no `package.json`)
- Output directory: `dist`
- Variável `VITE_API_URL` deve apontar para a URL do backend na Vercel (ex.: `https://clinirotina-backend.vercel.app`)

---

## 🗺️ Páginas / Rotas principais

| Rota | Componente | Acesso | Descrição |
|------|------------|--------|-----------|
| `/` | `LoginPage` | Público | Redireciona para `/login` |
| `/login` | `LoginPage` | Público | Login com CPF + senha |
| `/register` | `RegisterPage` | Público | Cadastro (idoso ou cuidador) |
| `/medicamentos` | `MedicamentosPage` | **Protegida** | CRUD medicamentos + **benchmarks** |
| `/consultas` | `ConsultasPage` | **Protegida** | CRUD compromissos médicos |
| `/vinculos` | `VinculosPage` | **Protegida (Cuidador)** | Gerenciar vínculos com idosos |
| `*` | `NotFound` | — | 404 |
| Acesso negado | `AcessoNegado` | — | 403 (ex.: idoso tentando acessar `/vinculos`) |

> Rotas protegidas usam `ProtectedRoute` (verifica token no `localStorage`). Cuidador tem acesso a `/vinculos`; idoso é bloqueado.

---

## 💊 Tela **Medicamentos** — Benchmarks de Paralelismo

A página `/medicamentos` (`src/pages/Medicamentos.tsx`) contém **dois botões** que disparam os endpoints de paralelismo do backend e exibem os resultados em cards.

### Botão **"Benchmark CPU"**
Chama `GET /paralelismo/benchmark-adesao?registros=5000`.

**O que mostra (card):**
- **Modo usado**: `processos` (fork+Pipe), `threads` (fallback) ou `sequencial`
- **Speedup** (destaque): `tempo_sequencial / tempo_paralelo` — ex.: `2.17x`
- **Núcleos**: `utilizados / disponíveis` — ex.: `4 / 4`
- **Ambiente**: `local` ou `vercel`
- **Tempos**: sequencial e paralelo (ms)
- **Registros processados**: total de slots de medicamento
- **Resultados idênticos**: ✓ Sim / ✗ Não (**deve ser sempre Sim**)
- **Aviso discreto** (amarelo) se `motivo_fallback` existir (ex.: "OSError: [Errno 38] Function not implemented" na Vercel)

**Como interpretar:**
- **Speedup > 1.x** = paralelismo funcionou (ganho real de CPU).
- **Speedup ≈ 1.0 na Vercel** = **esperado** (poucos núcleos em serverless).
- **Resultados idênticos = false** = **bug** na divisão de trabalho (loop externo mal particionado).
- **Modo "threads" com aviso** = fallback automático por limitação do ambiente.

---

### Botão **"Dashboard Concorrente"**
Chama `GET /paralelismo/dashboard-concorrente/{id_idoso}` (usa o primeiro idoso vinculado do cuidador logado).

**O que mostra (card):**
- **Speedup** (destaque): ganho de concorrência I/O — ex.: `3.53x`
- **Tempos**: sequencial vs concorrente (ms)
- **Seções com erro**: contagem de tabelas que falharam
- **Lista de erros** (vermelho, se houver): por tabela (`medicamento`, `horario_rotina`, `registro_adesao`, `compromisso_medico`)

**Como interpretar:**
- **Speedup alto (2x–4x+)** = **concorrência I/O funcionando** (queries simultâneas ao Supabase).
- **Speedup ≈ 1.0** = possível latência muito baixa ou apenas 1 query dominante.
- **Erros** não derrubam a rota; o dashboard mostra o que conseguiu buscar.

> **Dica:** Em ambiente local com 4+ núcleos, o **Benchmark CPU** costuma dar 2x–3x speedup. Na Vercel, costuma dar ~1x. O **Dashboard Concorrente** dá speedup real nos **dois** ambientes.

---

## 👥 Equipe

- **Arthur Belo** — *Desenvolvedor*
- **Bruno Lourenço** — *Desenvolvedor*
- **Jean Ricardo** — *Desenvolvedor*
- **Thiago Vinicius** — *Desenvolvedor*
- **Victor Gouveia** — *Desenvolvedor*

---

## 📸 Capturas de tela

<!-- preencher -->
| Tela | Imagem |
|------|--------|
| Login | `![Login](docs/login.png)` |
| Medicamentos (com benchmark) | `![Medicamentos](docs/medicamentos-benchmark.png)` |
| Dashboard Concorrente | `![Dashboard](docs/dashboard-concorrente.png)` |

---

## 📄 Licença

Projeto acadêmico — uso educacional.