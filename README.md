# Be The Hero — Mobile

App mobile em Expo SDK 55 para doadores visualizarem casos de ONGs cadastradas e entrarem em contato via WhatsApp ou e-mail. Faz parte do refactor do projeto Be The Hero (tutorial Rocketseat — Semana OmniStack 11, 2020), que moderniza os 3 subprojetos para stacks de 2026, mantendo paridade funcional 1:1.

> Este app consome a API em `../bethehero-api/` — veja o README daquele projeto para detalhes do contrato HTTP.

---

## 1. Visão Geral

Cliente móvel read-only que consome a API REST do `bethehero-api`. Apresenta ao doador uma lista paginada de casos de ajuda (incidents) e, ao selecionar um caso, oferece ações de contato direto com a ONG responsável via WhatsApp (deep-link nativo) ou aplicativo de e-mail nativo via `expo-mail-composer`.

**Quem usa:** Qualquer pessoa que instale o app (sem autenticação — app puramente de visualização e contato).

**O que o app faz:**

- Exibe uma lista paginada de casos (`FlatList` com infinite scroll via `onEndReached`)
- Lê o total de casos do header `X-Total-Count` para saber quando parar a paginação
- Formata valores monetários em pt-BR / BRL usando `Intl.NumberFormat` nativo do Hermes
- Na tela de detalhe, permite contato com a ONG via WhatsApp (`Linking.openURL('whatsapp://send?...')`) ou e-mail (`expo-mail-composer`)
- Navega entre duas telas com Stack Navigator v7 tipado via `RootStackParamList`

**O que o app NÃO faz:**

- Não tem autenticação (app read-only)
- Não tem backend próprio (depende do `bethehero-api` em `EXPO_PUBLIC_API_URL`)
- Não permite criar, editar ou deletar casos

**Paridade 1:1 com o app original:** Mesmo layout, mesmas strings em pt-BR, mesmas cores (`#E02041`), mesma lógica de paginação — apenas a stack foi modernizada (SDK 36 → SDK 55).

---

## 2. Stack

| Camada | Tecnologia | Versão exata (package.json) |
|--------|------------|------------------------------|
| Framework | Expo SDK | `~55.0.15` |
| Runtime | React Native | `0.83.4` (resolvido pelo Expo SDK 55 via `npx expo install --fix`) |
| UI | React | `19.2.0` |
| Linguagem | TypeScript | `~5.9.2` |
| Navegação | @react-navigation/native | `^7.2.2` |
| Navegação (stack) | @react-navigation/stack | `^7.8.10` |
| HTTP | axios | `1.15.0` (pinado — proteção contra supply-chain CVE de mar/2026) |
| Config runtime | expo-constants | `~55.0.14` |
| E-mail | expo-mail-composer | `~55.0.13` |
| Testes (preset) | jest-expo | `~55.0.16` |
| Testes (renderização) | @testing-library/react-native | `^13.3.3` |
| Cobertura | Jest coverage (v8/istanbul) | — |

**Dependências nativas de suporte:**

| Pacote | Versão |
|--------|--------|
| react-native-gesture-handler | `~2.30.0` |
| react-native-reanimated | `4.2.1` |
| react-native-screens | `~4.23.0` |
| react-native-safe-area-context | `~5.6.2` |
| react-native-worklets | `0.7.2` |
| @react-native-masked-view/masked-view | `0.3.2` |
| @expo/vector-icons | `^15.0.2` |

**Notas importantes sobre versões:**

- O ROADMAP de planejamento citava React Native 0.83 — confirmado correto: `expo-doctor` do SDK 55 exige e resolve `react-native@0.83.4`.
- O planning inicial também mencionava 0.77 em alguns documentos — isso estava errado. A versão real instalada e testada é `0.83.4`.
- `expo-modules-core` é uma dependência transitiva do `expo` e **não deve** ser instalada diretamente (o `expo-doctor` verifica isso).
- `axios@1.15.0` é pinado na versão exata (sem `^` ou `~`) para evitar regressão para versões comprometidas.
- O polyfill `intl` do projeto original foi removido — Hermes (engine JS padrão do RN 0.77+) já inclui `Intl` nativo com suporte a `Intl.NumberFormat`.
- `Linking` do `react-native` core é usado para o deep-link do WhatsApp (não `expo-linking`) — mantendo paridade com o projeto original.

---

## 3. Arquitetura

Projeto **managed workflow** do Expo (sem ejection / sem bare workflow), dividido em módulos por responsabilidade:

```
bethehero-mobile/
├── App.tsx                     # GestureHandlerRootView → <Navigation />
├── index.ts                    # Ponto de entrada (registerRootComponent)
├── app.config.ts               # Config dinâmica do Expo + EXPO_PUBLIC_API_URL
├── babel.config.js             # preset-expo + reanimated/plugin
├── jest.config.js              # jest-expo preset + coverage thresholds
├── tsconfig.json               # TypeScript config (strict)
├── .env.example                # Template de variáveis de ambiente
├── assets/                     # logo, splash, ícones (icon.png, splash.png, etc.)
└── src/
    ├── services/
    │   └── api.ts              # axios client — baseURL via expo-constants
    ├── types/
    │   ├── api.ts              # Ong, Incident (shapes derivados do contrato HTTP)
    │   └── navigation.ts       # RootStackParamList tipado para Stack v7
    ├── utils/
    │   └── formatters.ts       # formatBRL via Intl.NumberFormat pt-BR (Hermes nativo)
    ├── navigation/
    │   └── index.tsx           # Stack.Navigator tipado com RootStackParamList
    ├── screens/
    │   ├── Incidents/
    │   │   ├── index.tsx       # FlatList + infinite scroll + paginação
    │   │   └── styles.ts       # StyleSheet.create para a tela de lista
    │   └── Detail/
    │       ├── index.tsx       # Detalhe do caso + WhatsApp + e-mail
    │       └── styles.ts       # StyleSheet.create para a tela de detalhe
    └── __tests__/
        ├── setup.ts            # Mocks globais (expo-constants, expo-mail-composer, icons)
        ├── __mocks__/
        │   └── empty.js        # Stub vazio para expo/virtual/streams (axios no Node 24)
        ├── api.test.ts         # src/services/api — baseURL de expo-constants
        ├── api-fallback.test.ts # src/services/api — branch de fallback ??
        ├── formatters.test.ts  # formatBRL — pt-BR, BRL, valores limite
        ├── navigation.test.tsx # Stack.Navigator v7 smoke test
        ├── Incidents.test.tsx  # Lista, paginação, navegação, BRL, erro
        └── Detail.test.tsx     # params, WhatsApp, e-mail, goBack
```

**Fluxo de dados:**

```
App.tsx
  └─ GestureHandlerRootView
       └─ Navigation (Stack v7)
            ├─ Screen "Incidents" → src/screens/Incidents/index.tsx
            │    └─ useEffect → api.get('/incidents?page=N')
            │         └─ src/services/api.ts (axios, baseURL de expo-constants)
            │              └─ GET http://<EXPO_PUBLIC_API_URL>/incidents?page=N
            │                   └─ bethehero-api (Phase 1)
            │    └─ FlatList → cards dos incidents
            │    └─ onEndReached → carrega próxima página (enquanto total > atual)
            │    └─ onPress → navigation.navigate('Detail', { row: incident })
            └─ Screen "Detail" → src/screens/Detail/index.tsx
                 └─ route.params.row → exibe dados do incident
                 └─ Botão WhatsApp → Linking.openURL('whatsapp://send?...')
                 └─ Botão E-mail → MailComposer.composeAsync({ to, subject })
                 └─ Botão Voltar → navigation.goBack()
```

**Padrão de tipagem de navegação:**

```typescript
// src/types/navigation.ts
export type RootStackParamList = {
  Incidents: undefined;
  Detail: { row: Incident };
};
```

As telas usam `NativeStackScreenProps<RootStackParamList, 'NomeDaTela'>` para tipagem segura dos props `navigation` e `route`. O Stack.Navigator em `src/navigation/index.tsx` usa `createStackNavigator<RootStackParamList>()` do `@react-navigation/stack` (não o native stack) para preservar paridade visual com o projeto original.

---

## 4. Setup

### Pré-requisitos

| Requisito | Versão mínima | Observação |
|-----------|---------------|------------|
| Node.js | 20 LTS (ou 22 LTS) | `node --version` |
| npm | 10+ | `npm --version` |
| Expo Go | Última versão | Instalar no celular via App Store / Google Play |
| Android Emulator | API 33+ | Ou iOS Simulator (macOS + Xcode 15+) |
| bethehero-api | Rodando | Ver `../bethehero-api/README.md` |

> O `bethehero-api` deve estar rodando e acessível pelo dispositivo/emulador antes de iniciar o app mobile. Veja a seção **Variáveis de Ambiente** para configurar a URL correta.

### Instalação

```bash
# Na raiz do monorepo (ou diretamente na pasta do mobile):
cd bethehero-mobile

# Instalar dependências
npm install

# Copiar o template de variáveis de ambiente
cp .env.example .env

# Editar .env para apontar EXPO_PUBLIC_API_URL para onde a API está rodando
# (ver seção "Variáveis de Ambiente" abaixo)
```

### Rodando em desenvolvimento

```bash
# Iniciar o Metro bundler e o Expo dev tools
npx expo start
```

Após iniciar, escolha o destino:

| Tecla | Destino |
|-------|---------|
| `i` | iOS Simulator (requer macOS + Xcode) |
| `a` | Android Emulator |
| Escanear QR code | Dispositivo físico com Expo Go (mesma rede WiFi) |
| `w` | Navegador web (funcionalidade limitada — apenas para debug) |

**Tunnel mode** (quando o computador e o dispositivo estão em redes diferentes):

```bash
npx expo start --tunnel
```

O Expo cria um túnel público via ngrok. Use a URL do tunnel como `EXPO_PUBLIC_API_URL` para o caso de a API também precisar ser acessada de fora da LAN.

---

## 5. Variáveis de Ambiente

O app lê a URL da API via variável de ambiente em tempo de build (Expo SDK 55 com prefixo `EXPO_PUBLIC_`).

### Arquivo `.env`

Crie um arquivo `.env` na raiz de `bethehero-mobile/` baseado no `.env.example`:

```dotenv
# URL base da API — sem barra final
EXPO_PUBLIC_API_URL=http://localhost:3333
```

> **Atenção:** O arquivo `.env` está no `.gitignore` e nunca deve ser versionado. Use `.env.example` como referência para novos clones.

### Valores por ambiente

| Ambiente | Valor de `EXPO_PUBLIC_API_URL` |
|----------|-------------------------------|
| iOS Simulator (mesma máquina) | `http://localhost:3333` |
| Android Emulator (AVD padrão) | `http://10.0.2.2:3333` — `10.0.2.2` é o alias do Android Emulator para `localhost` do host |
| Dispositivo físico (Expo Go, mesma rede WiFi) | `http://<IP_LAN_DA_SUA_MAQUINA>:3333` — descubra com `ip addr` (Linux) ou `ifconfig` (macOS) |
| API acessada via tunnel (ngrok/Expo tunnel) | URL completa do tunnel, ex: `https://abc123.ngrok.io` |

### Como o valor chega ao axios

O `app.config.ts` expõe o valor via `Constants.expoConfig.extra.apiUrl`:

```typescript
// app.config.ts (simplificado)
extra: {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3333',
}
```

O `src/services/api.ts` lê dessa configuração via `expo-constants`:

```typescript
// src/services/api.ts (simplificado)
import Constants from 'expo-constants';

const baseURL =
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ??
  'http://localhost:3333';

export default axios.create({ baseURL });
```

O fallback `http://localhost:3333` garante que o app não quebre em ambientes onde a variável de ambiente não foi definida (por exemplo, builds de CI sem `.env`).

---

## 6. Comandos

### Desenvolvimento

| Comando | Função |
|---------|--------|
| `npm start` ou `npx expo start` | Inicia o Metro bundler e o Expo dev tools |
| `npm run ios` | Inicia com iOS Simulator direto (requer macOS + Xcode) |
| `npm run android` | Inicia com Android Emulator direto |
| `npm run web` | Inicia no navegador (modo experimental) |

### Qualidade de código

| Comando | Função |
|---------|--------|
| `npx tsc --noEmit` | Verifica erros de tipo TypeScript sem gerar arquivos |
| `npx expo-doctor` | Valida compatibilidade de todos os pacotes com Expo SDK 55 |
| `npm audit --omit=dev` | Verifica vulnerabilidades nas dependências de produção |

### Testes

| Comando | Função |
|---------|--------|
| `npm test` | Roda todos os testes Jest uma vez |
| `npm run test:watch` | Roda Jest em modo watch (re-executa ao salvar) |
| `npm run test:coverage` | Roda testes com relatório de cobertura |
| `npm run test:ci` | Roda testes em modo CI (com cobertura, sem interatividade) |

---

## 7. Contrato HTTP

O app mobile consome apenas **um endpoint** da API `bethehero-api`. O contrato completo (shapes de request/response, status codes, validações, headers críticos) está definido e verificado por testes de contrato em `bethehero-api/tests/` — veja `../bethehero-api/README.md` para a documentação completa.

### Endpoint consumido

| Método | Rota | Tela | Paginação |
|--------|------|------|-----------|
| `GET` | `/incidents?page=N` | `src/screens/Incidents/index.tsx` | Página 1-based, 10 itens por página |

### Header de resposta crítico

| Header | Tipo | Uso |
|--------|------|-----|
| `x-total-count` | string numérica | Total de incidents existentes no banco — usado para parar o infinite scroll |

> **Atenção:** `x-total-count` é retornado como **string** pelo servidor. O app faz cast obrigatório com `Number()` antes de comparar com `incidents.length`. Nunca use `parseFloat()` — use `Number()`.

### Shape do item na lista

```typescript
// src/types/api.ts
interface Ong {
  id: string;        // hex de 8 chars, ex: "a1b2c3d4"
  name: string;
  email: string;
  cellphone: string;
  city: string;
  uf: string;        // UF com 2 chars, ex: "SP"
  created_at: string; // ISO 8601
}

interface Incident {
  id: number;          // integer auto-increment
  title: string;
  description: string;
  value: string;       // decimal como STRING — ex: "1500.00"
                       // use Number() + Intl.NumberFormat para formatar como BRL
  created_at: string;  // ISO 8601
  ong: Ong;            // objeto aninhado — ONG dona do caso
}
```

### Fluxo de paginação

```
Página 1: GET /incidents?page=1
  → [10 incidents]
  → Header: x-total-count: "47"

FlatList exibe os 10 primeiros.
onEndReached é chamado → incidents.length (10) < Number('47') → carrega página 2.

Página 2: GET /incidents?page=2
  → [10 incidents]
FlatList exibe 20 no total.
...

Página 5: GET /incidents?page=5
  → [7 incidents]
FlatList exibe 47 no total.
incidents.length (47) >= Number('47') → para de paginar.
```

### Ações de contato

A tela de detalhe não faz chamadas HTTP adicionais. Os dados necessários para as ações de contato chegam via `route.params.row` (o objeto `Incident` com o `ong` aninhado):

| Ação | API nativa usada | Dados do params |
|------|-----------------|-----------------|
| WhatsApp | `Linking.openURL('whatsapp://send?phone=<cellphone>&text=...')` | `row.ong.cellphone`, `row.title`, `row.ong.name` |
| E-mail | `MailComposer.composeAsync({ to: [email], subject, body })` | `row.ong.email`, `row.title`, `row.ong.name`, `row.value` (formatado em BRL) |

---

## 8. Testes

### Framework e ferramentas

| Ferramenta | Papel |
|------------|-------|
| **Jest 29** | Runner de testes |
| **jest-expo 55** | Preset Jest para projetos Expo (transforma, mocks de módulos nativos) |
| **@testing-library/react-native 13** | Renderização de componentes e queries por texto/role/testID |
| **@types/jest 29** | Tipagem TypeScript para APIs do Jest |

### Estrutura de testes

```
src/__tests__/
├── setup.ts                # Mocks globais (executado antes de cada suite)
├── __mocks__/
│   └── empty.js            # Módulo vazio para expo/virtual/streams
├── api.test.ts             # services/api — baseURL lida de expo-constants
├── api-fallback.test.ts    # services/api — branch de fallback quando Constants é undefined
├── formatters.test.ts      # utils/formatters — formatBRL em pt-BR com casos limite
├── navigation.test.tsx     # navigation/index — Stack.Navigator renderiza sem crash
├── Incidents.test.tsx      # screens/Incidents — FlatList, paginação, navegação, erro
└── Detail.test.tsx         # screens/Detail — exibição, WhatsApp, e-mail, goBack
```

**Total: 6 suites, 28 testes.**

### Mocks principais (setup.ts)

```typescript
// Mocks globais aplicados a todos os testes:
jest.mock('expo-constants', () => ({
  default: { expoConfig: { extra: { apiUrl: 'http://test.local' } } }
}));

jest.mock('expo-mail-composer', () => ({
  composeAsync: jest.fn().mockResolvedValue({ status: 'sent' }),
}));

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather', // string como stub de componente
}));

// src/services/api é mockado nos testes de screen para isolar o axios:
jest.mock('../../services/api');
```

**Razão do mock de `expo/virtual/streams`:** O axios 1.15 inclui um fetch adapter que testa `ReadableStream.cancel()` ao ser importado. No ambiente de teste (Node 24), o stream polyfill do Expo tem semânticas incompatíveis com o `ReadableStream` nativo do Node 24. O mock mapeia o módulo para um objeto vazio, impedindo o crash sem afetar o comportamento de produção (o polyfill só é necessário em Hermes/browser).

### Thresholds de cobertura

Configurados em `jest.config.js` — o Jest falha se qualquer métrica ficar abaixo do limiar:

| Métrica | Limiar mínimo | Resultado atual |
|---------|---------------|-----------------|
| Lines | 90% | 100% (35/35) |
| Statements | 90% | 100% (39/39) |
| Functions | 90% | 100% (15/15) |
| Branches | 80% | 100% (8/8) |

### Rodando os testes

```bash
# Todos os testes (uma execução):
npm test

# Com relatório de cobertura interativo:
npm run test:coverage
open coverage/lcov-report/index.html   # abre o relatório HTML no navegador

# Em modo watch (re-executa ao salvar):
npm run test:watch

# Modo CI (sem interatividade, com cobertura — para pipelines):
npm run test:ci
```

### O que NÃO é testado automaticamente

| Funcionalidade | Razão | Verificação |
|----------------|-------|-------------|
| Deep-link WhatsApp de verdade | `Linking.openURL` é mockado nos testes | Smoke test manual em dispositivo real |
| Envio real de e-mail | `MailComposer.composeAsync` é mockado | Smoke test manual em dispositivo real |
| Renderização em dispositivo físico | Testes rodam em Node (JSDOM/React Test Renderer) | `npx expo start` + Expo Go |
| Comportamento da câmera / permissões | Fora do escopo do app atual | N/A |

---

## Verificação final da fase

Para confirmar que tudo está funcionando antes de declarar a fase completa:

```bash
# 1. Compatibilidade de pacotes com Expo SDK 55
npx expo-doctor
# Esperado: 17/17 checks passed. No issues detected!

# 2. Tipos TypeScript
npx tsc --noEmit
# Esperado: sem saída (exit 0)

# 3. Testes com cobertura
npm run test:coverage
# Esperado: 28 passed, coverage >= 90/80/90/90

# 4. Vulnerabilidades em produção
npm audit --omit=dev
# Esperado: found 0 vulnerabilities
```

---

**Projeto origem:** Tutorial Be The Hero — Semana OmniStack 11 (Rocketseat, 2020).
**Refactor:** 2026, preservando paridade funcional 1:1, modernizando a stack para Expo SDK 55 + React Native 0.83.4 + TypeScript + Jest.
