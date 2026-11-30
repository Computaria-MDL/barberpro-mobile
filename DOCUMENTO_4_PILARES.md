# 📑 DOCUMENTAÇÃO OFICIAL DOS 4 PILARES — BARBERPRO MOBILE

> **Disciplina / Trabalho Prático Final de Desenvolvimento Mobile**  
> **Tema:** Extensão Móvel Nativa do Sistema de PDV e Gestão BarberPro  
> **Squad:** Equipe BarberPro Mobile  

---

## 🏛️ PILAR 1: MOTIVAÇÃO DO PROJETO

### 1. Contexto & Cenário
O setor de beleza e barbearias masculinas vivenciou uma expansão vertiginosa nos últimos anos, exigindo agilidade no fluxo de atendimento. O sistema original BarberPro contava com uma solução web sólida, porém dependente de computadores ou do navegador do celular.

### 2. Dor Real Sanada
- Filas na recepção para confirmar se o cliente chegou.
- Dificuldade do barbeiro em verificar seus próprios horários e receita em tempo real na bancada de corte.
- Lentidão em conexões de internet móvel instáveis.

### 3. Por que esta solução DEVE existir no Mobile?
- **Agilidade via QR Code:** O cliente chega e apresenta seu código na tela do celular; a câmera do aplicativo faz o check-in em menos de 1 segundo.
- **Autenticação Instantânea:** Barbeiros não precisam digitar senhas longas com as mãos ocupadas; o reconhecimento facial/digital desbloqueia o sistema na bancada.
- **Operação Desconectada:** O app armazena tudo em cache local (`AsyncStorage`). Se a internet cair, o atendimento não para.
- **Cálculo de Proximidade:** GPS calcula em tempo real a distância entre o cliente e a barbearia.

---

## 👥 PILAR 2: O GRUPO DE DESENVOLVIMENTO & MATRIZ RACI

### Integrantes e responsabilidades propostas

| Nome completo | Matrícula | GitHub | Papel |
|---|---|---|---|
| Daniel André Santos Ferreira | 43645186 | [@logdanieldev](https://github.com/logdanieldev) | Design da interface, componentes visuais e feedback por vibração |
| Lohan Prado da Silva | 42700663 | [@konanzin012](https://github.com/konanzin012) | Telas, navegação e gestos da agenda, com teste dos fluxos |
| Nicolas Cardoso Cabral | 42885655 | [@xNICKs-dev](https://github.com/xNICKs-dev) | Hooks, persistência offline e validação de horários |
| João Francisco Rezende Telles | 41978544 | [@telles-DEV](https://github.com/telles-DEV) | Check-in por QR, GPS e testes de permissões |
| Felipe Cesar Moraes da Cruz | 49083929 | [@felipecesarr12-alt](https://github.com/felipecesarr12-alt) | Calendário de agendamentos e validação de datas |

*Divisão proposta para confirmação do grupo. Biometria e notificações ficam com Lohan e Nicolas, respectivamente. Todos revisam os testes e a documentação.*

## 🛠️ PILAR 3: DESAFIOS OCORRIDOS NO DESENVOLVIMENTO

### 1. Permissões de Hardware em Android e iOS
- **Obstáculo:** Tratamento assíncrono das permissões nativas de câmera e localização sem gerar crash na abertura da tela.
- **Resolução:** Utilização de hooks oficiais (`useCameraPermissions` do `expo-camera` e checagem prévia no `expo-location`), exibindo uma interface elegante de solicitação de permissão antes da renderização do componente de hardware.

### 2. Validação de Choques de Horários no Client-side Offline
- **Obstáculo:** Evitar que dois clientes agendem o mesmo barbeiro no mesmo horário sem ter que aguardar resposta do servidor remoto.
- **Resolução:** Implementação de algoritmo no serviço `offlineStorage.ts` que calcula a sobreposição de intervalos (`data`, `horario` e `tempo_duracao`) diretamente na fila local antes de gravar.

### 3. Feedback Tátil sem Engasgos na Interface
- **Obstáculo:** Algumas chamadas de vibração causavam pequenos engasgos em aparelhos mais modestos.
- **Resolução:** Encapsulamento do `expo-haptics` com tratamento de erro silencioso e execução assíncrona desacoplada do ciclo de renderização.

---

## 🏆 PILAR 4: BENCHMARKING DE MERCADO & DIFERENCIAL COMPETITIVO

### Mapeamento dos Concorrentes:
1. **App Concorrente A (SaaS Tradicional de Barbearia):**
   - *Pontos Positivos:* Funcionalidades abrangentes.
   - *Críticas dos Usuários:* Interface sobrecarregada, lentidão excessiva, pura WebView encapsulada, cobrança de mensalidades abusivas e ausência de modo offline.
2. **App Concorrente B (Plataforma Genérica de Agendamento):**
   - *Pontos Positivos:* Design moderno.
   - *Críticas dos Usuários:* Falta de foco nas peculiaridades de uma barbearia (duração dos cortes, especialidade por barbeiro e cálculo de comissões/receita).

### Proposta Única de Valor (UVP) do BarberPro Mobile:
- **Experiência Nativa Real:** Não é um WebView. É 100% React Native fluido a 60fps.
- **Check-in Óptico com QR Code:** Elimina a espera na recepção.
- **Resiliência Offline:** O barbeiro atende e finaliza cortes mesmo se a barbearia estiver sem sinal de internet.
- **Design Autêntico:** Dark mode refinado com identidade visual profissional inspirada nas barbearias modernas.
