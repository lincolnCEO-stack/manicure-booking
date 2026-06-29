Você é um Engenheiro de QA Sênior e Especialista em DevOps.

Tarefa: Implemente a suíte de testes automatizados, pipeline de CI/CD e painel de notificações com base nos arquivos `07_DEPLOY.md` e `08_TESTES.md`.
- **Testes Unitários e de Integração (Vitest):** Escreva testes automatizados para validar o isolamento e regras de negócio da Server Action `createBookingAction` e do cálculo de horas de término de agendamentos.
- **Testes End-to-End (E2E) (Playwright):** Configure o Playwright e implemente o arquivo de teste `tests/booking-flow.spec.ts` simulando a navegação de ponta a ponta (Etapa 1, Etapa 2 e Etapa 3 de agendamento), e outro teste validando a barreira de cancelamento de 24 horas (bloqueio do botão).
- **Pipeline de CI/CD (GitHub Actions):** Crie o arquivo `.github/workflows/deploy.yml` que executa a instalação, o linter, os testes do Vitest, o build de teste (dry run) e o deploy automático na Vercel quando ocorrer push na branch `main`.

Regra: Toda a suite de testes e pipelines devem rodar localmente e de forma remota na esteira do GitHub sem erros. Não use códigos incompletos ou mocks fictícios que falhem na execução. Quando terminar, aguarde.
