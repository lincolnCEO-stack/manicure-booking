# 04_FRONTEND - INTERFACE, FLUXOS E EXPERIÊNCIA DO USUÁRIO (UX)

## 1. Mapeamento de Telas
A aplicação é dividida em fluxos lógicos focados em conversão, facilidade de uso e administração:

1. **Landing Page Premium (Pública):** Apresentação institucional, galeria de inspirações, depoimentos de clientes e chamada de conversão imediata (CTA).
2. **Fluxo de Agendamento Modular (Público/Autenticado):** Assistente de agendamento em 3 etapas integradas.
3. **Login / Cadastro (Público):** Acesso simplificado (Magic Link, Google OAuth, E-mail/Senha).
4. **Dashboard do Cliente (Autenticado):** Painel do cliente para gerenciar agendamentos futuros, consultar histórico e realizar cancelamentos permitidos pela regra de negócio.
5. **Dashboard do Profissional (Autenticado/Restrito):** Painel focado na agenda de atendimentos do profissional logado.
6. **Dashboard Admin (Autenticado/Restrito/ERP):** Visão completa do salão, faturamento e calendário drag-and-drop.
7. **Tela de Carregamento Global:** Transição de rotas fluida com skeleton loaders customizados e o logotipo "Eagle" animando suas asas em loop suave.

---

## 2. Detalhamento e Especificações Técnicas por Tela

### A. Landing Page Premium
- **Objetivos de Conversão:** Direcionar 80% do tráfego para a jornada de agendamento em menos de 1 clique através do botão "Agendar Agora".
- **UX Wireframe Mental:**
  - *Seção 1 (Hero):* Título marcante em Playfair Display com autoescrita ("Sua beleza esculpida em detalhes"). Logotipo animado Eagle no topo esquerdo. CTA centralizado "Reservar Experiência".
  - *Seção 2 (Espaço 3D):* Canvas interativo com o modelo da mão onde o cliente escolhe e personaliza formatos de unha (Stiletto, Amendoada) de forma lúdica.
  - *Seção 3 (Serviços em Destaque):* Grid neumórfico contendo serviços populares, durações e preços.
  - *Seção 4 (Depoimentos & Galeria):* Carrossel de avaliações reais e mosaico dinâmico de fotos da galeria.
- **Acessibilidade:** Navegação por teclado (`Tab`) ativando focos visuais claros de cor rosa choque (`#E0115F`). Atributos `aria-label="Iniciar agendamento online"` no botão principal.

### B. Fluxo de Agendamento (Step-by-Step)
- **Objetivo:** Conclusão segura em menos de 45 segundos.
- **Etapa 1: Serviços**
  - Grid de seleção de serviços filtrado por Categorias (Manicure, Pedicure, Alongamentos).
  - Integração lateral (ou modal flutuante) do Canvas 3D de unhas para visualização do formato/estilo escolhido.
- **Etapa 2: Profissionais**
  - Cards 3D isométricos com foto, nome e especialidades do profissional.
  - Efeito suave de rotação no cursor do mouse.
- **Etapa 3: Data e Horário**
  - Calendário personalizado com dias de funcionamento habilitados.
  - Grid de horários ativos exibidos como "botões neumórficos vítreos".
  - Exibição de avatares flutuantes (30% de opacidade) se outro usuário estiver visualizando o mesmo horário.
- **Estados da Interface:**
  - *Loading:* Skeleton loaders que replicam exatamente as dimensões dos cards de profissionais/serviços.
  - *Empty:* Mensagem amigável com ilustrações vetoriais caso não haja profissionais disponíveis na categoria selecionada.
  - *Error:* Alertas Toast na cor magenta com opções de "Tentar Novamente" sem perder o progresso das etapas anteriores.

### C. Dashboard do Cliente
- **Objetivo:** Autoatendimento de reservas e fidelização.
- **Estrutura:**
  - Seção superior com saudações personalizadas e contador de pontos/visitas.
  - Grid de "Agendamentos Futuros". Exibe botões de "Remarcar" ou "Cancelar". O botão de cancelar exibe alerta caso esteja a menos de 24 horas do atendimento (regra de bloqueio).
  - Tabela simples com "Histórico de Atendimentos" com botão "Avaliar Serviço" (abre modal para enviar depoimento).

### D. Tela de Carregamento Global (Page Transitions)
- **Funcionamento:**
  - Ao mudar de rota, a tela atual esmaece (`opacity: 0`) com Framer Motion.
  - Uma tela de transição de cor Rosa Ultra-Claro (`#FFF5F7`) desliza de baixo para cima com o logotipo vetorial Eagle executando uma pulsação linear e sutil nas asas.
  - A nova tela carrega com animação de subida suave (`y: 0`, `opacity: 1`), eliminando qualquer visualização brusca de layout inacabado (sem FOUC - Flash of Unstyled Content).
