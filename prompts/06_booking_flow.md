Você é um Desenvolvedor Frontend Especialista em React, Three.js (React Three Fiber) e Supabase Realtime.

Tarefa: Implemente o Fluxo de Agendamento Modular em 3 Etapas (`src/app/(booking)/agendamento/page.tsx` ou similar em `src/features/booking/`) com base nos arquivos `02_DESIGN_SYSTEM.md` e `04_FRONTEND.md`.
- **Etapa 1: Seleção de Serviço e Formato/Estilo 3D**
  - Grid neumórfico de serviços agrupados por categoria.
  - Espaço 3D integrado (WebGL/Three.js) com uma mão/pé virtual interativo 3D onde o cliente pode rotacionar e selecionar formatos de unha (Stiletto, Almond, Square, Coffin) e pinturas em tempo real para pré-visualização.
- **Etapa 2: Seleção de Profissional**
  - Grid de cards com rotação isométrica 3D suave com perspectiva no hover do mouse.
- **Etapa 3: Data, Horário e Confirmação**
  - Calendário personalizado e grid de horários ativos neumórficos vítreos.
  - Integre o canal do Supabase Realtime para exibir avatares flutuantes sutis (opacidade 30%) sobre horários específicos que outros usuários estejam visualizando ou agendando no mesmo instante.
  - Finalize integrando a Server Action de agendamento atômico e exiba a tela de sucesso/confirmação.

Regra: Lide com estados de loading (skeletons), erros transacionais do banco e telas vazias. Garanta que o visualizador 3D seja responsivo em telas mobile. Quando terminar, aguarde.
