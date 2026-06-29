# 02_DESIGN_SYSTEM - IDENTIDADE VISUAL E DIRETRIZES DE DESIGN

## 1. Fundamentos Visuais
O design do **SaaS Premium de Agendamento** é estruturado sobre o minimalismo sofisticado, garantindo uma interface limpa, moderna e luxuosa. A estética geral é focada no contraste sutil, espaços em branco generosos, formas orgânicas e feedback tátil digital.

---

## 2. Paleta de Cores (Regra 60-30-10)
Para manter o equilíbrio visual e direcionar a atenção do usuário para as ações cruciais, aplicamos a regra clássica de harmonia de cores:

### 60% - Dominante (Fundo e Espaço Limpo)
- **Branco Neumórfico Suave:** `#FAFAFA` (Fundo primário para manter a clareza e elegância).
- **Rosa Ultra-Claro Cristalino:** `#FFF5F7` (Fundo secundário para diferenciação suave de seções e sensação de acolhimento).
*O site é predominantemente limpo, com alto contraste de iluminação e sombras suaves.*

### 30% - Estrutural e Tipográfico (Conteúdo e Bordas)
- **Rosa Velho Profundo:** `#4A373B` (Texto principal, títulos e elementos de peso visual).
- **Cinza Quartzito:** `#D4B2B8` (Bordas divisórias, ícones desabilitados, placeholders e textos secundários de tabelas).

### 10% - Acento (Pontos de Conversão e CTAs)
- **Rosa Choque Vibrante / Magenta Luxo:** `#E0115F` e `#FF2E93` (Aplicado estritamente em botões de ação principal, seleções ativas do agendamento e alertas importantes de microinteração).

---

## 3. Tipografia
- **Títulos Principais (Headings):** *Playfair Display* (Serif). Traz o aspecto de elegância editorial de marcas de moda e cosméticos premium.
- **Títulos Secundários e Dados (Body/Tables):** *Inter* ou *Outfit* (Sans-serif). Altamente legível em telas pequenas, ideal para tabelas de faturamento, calendários de agendamento e formulários.

---

## 4. Core de Motion & Animações (Orquestração Limpa)
As animações devem complementar a experiência sem criar distrações ou poluição visual. Cada movimento tem um propósito de feedback ou narrativa (Storytelling).

### A. Scrollytelling e Transições
- Transições de seção na Landing Page orquestradas via **GSAP ScrollTrigger**.
- Suave movimentação paralaxe de blocos textuais e imagens premium ao rolar a página verticalmente, dando uma sensação de profundidade tridimensional.

### B. Animações de Fundo e Ambiente
- Fundo com gradientes líquidos em movimento contínuo linear e suave utilizando shaders do Framer Motion.
- A opacidade é limitada a **5%** para assegurar que o conteúdo textual e os botões permaneçam perfeitamente legíveis e em destaque absoluto.

### C. Identidade Visual Animada (Logotipo Eagle)
- No cabeçalho e na tela de carregamento principal, o logotipo vetorial SVG da águia ("Eagle") é desenhado dinamicamente com a técnica de autoescrita (`stroke-dasharray` / `stroke-dashoffset`).
- Ao completar o contorno das linhas, as asas da águia sofrem uma transição por interpolação suave (morphing), dando uma sensação de desdobramento de asas tridimensional.

### D. Feedback de UI e Estados
- **Neumorfismo & Glassmorphism:** Cards de serviços e horários selecionados usam uma combinação de sombras neumórficas projetadas (interna e externa) e desfoque de fundo vítreo (`backdrop-filter: blur(8px)`).
- **Autoescrita de Chamada (Typing Effect):** O título principal da Hero Section digita a si mesmo dinamicamente ao carregar, atraindo os olhos do cliente imediatamente para a mensagem central.

### E. Interatividade Avançada e Colaboração Realtime
- **Hover Isométrico 3D:** Ao passar o cursor do mouse sobre os cards dos profissionais de estética, o card se inclina isometricamente em relação ao eixo da tela (`transform: perspective(1000px) rotateX(...) rotateY(...)`), simulando um painel interativo suspenso.
- **Avatares Flutuantes Realtime:** Para demonstrar alta procura, se outro cliente estiver navegando simultaneamente na mesma data e horário de agendamento de um profissional, avatares transparentes de opacidade suave (30%) flutuam levemente sobre o horário, atualizados em tempo real pelo Supabase Realtime.

### F. Inovação: Espaço 3D Visual (WebGL/Three.js)
- Uma seção integrada usando **React Three Fiber** que carrega um modelo tridimensional responsivo de uma mão ou pé realista.
- O cliente pode girar o modelo de forma isométrica através de controles de toque ou clique.
- Permite alternar dinamicamente entre diferentes **formatos de unha** (Stiletto, Almond, Square, Coffin) e **estilos de pintura/decoração** (Francesinha, Degradê, Matte, Brilhante), alterando texturas em tempo real na malha 3D.
- Essa ferramenta imersiva atua como auxílio visual no processo de escolha de serviços na Etapa 1 do agendamento.
