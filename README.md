# BarberPro Mobile

Aplicativo móvel do **BarberPro** (sistema de gestão de barbearia), feito em **React Native + Expo Router**.
O app **não é um web wrapper**: ele leva para o celular o que o site não consegue fazer — check-in por **câmera/QR Code**, **biometria**, **GPS**, **notificações locais**, **vibração (haptics)** e **modo offline**.

> **Proposta de valor:** o barbeiro e o administrador gerenciam a agenda do dia direto do bolso, confirmam o cliente que chegou em segundos (QR Code), entram com a digital e continuam trabalhando mesmo sem internet.

## Galeria

| Dashboard | Agenda | QR Check-in |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Agenda](docs/screenshots/agenda.png) | ![Scanner](docs/screenshots/scanner.png) |

| Novo agendamento | Perfil / GPS |
|---|---|
| ![Novo](docs/screenshots/novo-agendamento.png) | ![Perfil](docs/screenshots/perfil.png) |

## Recursos nativos (diferencial em relação ao site)

| Recurso | Biblioteca | Onde usar no app |
|---|---|---|
| Câmera e leitura de QR Code | `expo-camera` | Aba **QR Check-in** (confirma o agendamento) |
| Geolocalização e distância | `expo-location` | Aba **Mais** (distância até a barbearia) |
| Autenticação biométrica | `expo-local-authentication` | Tela de **Login** |
| Notificações locais agendadas | `expo-notifications` | **Novo agendamento** (confirmação + lembrete 30 min antes) |
| Feedback háptico | `expo-haptics` | Botões, confirmações e gestos |
| Modo offline e cache | `@react-native-async-storage/async-storage` | Todos os dados ficam salvos no aparelho |
| Ergonomia mobile | `expo-router` (Tabs) + gestos | Abas inferiores e **arrastar o cartão** na agenda (→ confirma, ← cancela) |

## Como rodar localmente

Pré-requisitos: **Node.js (LTS)** e o app **Expo Go** (compatível com o SDK 58) no celular.

```bash
# 1. Clone o repositório
git clone <URL-DO-REPOSITORIO>
cd barberpro-mobile

# 2. Instale as dependências
npm install
npx expo install --check

# 3. Inicie o projeto
npx expo start
```

Escaneie o QR Code com o Expo Go (Android) ou com a câmera do iPhone. Celular e computador devem estar na **mesma rede**.

Se a conexão ficar "carregando" (rede cabeada, redes virtuais, firewall), use o modo túnel, que exige uma conta gratuita no Expo:

```bash
npx expo start --tunnel
```

## Usuários de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Admin (vê tudo) | `admin@barberpro.com.br` | `admin123` |
| Barbeiro (vê só a própria agenda) | `carlos@barberpro.com.br` | `123456` |

Para testar o check-in, gere um QR Code (qualquer gerador online) com o texto `BARBERPRO:AGENDAMENTO:1`. Também é possível digitar o número do agendamento no campo da tela.

> A biometria reabre a sessão do último usuário que entrou com e-mail e senha neste aparelho.

## Estrutura do projeto

```
app/
├── _layout.tsx              # Root Stack + AuthProvider
├── (auth)/login.tsx         # Login e-mail/senha + biometria
├── (tabs)/                  # Bottom Tabs
│   ├── index.tsx            # Dashboard (métricas e receita)
│   ├── agendamentos.tsx     # Lista, busca, filtros e gestos
│   ├── scanner.tsx          # Câmera / QR Code
│   ├── novo-agendamento.tsx # Formulário com checagem de conflitos
│   └── perfil.tsx           # GPS, biometria e logout
└── modal-detalhes.tsx       # Detalhes do agendamento
components/SwipeableCard.tsx # Gesto de arrastar
hooks/                       # useAgendamentos, useDistanciaBarbearia
services/                    # offlineStorage, nativeFeatures, dateUtils
context/AuthContext.tsx      # Autenticação e papéis (Admin x Barbeiro)
```

## Dependências principais

`expo ~58`, `expo-router`, `react-native 0.88`, `react 19`, `expo-camera`, `expo-location`, `expo-local-authentication`, `expo-notifications`, `expo-haptics`, `expo-linking`, `expo-constants`, `expo-status-bar`, `@react-native-async-storage/async-storage`, `react-native-safe-area-context`, `react-native-screens`, `@expo/vector-icons`. A lista completa e as versões estão no `package.json`.

## Regras de negócio

- Conflito de horários por **sobreposição** (horário + duração do serviço) para o mesmo barbeiro e dia.
- Expediente padrão das **08:00 às 20:00**.
- Status do agendamento: `Pendente`, `Confirmado`, `Cancelado`.
- Modelo de dados compatível com o banco do site BarberPro (cliente, barbeiro, serviço, agendamento, usuário, configuração).

## Limitações conhecidas

- No **Expo Go** para Android, notificações *push* remotas não estão disponíveis (desde o SDK 53); o app usa notificações **locais**.
- Os dados ficam em `AsyncStorage` (modo offline). A sincronização com a API do site é um próximo passo.
- O Face ID no iPhone pode não funcionar dentro do Expo Go; a biometria foi testada no Android.

## Equipe

| Nome completo | Matrícula | GitHub | Papel |
|---|---|---|---|
| Daniel André Santos Ferreira | 43645186 | [@logdanieldev](https://github.com/logdanieldev) | Design da interface, componentes visuais e feedback por vibração |
| Lohan Prado da Silva | 42700663 | [@konanzin012](https://github.com/konanzin012) | Telas, navegação e gestos da agenda, com teste dos fluxos |
| Nicolas Cardoso Cabral | 42885655 | [@xNICKs-dev](https://github.com/xNICKs-dev) | Hooks, persistência offline e validação de horários |
| João Francisco Rezende Telles | 41978544 | [@telles-DEV](https://github.com/telles-DEV) | Check-in por QR, GPS e testes de permissões |
| Felipe Cesar Moraes da Cruz | 49083929 | [@felipecesarr12-alt](https://github.com/felipecesarr12-alt) | Calendário de agendamentos e validação de datas |

*Divisão proposta para confirmação do grupo. Biometria e notificações ficam com Lohan e Nicolas, respectivamente. Todos revisam os testes e a documentação.*

Documento dos 4 Pilares: [`docs/4-pilares-barberpro.pdf`](docs/4-pilares-barberpro.pdf)
