import { test, expect } from "@playwright/test";

test.describe("Jornada do Usuário - Agendamento Premium", () => {
  test("deve navegar da landing page até a confirmação de agendamento em 3 etapas", async ({ page }) => {
    // 1. Carregar a Landing Page
    await page.goto("/");
    
    // Validar título principal na Hero
    const mainHeading = page.locator("h1");
    await expect(mainHeading).toBeVisible();
    await expect(mainHeading).toContainText("A arte de esculpir sua beleza em detalhes");

    // 2. Clicar no botão para iniciar agendamento
    const ctaButton = page.locator("button:has-text('Iniciar Agendamento')");
    await expect(ctaButton).toBeVisible();
    await ctaButton.click();

    // Validar redirecionamento de rota para /agendamento
    await page.waitForURL("**/agendamento");
    await expect(page).toHaveURL(/\/agendamento/);

    // ETAPA 1: Selecionar Serviço
    // Clicar no primeiro serviço da lista ("Manicure Clássica Premium")
    const servicoCard = page.locator("h3:has-text('Manicure Clássica Premium')");
    await expect(servicoCard).toBeVisible();
    await servicoCard.click();

    // Avançar para Etapa 2
    const nextButton = page.locator("button:has-text('Próximo Passo')");
    await expect(nextButton).toBeVisible();
    await nextButton.click();

    // ETAPA 2: Selecionar Profissional
    // Escolher a profissional Mariana Silva
    const proCard = page.locator("h3:has-text('Mariana Silva')");
    await expect(proCard).toBeVisible();
    await proCard.click();

    // Avançar para Etapa 3
    await nextButton.click();

    // ETAPA 3: Selecionar Data e Horário
    // Preencher o input de data (dia de amanhã para evitar restrição de data passada)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split("T")[0];
    
    const dateInput = page.locator("input[type='date']");
    await expect(dateInput).toBeVisible();
    await dateInput.fill(dateString);

    // Selecionar um horário disponível (ex: 14:00)
    const timeButton = page.locator("button:has-text('14:00')");
    await expect(timeButton).toBeVisible();
    await timeButton.click();

    // Preencher observações
    const obsTextarea = page.locator("textarea[placeholder*='Ex: alergia']");
    await expect(obsTextarea).toBeVisible();
    await obsTextarea.fill("Desejo esmalte vegano, se disponível.");

    // Confirmar Reserva (Etapa de submissão)
    const confirmButton = page.locator("button:has-text('Confirmar Reserva')");
    await expect(confirmButton).toBeVisible();
    await confirmButton.click();

    // ETAPA 4: Tela de Sucesso
    // Validar a confirmação na tela
    const successTitle = page.locator("h2:has-text('Reserva Confirmada!')");
    await expect(successTitle).toBeVisible();

    const summaryCard = page.locator("h4:has-text('Resumo do Atendimento')");
    await expect(summaryCard).toBeVisible();
  });
});
