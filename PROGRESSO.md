# PROGRESSO.md: diário do projeto

## Etapas
- [x] 1. Marca e metas (10/12)
- [x] 2. Rascunho visual: Visão geral, Canais e Assets (10/12)
- [x] 3. Pasta do projeto, CLAUDE.md, GitHub e primeiro teste no Claude Code (10/12)
- [x] 4. Script de dados fictícios (10/12)
- [ ] 5. Visão geral de verdade (redesenhada em 11/12 como "sala de controle") + publicar no GitHub Pages (falta o push e ativar o Pages)
- [x] 6. Abas Canais e Assets (11/12)
- [x] 7. Textos da IA (Diagnóstico, Explicar, Recomendações, Pergunte ao analista) e selos (14/12)
- [ ] 8. Aba Sobre, README PT/EN, GIF, post do LinkedIn, racional do nome

## Diário
### 10/12
- Escopo, marca (Ipê) e metas definidos. Rascunho aprovado em `docs/rascunho-ipe.html`.
- Skill `frontend-design` (plugin oficial da Anthropic, versão 1.1.1) instalada no Claude Code, válida para todos os projetos deste computador.
- Estrutura de pastas criada (esqueleto, sem conteúdo do rascunho): `index.html`, `assets/`, `data/`, `scripts/`, READMEs.
- Decisão: arquivos separados por função; dados em `.js` para a página abrir com dois cliques.
- Decisão aprovada: gerador de dados em Python (`scripts/gerar_dados.py`, Python 3.9.6 já instalado; o Node não está).
- ~~Decisão aprovada: selos com pLTV/CAC e CAC (até R$ 25 / acima de R$ 32,50).~~ Substituída em 10/12, ver "Regra nova dos selos" abaixo.
- Etapa 4 concluída (ver abaixo).

### 10/12: etapa 4, gerador de dados
**Feito**
- Mudanças de escopo (registradas no ESCOPO.md): sem campanhas de Reengajamento; web é só web-to-app (a conta é sempre aberta no app, atribuída pelo MMP via link de rastreamento); funil web = cliques › visitas › instalações › contas › 1º depósito; vídeos com visualizações de 3 segundos (hook rate) e retenção 25/50/75/100%.
- Regra nova no CLAUDE.md: trabalhar direto no branch `main`.
- `scripts/gerar_dados.py` (Python puro, semente 20261209) grava `data/dados.js` (~640 KB): 180 dias (13/06 a 09/12/2026), 15 campanhas, 31 grupos, 56 unidades-base, 9.280 linhas diárias. Não existia `gerar-dados.js` para apagar.
- Estrutura: Google 6 campanhas (App Instalação e App Conta aberta em Android e iOS, Search Genérico, PMax); Meta 5 (Advantage+ Instalação e Conta aberta em Android e iOS, Site web-to-app); TikTok 4 (Instalação e Conta aberta em Android e iOS). 3º nível: anúncios (Meta/TikTok, 9 criativos), palavras-chave (Search, 10) e recursos com rótulo (Google App/PMax/Search, sem custo por recurso).
- `scripts/conferir_dados.py` lê o arquivo gravado e confere: anúncio → grupo → campanha → canal → Visão geral batem em todos os dias e métricas; funil nunca invertido. Também mede as histórias e imprime a tabela de 30 dias.
- Histórias conferidas: fim de semana 21,8% mais fraco; saturação (90 dias recentes com ~13% mais verba e CPI 6 a 10% mais caro); criativo TikTok "Cartão sem anuidade (UGC)" com CTR 1,48% → 0,79% e frequência 2,4 → 4,3; iOS com os 3 últimos dias incompletos (SKAN).
- Últimos 30 dias: investimento R$ 1,003 mi (0,3% acima da meta), CAC geral R$ 24,15 (3,4% abaixo da meta de R$ 25), custo por 1º depósito R$ 47,49 (5,0% abaixo da meta de R$ 50), pLTV/CAC 1,35, receita 30d R$ 394 mil (1,5% abaixo da meta).

**Decisões**
- Base única no nível mais baixo; tudo acima é soma. Dinheiro em centavos inteiros. Frequência é o único campo que não se soma (média de 7 dias; na campanha, média ponderada pelas impressões).
- O arquivo traz `totais_dia` já somado para a Visão geral (conferido contra a base).
- Receita 30d e pLTV ficam no dia em que a conta foi aberta (simplificação: não simulamos a maturação das safras recentes).
- iOS ≈ 2,3x Android no CPI; para chegar nos CACs de canal do escopo, a verba de app é cerca de 70% Android e 30% iOS.

**Pontos de atenção para depois**
- ~~Selos: com a regra antiga, 9 das 15 campanhas saíam Pausar.~~ Resolvido pela regra nova dos selos (abaixo).
- Inst→conta total de app ficou 37,2% (meta ~40%): com o TikTok na faixa de 22 a 28%, a média não chega a 40% sem tirar algum canal da faixa.
- TikTok iOS com CPI R$ 14,34 (2,4% acima do teto): efeito do criativo cansado, mantido de propósito.

**Próximo passo:** etapa 5 (Visão geral de verdade + GitHub Pages).

### 10/12: regra nova dos selos
**Decisão (Leo):** o selo depende só do pLTV/CAC: > 1,5 Escalar; 1,0 a 1,5 Otimizar; < 1,0 Pausar. O CAC não decide o selo; aparece como distância da referência do mesmo canal e sistema. Registrado no ESCOPO.md.

**Decisão (Claude, aprovada pelo Leo em 10/12):** o escopo só tinha CAC de referência por canal. As referências por sistema foram derivadas com iOS = 2,4x Android e a mistura de verba do gerador (Google 70/30, Meta 65/35, TikTok 68/32), de modo que a média volte a R$ 19, 27 e 29: Google R$ 15,70 / 37,70; Meta R$ 21,50 / 51,60; TikTok R$ 23,60 / 56,60. Web: Search R$ 35, PMax R$ 30, Meta site R$ 38.

**Placar (últimos 30 dias, 10/11 a 09/12): 2 Escalar, 10 Otimizar, 3 Pausar.** (Valores recalculados após a ampliação dos criativos; o placar não mudou.)

| Canal | Campanha | Sistema | pLTV/CAC | Selo | CAC x referência |
| --- | --- | --- | --- | --- | --- |
| Google | App · Instalação | Android | 1,80 | Escalar | R$ 14,42 (8,2% abaixo da ref. de R$ 15,70) |
| Google | App · Instalação | iOS | 1,35 | Otimizar | R$ 33,78 (10,4% abaixo da ref. de R$ 37,70) |
| Google | App · Conta aberta | Android | 1,96 | Escalar | R$ 14,33 (8,7% abaixo da ref. de R$ 15,70) |
| Google | App · Conta aberta | iOS | 1,36 | Otimizar | R$ 35,29 (6,4% abaixo da ref. de R$ 37,70) |
| Google | Search · Genérico | Web | 1,39 | Otimizar | R$ 34,08 (2,6% abaixo da ref. de R$ 35) |
| Google | PMax · Conta digital | Web | 1,33 | Otimizar | R$ 30,08 (0,3% acima da ref. de R$ 30) |
| Meta | Advantage+ App · Instalação | Android | 1,40 | Otimizar | R$ 21,56 (0,3% acima da ref. de R$ 21,50) |
| Meta | Advantage+ App · Instalação | iOS | 1,05 | Otimizar | R$ 49,33 (4,4% abaixo da ref. de R$ 51,60) |
| Meta | App · Conta aberta | Android | 1,48 | Otimizar | R$ 21,55 (0,2% acima da ref. de R$ 21,50) |
| Meta | App · Conta aberta | iOS | 1,10 | Otimizar | R$ 50,08 (3,0% abaixo da ref. de R$ 51,60) |
| Meta | Site · Web-to-app | Web | 1,07 | Otimizar | R$ 38,15 (0,4% acima da ref. de R$ 38) |
| TikTok | App · Instalação | Android | 0,93 | Pausar | R$ 23,45 (0,6% abaixo da ref. de R$ 23,60) |
| TikTok | App · Instalação | iOS | 0,69 | Pausar | R$ 57,95 (2,4% acima da ref. de R$ 56,60) |
| TikTok | App · Conta aberta | Android | 1,03 | Otimizar | R$ 23,19 (1,7% abaixo da ref. de R$ 23,60) |
| TikTok | App · Conta aberta | iOS | 0,78 | Pausar | R$ 54,48 (3,7% abaixo da ref. de R$ 56,60) |

Observação: as campanhas de iOS incluem os 3 últimos dias incompletos do SKAN, o que puxa o pLTV/CAC delas um pouco para baixo. Na etapa 7, a regra vai para `assets/js/regras.js`.

### 10/12: fluxo do Git
- Regra no CLAUDE.md: o Claude faz commits no `main`, mas não faz push; o Leo faz o push pelo GitHub Desktop.

### 10/12: mais criativos (Meta 12, TikTok 8)
**Feito**
- Mantidos os 9 criativos anteriores e o cansaço do "Cartão sem anuidade (UGC)" no TikTok (CTR 1,45% → 0,80%, frequência 2,4 → 4,3).
- Novos na Meta (7): Cashback em toda compra no cartão (Vídeo), Quem trocou conta: 4 clientes contam (Carrossel), Seu banco cobra tarifa? O Ipê não (Vídeo, **fraco**), Abra sua conta em 5 minutos (Estático, **fraco**), Como organizo meu salário (Vídeo UGC, criadora), Pix agendado, sem custo (Reels, **estreia 20/11**), Seu dinheiro rende 100% do CDI (Estático).
- Novos no TikTok (4): Conta digital x banco tradicional (Criador), Ganhei cashback no primeiro mês (Vídeo UGC), Passo a passo para abrir a conta (Vídeo, **fraco**), Pix na hora, sem tarifa (Vídeo UGC, **estreia 25/11**).
- Cada criativo ganhou um campo `tema` (cartão sem anuidade, Pix, rendimento, abrir conta em minutos, cashback, depoimento, comparação com banco tradicional, criador de finanças).
- Grupos com 3 a 6 anúncios ativos em todos os dias (checado pelo `conferir_dados.py`). Fracos recebem pouca verba, como a plataforma faria.
- `conferir_dados.py` agora também lista os criativos dos últimos 30 dias (formato, tema, estreia, investimento, CTR, hook rate, frequência).
- Base: 98 unidades, 15.160 linhas, ~1 MB. Totais praticamente iguais aos anteriores: investimento R$ 1,003 mi (0,3% acima da meta), CAC geral R$ 24,04 (3,9% abaixo da meta de R$ 25), custo por 1º depósito R$ 47,12 (5,8% abaixo da meta de R$ 50), pLTV/CAC 1,36, receita 30d R$ 399 mil (0,1% abaixo da meta).

**Decisões**
- "Estreia 13/06/2026" significa que o criativo já estava no ar no início do período.
- Fracos: CTR de 0,5% a 0,7% e hook rate de 17% a 19% (os bons ficam entre 38% e 51%).

### 11/12: etapa 5, Visão geral de verdade
**Feito**
- Ajuste nos dados: o criativo "Pix agendado, sem custo" (Meta) passou de "Reels" para "Vídeo UGC" (Reels é posicionamento, não formato). Dados regerados; `conferir_dados.py` com OK; totais iguais.
- Aba Visão geral montada seguindo o rascunho (mesma ordem): título com a distância da meta, filtro 7/30/90 dias (comparação com o período anterior de mesmo tamanho), 4 cartões grandes com minigráfico, 5 menores, 4 destaques factuais, acumulado x meta (contas, 1º depósitos ou receita), contas e 1º depósitos por dia, investimento x receita com ROAS, eficiência por canal (bolhas), participação dos canais e funil app x web.
- Arquivos: `assets/js/regras.js` (metas), `comum.js` (números pt-BR, soma por período, tema dos gráficos), `visao-geral.js`, `app.js` (abas pelo `#` da URL), `estilo.css`, `index.html`. Canais, Assets e Sobre mostram "Em breve".
- ECharts 5.5.1 guardado em `assets/js/vendor/echarts.min.js` (a página não depende da internet para os gráficos; só a fonte Manrope vem do Google Fonts, com fonte do sistema de reserva).
- Nada digitado à mão: números vêm de `data/dados.js`, metas de `regras.js`, frases dos destaques e títulos são calculadas.

**Conferência (últimos 30 dias, cartão x `conferir_dados.py`)**: contas 41.719; 1º depósitos 21.282 (conta→1º depósito 51,0%); receita R$ 399.444 (0,1% abaixo da meta); investimento R$ 1.002.753 (0,3% acima); CAC R$ 24,04 (3,9% abaixo); custo por 1º depósito R$ 47,12 (5,8% abaixo); pLTV/CAC 1,36 (dentro da faixa). Participação: Google 45,9%, Meta 33,8%, TikTok 20,3% do investimento. Funil: contas de app (35.867) + web (5.852) = 41.719. Os filtros de 7 e 90 dias também bateram com um cálculo independente em Python.

**Decisões**
- Metas de volume derivadas (o escopo não as lista): contas = R$ 1 mi ÷ CAC R$ 25 = 40.000/mês; 1º depósitos = contas x 50% = 20.000/mês. Escalam com o filtro (x dias/30).
- Metas aparecem como distância exata ("4,3% acima da meta de 40 mil"). Investimento fica em cor neutra (gastar mais ou menos não é bom nem ruim por si só).
- ROAS 30d sem meta, com legenda: a receita dos 30 primeiros dias paga parte do investimento; o retorno completo aparece no pLTV/CAC.
- Cartões menores mostram também a variação contra o período anterior (cor invertida nos custos).
- Destaque "TikTok" do rascunho virou "maior alta de CAC entre os canais" (calculado), para não depender de texto fixo.
- Gráfico semanal: semanas fechadas no último dia; os dias que sobram viram uma 1ª barra parcial (ex.: "10/11 (2 d)"). No filtro de 7 dias o gráfico é diário.
- Aviso fixo sobre o SKAN: os 3 últimos dias de iOS chegam incompletos e puxam para baixo contas e pLTV/CAC (no filtro de 7 dias o CAC fica em R$ 25,06 e o pLTV/CAC em 1,29).
- "Canal com menor CAC" usa investimento ÷ contas do canal inteiro (app + web), por isso o Google aparece com R$ 20,22 e não com os R$ 17,49 do CAC só de app do conferir_dados.

**Falta na etapa 5:** o Leo fazer o push pelo GitHub Desktop e ativar o GitHub Pages (Settings > Pages > branch main, pasta raiz); depois abrir o link e conferir.
**Observação:** o painel de pré-visualização do Claude não roda scripts de arquivos locais; a conferência foi feita servindo a pasta numa porta local temporária. Ao abrir o `index.html` com dois cliques no Chrome ou Safari não há servidor envolvido (só tags `<script>` comuns).

### 11/12: pausa nos ajustes, 3 direções visuais (testadas, descartadas e guardadas)
**Motivo:** o Leo achou a Visão geral com cara de "dashboard genérico de IA". Ajustes de acabamento pausados; `index.html` e `assets/` não foram alterados.

**Testadas e descartadas como direção do dashboard:**
- A, relatório editorial (serifa, filetes, sem cartões): jornal demais.
- B, terminal de mercado (preto, mono, âmbar): técnica demais.
- C, produto Ipê (creme, flor de ipê, faixas de cor): despojada demais.

**Guardadas como registro do processo** (decisão do Leo, depois de ter apagado e recuperado do Git, commit `4a920c6`): ficam em `docs/exploracoes/`, com um print do topo de cada uma (`exploracao-a.png`, `exploracao-b.png`, `exploracao-c.png`). **Uso previsto:** aba Sobre o projeto e README da etapa 8 (como o design foi explorado e por que essas três não serviram). As páginas abrem com dois cliques e usam os dados reais (`dados-topo.js` lê `data/dados.js`); dependem de `assets/js/vendor/echarts.min.js`, `regras.js` e `comum.js`, que não podem mudar de lugar sem ajustar os caminhos.

**Aprendizado:** o gráfico "para onde foi cada real" (fluxo em reais: investimento › canais › instalações › contas › 1º depósito, com atribuição proporcional ao custo por instalação) foi aprovado como ideia e pode entrar na Visão geral. Últimos 30 dias, de cada R$ 1: R$ 0,62 em instalações sem conta, R$ 0,19 em contas sem 1º depósito, R$ 0,20 em clientes com 1º depósito. O código está nas explorações.

**Próximo passo:** o Leo traz referências visuais; só depois o `index.html` é refeito.

### 11/12: redesenho do sistema visual e nova Visão geral
**Direção aprovada (referências de dashboards financeiros, guardadas fora do repositório):** sistema visual com duas intensidades. Visão geral = "sala de controle" (densa, medidores, cor); Canais e Assets = "mesa de trabalho" (calma, tabelas legíveis, cor só para alerta e decisão). Elementos comuns: menu lateral com as 4 abas, mesma paleta (amarelo-ipê de destaque, uma cor fixa por canal: Google azul, Meta lilás, TikTok turquesa; verde/vermelho só para status), IBM Plex Sans e cartões iguais.

**Feito**
- Regra nova de metas por canal registrada no `ESCOPO.md` e em `assets/js/regras.js` (`metasCanal`): investimento do canal = participação x R$ 1 mi; contas do canal = 40.000 distribuídas em proporção a verba planejada ÷ CAC de referência (R$ 19, 27, 29). Resultado mensal: Google 21.757, Meta 11.908, TikTok 6.335. Também registrado no ESCOPO: saem da Visão geral "investimento x receita semanal" e "participação dos canais"; mapa de calor de 13 semanas fixas na aba Canais; selo Otimizar com contorno amarelo-ipê; Diagnóstico e Explicar na etapa 7.
- Manrope guardada em `assets/fonts/` (latin e latin-ext, pesos 400 a 800, 140 KB) e declarada em `assets/css/fontes.css`: o visual não depende da internet.
- Casca nova: `index.html` com menu lateral (vira barra de ícones abaixo de 1240 px e barra inferior no celular), `assets/css/estilo.css` como sistema visual (classes `tela-sala` e `tela-mesa`), `assets/js/app.js` com abas pelo `#` e período global (7/30/90 dias valem para todas as abas, em `IPE_ESTADO`).
- Visão geral reescrita (`assets/js/visao-geral.js`): 4 faixas de insight com ícone (só fatos); 4 cartões principais (contas em amarelo) com distância da meta, variação, minigráfico e barra; 5 menores com medidor em semicírculo (marca na meta; pLTV/CAC com marcas no piso e no teto; ROAS sem medidor e com a legenda aprovada); realizado x meta acumulado; contas e 1º depósitos por dia; eficiência por canal (bolhas); meta x realizado por canal (barras de investimento e contas com marca nos 100%); funil app x web na horizontal.
- Ícones e minigráficos SVG em `comum.js` (`icone`, `spark`).

**Conferência (últimos 30 dias, página x `conferir_dados.py` e cálculo independente em Python):** contas 41.719 (4,3% acima de 40 mil); 1º depósitos 21.282 (6,4% acima); receita R$ 399.444 (0,1% abaixo); investimento R$ 1.002.753 (0,3% acima); CAC R$ 24,04; custo por 1º depósito R$ 47,12; ativação 51,0%; pLTV/CAC 1,36; ROAS 0,40x. Por canal: investimento Google R$ 460.203 (2,3% acima de R$ 450 mil), Meta R$ 338.545 (3,3% abaixo de R$ 350 mil), TikTok R$ 204.005 (2,0% acima de R$ 200 mil); contas Google 22.757 (4,6% acima de 21,8 mil), Meta 11.848 (0,5% abaixo de 11,9 mil), TikTok 7.114 (12,3% acima de 6,3 mil). Funil app 690.473 › 96.538 › 35.867 › 18.230; web 113.670 › 97.253 › 14.689 › 5.852 › 3.052. Filtros de 7 e 90 dias testados; telas de 1440, 1100 e 390 px sem rolagem lateral.

**Decisões e observações**
- Altura da Visão geral: 1.207 px (cerca de 1,3 tela em 900 px de altura; 1,1 em 1080 px). Para caber, o gráfico de eficiência subiu para a linha dos gráficos de tempo e a última linha ficou com meta por canal + funil horizontal (ajuste em relação ao plano aprovado, mesmo conteúdo).
- TikTok aparece 12,3% acima da meta de contas porque a meta do canal usa o CAC de referência dele (R$ 29), o mais alto; é consequência direta da regra aprovada.
- "Canal com menor CAC" (Google R$ 20,22) usa investimento ÷ contas do canal inteiro (app + web).
- Canais, Assets e Sobre continuam "Em breve". Os arquivos `docs/exploracoes/` (direções descartadas) não foram tocados.

**Próximo passo:** aba Canais (mesa de trabalho), depois Assets; depois push e GitHub Pages.

### 11/12: acabamento da Visão geral (feedback do Leo)
- Distância da meta virou texto simples com seta pequena colorida (▲ acima, ▼ abaixo, ● na meta ou dentro da faixa); a cor da seta é o status (verde/amarelo/vermelho).
- Faixas de insight sem o quadradinho: ícone solto, discreto, em cinza.
- Medidores dos cartões menores: arco neutro; só o ponteiro e o eixo têm a cor do status, e a marca da meta fica em creme.
- Gráfico de eficiência: eixos com intervalos fixos (CAC de 5 em 5, pLTV/CAC de 0,2 em 0,2) e folga no topo, então a bolha da Meta não corta.

### 11/12: segunda rodada de acabamento da Visão geral
- **Fonte:** Manrope saiu, IBM Plex Sans entrou (400, 500, 600 e 700, latin e latin-ext, guardada em `assets/fonts/`; a Manrope foi apagada do projeto). Números de largura fixa (`tabular-nums`) em toda a página, inclusive nos gráficos. A Plex não tem peso 800; o que era 800 virou 700.
- **Cantos:** todos os cartões, painéis, botões e o menu com 4 px (`--raio`).
- **Menos caixas:** de 15 cartões soltos para 5 painéis (faixas de insight, 4 cartões principais, 5 menores, 3 gráficos de tempo, meta por canal + funil), separados por linhas finas de 1 px. Borda externa discreta (`--linha-suave`).
- **Tela cheia:** botão no canto de cada um dos 3 gráficos do ECharts; abre com fonte maior, legenda e dica (tooltip) maiores; fecha com Esc, botão Fechar ou clique fora. O código está em `comum.js` (`expandir`) e vale para qualquer aba futura.
- Pequenas correções: rótulos do eixo de pLTV/CAC agora com vírgula (0,6; 0,8...), título do primeiro gráfico encurtado para "Acumulado x meta" para caber ao lado dos botões.

### 11/12: Visão geral mais arejada (terceira rodada)
Desfeito o agrupamento em painéis colados: a página ficava poluída. Regras que valem daqui para a frente: cartões e painéis soltos com 16 px de espaço, títulos de seção fora dos painéis (32 px entre seções), no máximo 2 gráficos por linha, mais espaço interno (20 a 22 px nos painéis).
- Seções: "Resultado do período" (4 cartões principais + 5 menores), "Ritmo e eficiência" (acumulado + diário; eficiência + meta x realizado por canal), "Canais e funil" (funil em largura total, app e web lado a lado).
- Barra branca sob os 4 cartões principais removida (a distância da meta já está escrita no cartão).
- Faixas de insight encurtadas para caber numa linha: "Menor CAC: Google, R$ 20,22", "Maior alta de CAC: TikTok, +5,8%", "Mais contas: sexta-feira, 1.486 por dia", "Fim de semana: 21,2% menos contas".
- Mantidos: IBM Plex Sans, cantos de 4 px, botão de tela cheia.

### 11/12: ordem dos gráficos e funil de verdade
- "Meta x realizado por canal" passou a ser o primeiro gráfico depois dos KPIs, em largura total (é o que a diretoria olha primeiro). Seção "Canais e funil": meta x realizado; depois eficiência + funil. A seção "Ritmo e eficiência" virou "Ritmo do período" (acumulado + diário), já que a eficiência mudou de lugar.
- Funil em forma de funil: cada etapa é um trapézio centrado, com nome, valor e % da etapa anterior ao lado; App (4 etapas, amarelo) e Web (5 etapas, azul) lado a lado. A largura é ilustrativa (suavizada por raiz, com mínimo de 30%), porque a queda real de cliques para depósitos é grande demais para caber em escala; os números e % reais estão escritos em cada etapa.

### 11/12: funil por último
Ordem final da Visão geral: Resultado do período (KPIs) › Canais (meta x realizado + eficiência) › Ritmo do período (acumulado + diário) › Funil (largura total, app e web lado a lado).

### 11/12: aba Canais ("mesa de trabalho")
**Feito** (`index.html` #vCanais, `assets/js/canais.js`, estilos em `estilo.css`)
- Filtros de canal (Todos/Google/Meta/TikTok), sistema (Todos/iOS/Android/Web) e período (global). Mesmas fontes, cantos, títulos de seção e botão de expandir da Visão geral; cor só em selo, alerta e distância da meta (o ativo dos filtros usa sublinhado amarelo, sem preenchimento).
- **Indicadores** (6): investimento, contas, CAC, custo por 1º depósito, ativação, pLTV/CAC, com distância exata da meta e variação contra o período anterior. Investimento e contas só têm meta com sistema "Todos" (não há meta por sistema); com sistema escolhido o cartão diz "sem meta por sistema". CAC: meta de R$ 25 em Todos x Todos; referência do canal (R$ 19, 27, 29) com um canal inteiro; com sistema escolhido, média das referências das campanhas ponderada pelo investimento (verba ÷ contas esperadas).
- **Diagnóstico:** espaço reservado ("será gerado na etapa 7"). Já lê `window.IPE_TEXTOS.diagnostico[canal]` (lista de textos) quando a etapa 7 gravar `data/textos-ia.js`.
- **Campanhas:** tabela com investimento (barra na célula), contas, CAC com distância da referência do mesmo canal e sistema, pLTV/CAC, frequência (Meta/TikTok; "—" no Google), minigráfico de contas por dia, selo e botão Explicar (desativado até a etapa 7). Clique na campanha abre os grupos; linha de total da seleção.
- **Selos por regra fixa agora em `regras.js`** (`selo()`, `cacReferenciaCampanha`): > 1,5 Escalar (verde), 1,0 a 1,5 Otimizar (contorno amarelo-ipê), < 1,0 Pausar (vermelho). Placar nos últimos 30 dias: 2 Escalar, 10 Otimizar, 3 Pausar, igual ao registrado em 10/12.
- **Ritmo e padrão semanal:** CAC diário x meta/referência; mapa de calor de contas por dia da semana nas 13 últimas semanas completas (06/09 a 05/12, fixas, ignoram o período, tons de azul-acinzentado).
- **Palavras-chave:** top 10 do Google Search (aparece com canal Todos/Google e sistema Todos/Web).
- **SKAN no iOS:** quadro dos 3 últimos dias (contas registradas x média dos 7 dias anteriores ao atraso, e atribuição esperada); aparece com sistema iOS.
- Refatoração: `tag()` e `delta()` foram para `comum.js` e a Visão geral passou a usá-los.

**Conferência (últimos 30 dias, página x cálculo independente em Python sobre `dados.js`, mais a tabela de selos de 10/12):** as 15 campanhas batem em investimento, contas, CAC e pLTV/CAC (ex.: Google App Conta aberta Android R$ 125,9 mil, 8.781 contas, CAC R$ 14,33, 1,96; TikTok App Instalação iOS R$ 30,6 mil, 528 contas, CAC R$ 57,95, 0,69); total 41.719 contas, CAC R$ 24,04, pLTV/CAC 1,36 (igual à Visão geral). Meta/iOS: R$ 94,9 mil, 1.907 contas, CAC R$ 49,74, pLTV/CAC 1,08, variação de CAC +6,1%. TikTok/Android: R$ 138,7 mil, 5.949 contas, CAC R$ 23,32, pLTV/CAC 0,98. Palavras-chave (conta digital: R$ 18,5 mil, 9.728 cliques, 569 contas, CAC R$ 32,51), SKAN Meta/iOS (63, 43 e 29 contas; 96%, 65% e 44% da média de 66) e cantos do mapa (1.099, 1.086, 1.172, 1.194) batem.

**Observações**
- "Custo por 1º depósito" e "ativação" comparam qualquer seleção com a meta global (R$ 50 e 50%); em recortes pequenos (ex.: Meta iOS, 89% acima) isso exagera, porque não existe meta por canal ou sistema para esses dois.
- Nas campanhas iOS os 3 últimos dias entram no CAC e no pLTV/CAC (SKAN), como já anotado em 10/12.

**Próximo passo:** aba Assets.

### 11/12: aba Canais, métricas que faltavam
- **Indicadores em 2 linhas rotuladas:** "Negócio" (investimento, contas, CAC, custo por 1º depósito, ativação, ROAS 30d, pLTV/CAC) e "Mídia" (impressões, CPM, CTR, CPC, instalações, CPI, instalação › conta). Mídia tem referência só onde o escopo define: instalação › conta contra ~40% (Todos x Todos) ou a faixa do canal; CPI contra a faixa do canal com canal e iOS/Android escolhidos. Nos demais recortes o cartão diz "sem referência neste recorte".
- **Funil do canal** (impressões › cliques › instalações › contas › 1º depósito; com visitas no filtro Web) ao lado do CAC diário, reagindo a canal, sistema e período. O desenho do funil virou função compartilhada em `comum.js` (`funilHtml`), usada também pela Visão geral.
- **Tabela de campanhas com seletor Negócio | Mídia.** Negócio: investimento, contas, CAC, inst › conta, ativação, ROAS 30d, pLTV/CAC, selo (minigráfico removido para caber). Mídia: investimento, impressões, alcance/frequência, CPM, CTR, CPC, instalações, CPI. Alcance é estimativa (impressões ÷ frequência), porque os dados não trazem alcance.
- **Ativação e custo por 1º depósito comparam com a referência do canal** (Google 52%, Meta 50%, TikTok 40%; custo = CAC de referência ÷ ativação: R$ 36,54, R$ 54,00, R$ 72,50). Em Todos x Todos continuam as metas gerais (50% e R$ 50). Em `regras.js` (`ativacaoReferenciaCanal`, `faixasApp`) e no ESCOPO.md.
- **Conferido** (30 dias, Python sobre `dados.js`): impressões 53.601.316, CPM R$ 18,71, CTR 1,50%, CPC R$ 1,25, instalações 111.227, CPI R$ 9,02, inst › conta 37,5%, ROAS 0,40x, ativação 51,0%, custo 1º depósito R$ 47,12, 21.282 depósitos. Recortes Meta iOS (CPI R$ 19,46, ativação 52,6%, custo R$ 94,49), Google Android (CPI R$ 6,39) e Google Web (71.459 visitas) também batem.

### 11/12: aba Canais, complementos
- **Negócio** ganhou 1º depósitos (quantidade), Receita 30d (com distância da meta de R$ 400 mil só em Todos x Todos) e pLTV médio por conta (pLTV ÷ contas). **Mídia** ganhou Cliques e Alcance (est.) com frequência média (Meta e TikTok; no Google "—"; em Todos, o alcance e a frequência cobrem só Meta e TikTok e o cartão avisa). Grade dos indicadores passou para 5 por linha.
- **Comparativo por canal** (só com canal Todos, acima da tabela): Google, Meta e TikTok com investimento, % da verba, contas, CAC x referência do canal, CPI, inst › conta, ativação e pLTV/CAC; respeita o filtro de sistema e o período.
- **Tabela de campanhas sem rolagem lateral** (1440 e 1280 px, verificado por medição): Explicar virou ícone pequeno (ainda desativado até a etapa 7), minigráfico saiu da visão Negócio, textos de distância encurtados ("8,7% abaixo de R$ 15,70"; o cabeçalho diz que é contra a referência) e colunas mais compactas. A tabela Mídia também ganhou a coluna Cliques.
- **Conferido** (30 dias, Python sobre `dados.js`): Google R$ 460,2 mil (45,9%), 22.757 contas, CAC R$ 20,22, CPI R$ 8,79, inst › conta 43,5%, ativação 54,6%, pLTV/CAC 1,62; Meta R$ 338,5 mil (33,8%), 11.848, R$ 28,57, R$ 11,23, 39,3%, 50,1%, 1,27; TikTok R$ 204,0 mil (20,3%), 7.114, R$ 28,68, R$ 7,10, 24,8%, 40,9%, 0,90; 21.282 depósitos, receita R$ 399,4 mil, pLTV médio R$ 32,61, 804.143 cliques.

### 11/12: aba Canais, ajustes
- **Palavras-chave do Google Search saíram da aba Canais** e entram na aba **Assets** (lista dos 10 maiores por investimento: palavra, grupo, investimento, cliques, CPC, contas, CAC contra a referência R$ 35 do Search Genérico). O código antigo está no commit `2240395` (`palavras()` em `canais.js`); os números conferidos: "conta digital" R$ 18,5 mil, 9.728 cliques, 569 contas, CAC R$ 32,51.
- **Mapa "Contas por dia da semana"** ganhou o seletor Volume | % da semana: em % cada célula é o dia dividido pelo total de contas da sua semana (cada coluna soma 100%; conferido).
- **CAC diário** agora tem as contas do dia como barras (eixo próprio, à direita) e o CAC como linha (eixo à esquerda), com a meta/referência tracejada.

### Para depois da v1
- **Chat ao vivo com o Claude, rodando localmente no Mac, não público, para gravar em vídeo:** o dashboard conversaria com o Claude (por exemplo, "por que o CAC do TikTok subiu?") a partir dos dados simulados, só na máquina do Leo (sem chave na página publicada, sem versão pública), para demonstrar em vídeo no portfólio.

### 11/12: D30, gráfico "CAC e contas por dia" e dados mais realistas
- **"Receita D30" e "ROAS D30"** em todas as abas (Visão geral, Canais, botão do gráfico acumulado, cabeçalho da tabela), com a legenda "receita dos clientes nos primeiros 30 dias de conta" visível nos cartões e em dica no cabeçalho da tabela. O ESCOPO.md também usa D30.
- **Gráfico "CAC e contas por dia":** eixo das contas à direita com escala completa (0 a 3.000, de 600 em 600) e as barras ocupando cerca de 70% da altura; as linhas de grade valem para os dois eixos (5 intervalos iguais).
- **Dados (`scripts/gerar_dados.py`, mesma semente 20261209; a conferência passou):**
  - Perfil semanal: conversão da segunda (1,10) caindo até a sexta (0,92); sábado 0,86 e domingo 0,83; verba oscila pouco (1,03 a 0,93). Fim de semana fica ~21% abaixo do dia útil (antes 21,7%).
  - Dias de salário: pico em sino ao redor dos dias 5 e 20 (até +22% na conversão e +12% na ativação).
  - Feriados 15/11 (domingo) e 20/11 (sexta): verba −10% e −8%, conversão −22% e −20%.
  - Black Friday 27/11: verba +25%, CPM +45%, custo por instalação +15%, conversão −7%, CTR −6%; efeito de 35% na quinta e no sábado e de 25% na segunda (Cyber Monday). CAC do dia: R$ 30,70 (normal ~R$ 22).
  - Mais variação diária: ruídos maiores (verba 10%, custo 9%, conversão 7%) e um "choque" por campanha e dia, sorteado com um gerador separado para não embaralhar o resto.
  - Calibração: nos últimos 30 dias a média de verba, conversão e ativação continua igual à do calendário antigo, então totais e metas ficam perto.
- **Antes x depois (30 dias):** investimento R$ 1.002.753 → R$ 1.004.989; contas 41.719 → 41.491; CAC geral R$ 24,04 → R$ 24,22; custo por 1º depósito R$ 47,12 → R$ 47,53; ativação 51,0% → 51,0%; receita D30 R$ 399,4 mil → R$ 396,7 mil; pLTV/CAC 1,36 → 1,35. Por canal: Google CAC R$ 17,49 → R$ 17,9 (6% abaixo de R$ 19), Meta R$ 26,89 → R$ 26,9, TikTok R$ 28,68 → R$ 28,65.
- **Placar dos selos inalterado:** 2 Escalar (c01 e c03), 10 Otimizar, 3 Pausar (c12, c13, c15). Os pLTV/CAC mexeram no máximo 0,06 (Google iOS Conta aberta 1,36 → 1,30). Números das entradas anteriores deste arquivo (CAC R$ 24,04 etc.) são os da geração antiga.

### 11/12: rodada final da aba Canais (trabalho semanal do analista)
**Dados (`scripts/gerar_dados.py`, mesma semente; `conferir_dados.py` com OK e checagens novas)**
- **Receita por data de calendário** (campo `receita`): a receita D30 de cada safra é espalhada pelos 30 dias seguintes, mais forte no começo. As safras anteriores a 13/06 entram no começo da base (estimadas pela média dos 14 primeiros dias de cada unidade). A conferência checa que a receita por calendário fica entre 95% e 100% da receita das safras (deu 98,8%: o resto é das safras recentes, que ainda não viraram receita). O campo `receita30` (D30 por safra) continua no arquivo.
- **Tempo até o 1º depósito** (campos `dep_d0`, `dep_d1`, `dep_d3`, `dep_d7`, `dep_d14`; o D30 é o `depositos`): curva base de 45%, 62%, 75%, 86% e 94% dos depositantes; Google mais rápido, TikTok mais lento; contas abertas até 3 dias antes do dia de salário depositam mais rápido. Sorteio separado (semente + 13). A conferência checa que os acumulados nunca diminuem.
- **Dia de salário:** pico estreito; contas dos dias 5 e 20 ficam 15,0% acima do mesmo dia da semana nas semanas vizinhas (média de 10 dias, de 8,6% a 26,8%).
- **Feriados:** entram 07/09, 12/10 e 02/11 (todos numa segunda). Regra nova: vale a maior queda entre o feriado e o dia da semana, sem somar. 15/11 (domingo) fica 12,5% abaixo dos domingos vizinhos (antes as duas quedas se somavam).
- **Ajuste de receita de +3%:** com a receita por calendário, a receita de 30 dias caía para R$ 388 mil; o ajuste devolve para perto da meta.
- **Antes x depois (30 dias):** investimento R$ 1.004.989 → R$ 1.004.923; contas 41.491 → 41.479; CAC R$ 24,22 → R$ 24,23; custo por 1º depósito R$ 47,53 → R$ 47,59; ativação 51,0% → 50,9%; pLTV/CAC 1,35 → 1,35; receita (D30 → do período) R$ 396,7 mil → R$ 399,6 mil (0,1% abaixo da meta); ROAS 0,39x → 0,40x. Placar dos selos igual: 2 Escalar (c01, c03), 10 Otimizar, 3 Pausar (c12, c13, c15).

**Tela**
1. **Receita e ROAS do período** em todas as abas (cartões da Visão geral e de Canais, botão "Receita do período" do gráfico acumulado, cabeçalho "ROAS período" da tabela). ROAS do período = receita ÷ investimento nas mesmas datas.
2. **Filtro Tipo** (Todos, Instalação, Conta aberta, Web-to-app) ao lado de Canal e Sistema. Com tipo escolhido: "sem meta por tipo" em investimento e contas; CAC, ativação e custo por 1º depósito contra a média das referências das campanhas (como o sistema). Combinação sem campanhas mostra aviso.
3. **Ritmo do mês** (logo abaixo dos Indicadores): dezembro de 01 a 09/12; investimento e contas acumulados x ritmo linear do plano (R$ 1 mi e 40 mil no mês, ou a meta do canal), projeção de fechamento (realizado + média dos últimos 7 dias × dias restantes) e quanto falta por dia para fechar no plano. Gráfico com realizado, plano e projeção (Investimento | Contas). Segue Canal, Sistema e Tipo; ignora o filtro de período. Com iOS na seleção, a média de contas usa os 7 dias antes dos 3 dias do SKAN.
4. **Tendência diária** no lugar de "CAC e contas por dia": até 2 métricas entre investimento, contas, CAC, CPI, CPM, CTR, inst › conta, ativação e frequência; 1ª no eixo da esquerda, 2ª no da direita (a 3ª escolhida substitui a mais antiga); volumes viram barras quando acompanham uma linha; tracejado de meta/referência no CAC e na ativação; escalas com 5 intervalos redondos nos dois eixos.
5. **Var. CAC** na tabela de campanhas (e nos grupos e no total): variação contra o período anterior de mesmo tamanho, verde quando cai e vermelha quando sobe. Cabeçalhos em duas linhas para a tabela continuar sem rolagem lateral em 1440 e 1280 px (medido).
6. **Coorte de ativação**: 12 últimas semanas completas (13/09 a 05/12, fixas) nas linhas; % acumulado das contas com 1º depósito em D0, D1, D3, D7, D14 e D30 nas colunas; cor comparada dentro de cada coluna; célula vazia quando a safra ainda não chegou à idade; linha de média. Nota: "O cartão de ativação usa os 1º depósitos feitos em até 30 dias, atribuídos ao dia de abertura da conta; a coorte mostra quando eles aconteceram."
- Seção "Ritmo, funil e padrão semanal" virou "Tendência, funil e padrão semanal" (para não confundir com o Ritmo do mês). Filtros de Canais um pouco mais compactos para caber numa linha em 1440 px.

**Conferência (cálculo independente em Python sobre `dados.js` x página, 30 dias):** receita do período R$ 399.645 e ROAS 0,40x (7 dias: R$ 95.707 e 0,40x; 90 dias: R$ 1.166.840 e 0,41x); tipo Instalação R$ 367,7 mil, 16.365 contas, CAC R$ 22,47 contra a ref. de R$ 23,38; Meta iOS CAC R$ 49,49 (+5,8%); Var. CAC Google App Conta aberta Android +2,2% (R$ 14,38 → R$ 14,69) e Google App Conta aberta iOS +11,8%; ritmo do mês R$ 305,9 mil (5,4% acima do ritmo do plano de R$ 290,3 mil), projeção R$ 1,05 mi, contas 12.794 e projeção 44.386; coorte 13/09 a 19/09: 24,7%, 33,6%, 39,8%, 44,5%, 47,9%, 50,2%. Todas as combinações de 2 métricas da tendência testadas sem erro.

**Decisões e observações**
- O plano do mês é a meta mensal cheia (R$ 1 mi, 40 mil contas) para o mês de calendário (31 dias em dezembro), em ritmo linear; as metas dos cartões continuam valendo para 30 dias e escalando com o filtro.
- A ativação dos cartões continua com os 1º depósitos em até 30 dias atribuídos ao dia de abertura (por isso a coorte deixa vazias as idades ainda não alcançadas).
- As páginas de `docs/exploracoes/` não foram tocadas; seguem usando `receita30`, que continua no arquivo de dados.

### 11/12: aba Assets ("mesa de trabalho")
Responde três perguntas: quais criativos funcionam, quais cansaram e o que produzir a seguir.

**Dados (`scripts/gerar_dados.py`, mesma semente; `conferir_dados.py` com OK)**
- O criativo t1 ("Cartão sem anuidade (UGC)", TikTok) passa a levar cerca de 45% da verba dos grupos "Amplo 18 a 34 anos" (de 44,6% a 45,5% nas 4 campanhas de TikTok; antes o máximo era 38%), para a regra de concentração ter um caso real: o criativo concentrou verba e cansou.
- Efeito em 30 dias: contas 41.479 → 41.445, receita do período R$ 399,6 mil → R$ 399,4 mil, CAC do TikTok R$ 28,84. Placar dos selos igual (2 Escalar, 10 Otimizar, 3 Pausar).

**Regras novas (`assets/js/regras.js`, bloco `criativos`)**
- **Cansado:** nos últimos 7 dias, frequência acima de 3,5 e CTR mais de 30% abaixo do CTR dos 7 dias de 4 semanas antes. É fixo e não segue o filtro de período (com 30 dias a queda se dilui e o alerta chegaria tarde).
- **Fraco:** CTR ou hook rate 35% ou mais abaixo da média do canal no período (com 30% o m4 ficava no limite).
- **Concentração:** criativo com mais de 40% da verba do grupo de anúncios no período.
- **Novo:** estreou há 28 dias ou menos (é "verba em teste").
- Status de cada criativo: Cansado › Fraco › Novo › Ativo.

**Tela (`index.html`, `assets/js/assets.js`, `app.js`, `estilo.css`)**
1. **Filtros:** canal, tipo e período em botões; campanha (a lista segue canal e tipo), formato e tema em listas.
2. **Indicadores:** criativos ativos, % da verba nos 3 maiores, novos em 4 semanas e % da verba em teste, cansados, CTR médio e hook rate médio (com variação contra o período anterior).
3. **Alertas por regra**, sempre com o número e a regra ao lado (ex.: "frequência 4,3 (regra: acima de 3,5) · CTR 0,80% contra 1,45%, 44,6% de queda (regra: mais de 30%)"). O clique abre o ciclo de vida.
4. **Matriz de decisão:** bolhas CTR x CAC, onde bolha = verba e cor = canal. O CAC aparece como índice da referência das campanhas onde o criativo rodou (100 = na referência), porque o mesmo criativo roda em iOS e Android, com referências diferentes. Tem os 4 quadrantes nomeados e linhas no CTR médio e na referência.
5. **Criativos em tabela ou cartões:** formato, tema, dias no ar, verba e %, CTR, hook, retenção 100%, frequência, CPI, inst › conta, contas, CAC contra a referência, pLTV/CAC, CTR por dia e status. "180+" = no ar desde antes do começo da base. A tabela cabe sem rolagem lateral em 1440 e 1280 px.
6. **Formato e tema:** verba e %, nº de criativos, CTR, hook, contas, CAC contra a referência e pLTV/CAC.
7. **Ciclo de vida:** CTR e frequência (médias de 7 dias) desde a estreia, com a linha de frequência 3,5 e a marca do 1º dia em que a regra de cansaço vale (t1: 03/12/2026). Abre no criativo cansado.
8. **Retenção e hook:** curvas 3 s › 25% › 50% › 75% › 100% (em % de quem passou dos 3 s) de até 3 vídeos, que abrem nos 3 de maior verba, e ranking de hook rate com o traço da média do canal.
9. **Google:** top 10 palavras-chave do Search (código antigo da aba Canais) e recursos de App/PMax com o rótulo do Google e as impressões estimadas. A nota diz que o Google não informa custo nem CAC por recurso. Com canal Google só esta parte aparece, com um aviso explicando por quê.

**Conferência (cálculo independente em Python sobre `dados.js` x página, 30 dias):**
- 20 criativos ativos, 27,6% da verba nos 3 maiores, 2 novos (m11 e t8) com 4,9% da verba, CTR 1,27% e hook 39,7%.
- t1: verba R$ 55,1 mil, CTR 1,17%, frequência 3,4, CAC R$ 32,41 contra ref. R$ 29,03 (índice 112), pLTV/CAC 0,79, retenção 100% de 9,0%.
- Regra de cansaço do t1: frequência 4,33 e CTR 0,80% contra 1,45% (queda de 44,6%).
- Fracos: m8, t7 e m9. Verba por formato: Vídeo UGC 38,3%, Vídeo 23,8%, Criador 14,0%, Estático 12,2%, Carrossel 11,7%.
- Filtros testados (Google, TikTok, TikTok + Carrossel sem criativos, Web-to-app, tema Pix, cartões, agrupar por tema, períodos 7/30/90) sem erro.
- Sem rolagem lateral na página em 375 px (celular).

**Próximo passo:** etapa 7 (textos da IA e selos).

### 14/12: aba Assets, ajustes (Google, matriz, clique e ícones)
**Dados (`scripts/gerar_dados.py`, sorteio separado com semente + 21; `conferir_dados.py` com OK)**
- **Google Ads por recurso (App e PMax):** cada recurso tem impressões, cliques, custo e conversões por dia (`linhas_recursos`). Partem da campanha no dia e se dividem pela participação do recurso, com CTR e conversão por clique ajustados pelo rótulo (Melhor 1,18 e 1,15; Bom 1,0; Baixo 0,78 e 0,80; Aprendendo 0,90 e 0,85). Impressões, cliques e custo dos recursos somam exatamente a campanha em todos os dias (a conferência checa isso).
- **Conversões da plataforma:** a ação otimizada da campanha (instalação em App · Instalação, conta aberta nas demais), contada pelo Google: 1,10x o MMP em Android e Web e 1,20x em iOS (conversões modeladas; o MMP depende do SKAN).
- **Parcela de impressões do Search** por dia (`parcela_search`): base de ~62%, um pouco maior no fim de semana e bem menor na Black Friday. Últimos 30 dias: 61,8%.
- **Nada do MMP mudou:** comparei o arquivo novo com o anterior e todos os campos (linhas, totais, cadastro) estão idênticos. Selos e números das outras abas iguais.

**Tela (`index.html`, `assets/js/assets.js`, `estilo.css`)**
1. **Google:** linha de 7 indicadores: grupos de recursos ativos (10: 8 em App, 2 em PMax), recursos ativos por tipo (13: 3 vídeos, 3 imagens, 5 títulos, 2 descrições), % com rótulo "Melhor" (23,1%, 3 de 13), palavras-chave ativas (10), CTR médio (1,90%), CPC médio (R$ 1,30) e parcela de impressões do Search (61,8%, variação em p.p.). A tabela de recursos mostra impressões, cliques, CTR, custo, conversões, custo por conversão, frequência "—" e rótulo, com a etiqueta "fonte: Google Ads (plataforma)" e a nota de que o MMP não abre o Google por recurso (sem CAC nem pLTV por recurso). Cada linha diz qual é a conversão (instalação ou conta aberta). O aviso de "só Google" foi reescrito no mesmo sentido.
2. **Matriz CTR x pLTV/CAC:** bolha = verba, cor = canal, linhas no CTR médio da seleção e no pLTV/CAC 1,0. Quadrantes: "Atrai e se paga", "Se paga, mas atrai pouco: testar ganchos", "Atrai, mas não se paga: revisar a promessa" e "Não atrai nem se paga". Os nomes evitam Escalar/Otimizar/Pausar, que são selos das campanhas por regra fixa (um criativo com 1,2 cairia em "Escalar" e contradiria o selo "Otimizar"). Em 30 dias: 8 atraem e se pagam; 6 se pagam mas atraem pouco; 2 atraem mas não se pagam (t6, t8); 4 nem um nem outro (t1, t3, t7, m9).
3. **Bug do clique na tabela de criativos:** a linha escolhida recebia a classe `sel`, o mesmo nome do estilo das caixas de filtro ("empilhar em coluna"), e por isso se desmontava. Agora a classe é `marcado`: a linha fica destacada (fundo e borda amarela), o ciclo de vida troca de criativo e a tela rola até ele.
4. **Ícones antes do nome** (tabela, cartões e ranking de hook): canal = círculo na cor do canal com G, M ou T; formato = ícone de vídeo, estático, carrossel, vídeo UGC ou criador. Dica ao passar o mouse (caixa flutuante, que não é cortada pela rolagem da tabela). Embaixo do nome fica só o tema.

**Conferência (cálculo independente em Python sobre `dados.js` x página, 30 dias):** recurso "Abra sua conta em 5 minutos" (App · Conta aberta): 2,05 mi impressões, 37.652 cliques, CTR 1,84%, custo R$ 48,5 mil, 3.245 conversões, R$ 14,95 por conversão; CTR do Google 1,90%, CPC R$ 1,30, parcela do Search 61,8%, 10 palavras-chave e 10 grupos ativos; t1 com pLTV/CAC 0,79. 48 combinações de canal, tipo e período sem erro; só a campanha Search mostra "—" nos indicadores de recursos. Sem rolagem lateral nas tabelas em 1440 e 1280 px nem na página em 375 px.

**Próximo passo:** etapa 7 (textos da IA e selos).

### 14/12: aba Assets, Recomendações (IA) e alertas do Google
**Dados (`scripts/gerar_dados.py`; `conferir_dados.py` com OK e checagens novas)**
- **"cartão de crédito fácil":** o custo por instalação sobe até +30% nas últimas 4 semanas (concorrência no leilão). CAC em 30 dias: R$ 43,36 → R$ 50,19 (43,4% acima da referência de R$ 35).
- **Palavra nova "cartão para negativado"** (grupo "Cartão sem anuidade" do Search, no ar há 60 dias): ~R$ 105 por dia, quase não abre conta e nenhuma nos últimos 20 dias. É gerada depois do laço principal, com sorteio próprio (semente + 31): nenhum outro número muda por causa dela.
- **Data do rótulo de cada recurso** (`rotulo_desde`): "O banco que cabe no seu bolso" está "Baixo" desde 17/11 (22 dias); "Seu dinheiro rende 100% do CDI" (imagem) desde 6 dias atrás, e por isso não dispara. Antes da troca, o recurso rendia como "Bom".
- **Inventário por grupo** (`inventario_google`): títulos, descrições, imagens, vídeos próprios e força do anúncio (Fraca, Média, Boa, Excelente). Só o PMax "Cartão sem anuidade" é Fraca (3 títulos, sem vídeo próprio).
- **Parcela perdida por palavra e por dia** (`linhas_parcela`): por orçamento e por ranking. "abrir conta pelo celular" perde ~25% por orçamento. A parcela do Search agora sai da soma das palavras: 58,8% em 30 dias. O campo antigo `parcela_search` saiu.
- **Conversões plataforma x MMP por campanha:** App · Conta aberta iOS passa a 1,31x (as demais ficam em 1,10 ou 1,18). No iOS, o Google conta os 3 últimos dias inteiros, porque não espera o SKAN.
- **Antes x depois (30 dias):** investimento R$ 1.004.805 → R$ 1.007.950; contas 41.445 → 41.434; CAC R$ 24,24 → R$ 24,33; receita do período R$ 399,4 mil → R$ 399,3 mil. Search (c05): pLTV/CAC 1,41 → 1,35, ainda Otimizar. **Placar dos selos igual:** 2 Escalar, 10 Otimizar, 3 Pausar.

**Regras (`assets/js/regras.js`, bloco `google`)**
- **Rótulo Baixo:** "Baixo" há 14 dias ou mais (fixo, não segue o período).
- **Força fraca:** menos de 5 títulos ou nenhum vídeo próprio.
- **CAC alto:** CAC mais de 30% acima da referência do Search e 3% ou mais da verba do Search no período.
- **Sem conta:** custo acima de R$ 300 e nenhuma conta nos últimos 14 dias (fixo). Prevalece sobre o CAC alto, para dar um alerta por palavra: com 3 contas, o CAC de R$ 1.048 não diz nada.
- **Oportunidade:** pLTV/CAC acima de 1,0 e mais de 20% das impressões possíveis perdidas por orçamento, no período.
- **Plataforma x MMP:** diferença acima de 25% (para mais ou para menos) entre as conversões do Google Ads e as do MMP na campanha, sem os 3 dias do SKAN no iOS.

**Tela**
1. **Recomendações (IA)** logo abaixo dos Alertas: espaço reservado até a etapa 7, como o Diagnóstico da Canais (lê `IPE_TEXTOS.recomendacoesAssets` por canal). Os Alertas levam a marca "regra fixa" e as Recomendações a marca "IA", e a nota explica a diferença. A seção aparece também com o canal Google.
2. **Alertas do Google** no topo da seção Google, com o número e a regra em cada linha. O clique leva à tabela certa. Com Todos os canais, os Alertas gerais ganham a linha "+ 6 alertas do Google, na seção Google".
3. **Força do anúncio por grupo:** tabela com os 10 grupos, contagens abaixo da regra em âmbar e a força com a cor do rótulo.
4. **Palavras-chave do Search:** agora todas as 11 (antes eram as 10 maiores), com pLTV/CAC, parcela de impressões e perdas por orçamento e por ranking. "Sem contas" no CAC quando não há conta.
5. **Indicadores:** "Recursos ativos por tipo" conta o inventário dos grupos (195: 54 títulos, 42 descrições, 80 imagens, 19 vídeos). "% com rótulo Melhor" fica sobre os 13 principais recursos. A parcela do Search mostra as perdas por orçamento e por ranking. A tabela de recursos passou a se chamar "Principais recursos (por impressões)".

**Conferência (cálculo independente em Python x página, 30 dias):** os 6 tipos de alerta aparecem nos períodos de 7, 30 e 90 dias:
- "cartão de crédito fácil": CAC R$ 50,19, 43,4% acima, 4,7% da verba;
- "cartão para negativado": R$ 1,6 mil, 688 cliques e 0 contas em 14 dias;
- "abrir conta pelo celular": pLTV/CAC 1,50, com 25,2% perdidos por orçamento;
- App · Conta aberta iOS: 1.891 contas no Google Ads contra 1.439 no MMP (+31,4%);
- "O banco que cabe no seu bolso": Baixo há 22 dias;
- PMax "Cartão sem anuidade": força Fraca.

48 combinações de filtros sem erro; Visão geral e Canais sem erro. Sem rolagem lateral nas tabelas em 1440 e 1280 px nem na página em 375 px.

**Próximo passo:** etapa 7 (textos da IA: Diagnóstico, Explicar e Recomendações da Assets).

### 14/12: aba Assets, análise final
**Dados (`scripts/gerar_dados.py`; `conferir_dados.py` com OK)**
- **10 criativos históricos já pausados** (p1 a p10: 2 de cada formato), que estrearam entre os dias 6 e 46 da base, cansaram e saíram do ar. Rodam com sorteio próprio (semente + 41) e dividem a verba do grupo enquanto estão no ar: nenhum número dos últimos 30 dias muda por causa deles.
- **m11 ("Pix agendado, sem custo") ficou mais caro** para cair em "Perdendo". É a única mudança nos últimos 30 dias, só nas campanhas onde ele roda (c07, c08 e c11).
- **Antes x depois (30 dias):** investimento igual (R$ 1.007.950); contas 41.434 → 41.522; CAC R$ 24,33 → R$ 24,28; receita do período R$ 399,3 mil → R$ 401,1 mil. **Placar dos selos igual:** 2 Escalar, 10 Otimizar, 3 Pausar.

**Regras (`assets/js/regras.js`, bloco `criativos`)**
- **Teste** (criativo com até 28 dias, desde a estreia; não segue o filtro de período): Aprendendo com menos de 50 contas (inspirado nos 50 eventos semanais por conjunto de anúncios da Meta). Depois: Vencendo se o CAC está 10% ou mais abaixo da média do grupo, Perdendo se está 10% ou mais acima, Empatado entre os dois. A média do grupo são os outros criativos dos mesmos grupos de anúncios, nos mesmos dias. CTR e hook aparecem como contexto.
- **Vida útil:** dias entre a estreia e o 1º dia em que a regra do cansado dispara, nos 180 dias. Só entram criativos que estrearam dentro da base (o t1, no ar desde antes, fica fora, com nota). Como a regra compara com 4 semanas antes, o 1º dia possível é o 35º.

**Tela**
1. **Submenu fixo** no topo da aba: Indicadores, Alertas, Recomendações, Matriz, Testes, Criativos, Formato e tema, Vida útil, Ciclo de vida e Google. Destaca a seção atual ao rolar, rola de lado no celular e esconde o que o filtro esconde (o Google some com TikTok ou Meta).
2. **Testes de criativos**, logo depois da matriz: um cartão por criativo novo, com CAC, CTR e hook contra a média do grupo (distância exata), verba, contas acumuladas com barra até 50 e o status com a regra.
3. **Vida útil por formato**, entre Formato e tema e Ciclo de vida: frase-resumo, barra por formato (traço = média, faixa = do menor ao maior), número de criativos e quais são. Segue o filtro de canal e ignora o de período.
4. **Miniaturas ilustrativas** ("mini anúncios" desenhados, com a frase, a flor do ipê, o botão e a forma do formato: vertical para vídeo, UGC e criador; quadrado para estático; cartas para carrossel). Médias nos cartões e pequenas na tabela.
5. **Δ CTR e Δ CAC** na tabela e nos cartões, contra o período anterior de mesmo tamanho (verde = melhorou; no CAC, cair é bom).
6. **Status "Pausado"** para os criativos que saíram do ar. Eles só aparecem nos períodos em que gastaram (90 dias ou mais).
7. **Tabela sem rolagem lateral:** colunas mais justas e CAC "x% acima da ref.". Abaixo de 1360 px, o minigráfico de CTR por dia sai da tabela e continua nos cartões.

**Conferência (cálculo independente em Python x página):**
- m11: CAC R$ 38,58 contra R$ 29,13 da média do grupo, **32,5% acima: Perdendo**. 448 contas.
- t8 ("Pix na hora, sem tarifa"): CAC R$ 27,47 contra R$ 34,35, **20,0% abaixo: Vencendo**. 328 contas.
- Vida útil: Vídeo UGC ~40 dias, Criador ~48, Vídeo ~57, Estático ~63 e Carrossel ~73 (2 criativos em cada).
- Filtros de canal e período sem erro; Visão geral e Canais sem erro. Sem rolagem lateral nas tabelas em 1440 e 1280 px nem na página em 375 px.

**Próximo passo:** etapa 7 (textos da IA: Diagnóstico, Explicar e Recomendações da Assets).

### 14/12: Assets, ajustes finais
1. **CAC na tabela de criativos em uma linha:** "R$ X ▲ Y%". A frase "Y% acima/abaixo da referência de R$ Z (campanhas onde rodou)" vai para o tooltip (ao passar o mouse).
2. **Zero sem sinal:** variações que arredondam para zero aparecem como "0,0%" (ou "0,0 p.p."), em cinza, sem "+" nem "−". A regra vale para o Δ CTR e o Δ CAC, as distâncias dos Testes e as variações "vs. anterior". Como a função é comum, também vale para a Visão geral e a Canais.
3. **Testes de criativos:** a descrição ficou só com a 1ª frase. A explicação da regra (média do grupo, Aprendendo com menos de 50 contas inspirado nos 50 eventos semanais por conjunto de anúncios da Meta, Vencendo, Perdendo, Empatado) foi para o tooltip do selo "regra fixa".
4. **Sem rolagem lateral em 1280 e 1440 px:** abaixo de 1360 px, a miniatura sai da tabela (como o minigráfico) e continua nos cartões.


### 14/12: aba Sobre o projeto
**O que foi feito:** aba nova, em coluna estreita de leitura e com submenu fixo (mesmo padrão da Assets). Oito seções: O que é, Glossário (CAC, pLTV, pLTV/CAC, MMP, atribuição último clique, SKAN, hook rate, CPI), Como os dados foram feitos (semente e 180 dias vêm dos dados; nota sobre incrementalidade de Meta e TikTok; lista do que foi simulado), Regras de decisão (limites dos selos, alertas e testes lidos de `regras.js`, sem número escrito na mão), Como a IA foi usada, Processo (3 prints de `docs/exploracoes/`, cada um abre a página da exploração em nova aba), Marca (espaço vazio) e Quem fez (LinkedIn).
**Arquivos:** `assets/js/sobre.js` (novo), seção `vSobre` no `index.html`, bloco "Aba Sobre" no fim do `estilo.css`, `app.js` (liga a aba; o "Em breve" não é mais usado). Os prints não foram copiados: a página lê direto de `docs/exploracoes/`.
**Rascunhos:** todo trecho provisório usa a classe CSS `rascunho` (hoje nenhum). Para achar e remover antes de publicar: buscar `rascunho` em `assets/js/sobre.js` e na regra `.rascunho` do `estilo.css`.
**Para o Leo revisar:** a frase de "por que cada uma saiu" foi escrita a partir do PROGRESSO ("jornal demais", "técnica demais", "despojada demais") com um complemento meu; ajuste ao seu gosto. A frase "dias de pagamento" usa os dias 5 e 20 do gerador.
**Conferência:** console sem erro; imagens carregam; sem rolagem lateral em 375 px; as 4 abas alternam sem erro; selos 1,5 e 1,0 vindos de `regras.js`.
**Próximo passo:** etapa 7 (textos da IA: Diagnóstico, Explicar e Recomendações da Assets) e README da etapa 8.

### 14/12: ajustes na aba Sobre
- "com os dados reais" virou "com os dados do projeto" (Processo); na Marca, "o nome e a flor de ipê da marca" virou "o nome e a identidade da marca".
- **SKAN conferido nos dados:** o iOS tem mesmo os 3 últimos dias incompletos (completude 90%, 70% e 40% em `data.skan`). Nas linhas de dados, as instalações de iOS vão de ~520 por dia (dia 177) para 399 e 223 nos dois dias seguintes, e as contas acompanham. A frase do glossário ficou como estava.

### 14/12: etapa 7, textos da IA (1ª rodada: TikTok)
**Plano aprovado pelo Leo:** Diagnóstico por canal e sistema, escrito sobre os últimos 30 dias (janela fixa, com aviso quando o filtro está em 7 ou 90 dias); Explicar por campanha e por período (7, 30 e 90), porque o selo muda com o período (em 7 dias, Meta App · Instalação iOS vira Pausar e Meta App · Conta aberta Android vira Escalar); Recomendações da Assets por canal. Na visão "Todos" do canal, 3 a 5 achados; nas visões por sistema, 2 a 3 achados só com o que é daquele sistema. Rodada feita só com o TikTok, para revisão antes dos outros canais. "Pergunte ao analista" fica para uma rodada depois desta.

**Feito**
- `data/textos-ia.js`: JSON em `window.IPE_TEXTOS` com `base` (data da base, janela de 30 dias, semente), `diagnostico` (chave "canal|sistema"; cada achado com título, fato e ação), `explicar` (campanha › período) e `recomendacoesAssets` (vazio por enquanto).
- TikTok: Todos (4 achados: volume barato com retorno abaixo de 1,0 e a ressalva do último clique com teste de holdout; meta de contas batida com valor por conta baixo; CAC subindo com o criativo cansado; piora gradual), iOS (2: cliente mais valioso mas caro demais; não é efeito do SKAN), Android (2: mesmo CAC com retorno diferente entre Instalação e Conta aberta; saturação na Conta aberta). Explicar das 4 campanhas do TikTok nos 3 períodos (12 textos).
- `assets/js/canais.js`: Diagnóstico lê a chave canal + sistema; cabeçalho "IA · Análise de 10/11 a 09/12/2026 (30 dias)", aviso quando o período não é 30 dias e quando há filtro de Tipo; visão ainda sem texto mostra "ainda não escrito". Botão Explicar ligado onde há texto: abre uma linha abaixo da campanha com o selo, a linha da regra (calculada pela página, não pela IA) e o texto do período. Estilos novos no fim do bloco do diagnóstico em `estilo.css`.
- `scripts/conferir_textos_ia.py` (novo): recalcula de `dados.js` cada número que um bloco pode citar, no formato da página, e exige que todo número escrito no texto esteja nessa lista. Também confere o selo de cada Explicar e as afirmações em palavras ("a única acima de 1,0", "o menor CPI", "os criadores são os que se pagam" etc.). Na 1ª rodada pegou dois arredondamentos meus (9,0% → 9,1% e R$ 22,56 → R$ 22,55).

**Conferência:** `conferir_textos_ia.py` com OK (20 blocos, 199 números). Na página (servidor local temporário): cartões do TikTok Todos/iOS/Android, tabela nos 3 períodos, dica do CAC anterior (R$ 21,73), Google iOS (1,30 e 1,29), pLTV/CAC de 90 dias (0,95, −9,1%) e, na Assets, o alerta do t1 (frequência 4,3, CTR 0,80% contra 1,45%) e os criativos (R$ 55,1 mil, 27,0%, R$ 32,41, 0,79; criadores 1,09, 1,04 e 1,02) batem com o texto. Console sem erro; Meta e Google mostram "ainda não escrito" e Explicar desativado.

**Falta:** revisão do Leo no TikTok; depois Google, Meta e "Todos os canais" (Diagnóstico e Explicar) e as Recomendações da Assets; depois "Pergunte ao analista".

### 14/12: etapa 7, textos da IA (2ª rodada: todos os canais e Recomendações da Assets)
**Ajustes do Leo na revisão do TikTok (valem para todos os canais):** "fato" com até 2 frases (~45 palavras) e "ação" com 1 a 2 frases, sem repetir números que a tabela já mostra; o piso de pLTV/CAC de 1,0 do TikTok foi justificado (canal de descoberta ajuda os outros a converter e perde crédito no último clique, por isso pode ter piso abaixo do 1,25 da empresa; o piso precisa ser confirmado pelo teste de holdout). O Explicar também foi encurtado: sem CAC nem distância da referência em número (já estão na linha da tabela e na linha da regra), com o pLTV por conta e o motivo do selo.

**Feito**
- Diagnóstico das 16 visões com campanhas: Todos (Todos 3 achados; iOS, Android e Web 2 cada), Google (3; 2; 2; 2), Meta (3; 2; 2; 2), TikTok (4; 2; 2). Visões por sistema só com o que é daquele sistema.
- Explicar das 15 campanhas nos 3 períodos (45 textos). Os casos em que o selo muda com o período estão explicados: Meta App · Instalação iOS em Pausar só em 7 dias (SKAN) e Meta App · Conta aberta Android em Escalar só em 7 dias (pede confirmação em 30 dias).
- Recomendações da Assets por canal, com prioridade: Todos (5), Google (5), Meta (5), TikTok (4). Histórias pedidas: negativar "cartão para negativado"; mais verba para "abrir conta pelo celular"; "Pix agendado" perdendo; diversificar o vencedor da Meta ("Abri minha conta no ônibus", frequência subindo de 2,2 para 2,5 em 12 semanas) antes de cansar; TikTok com volume e sem qualidade.
- `assets/js/assets.js`: Recomendações numeradas pela prioridade, com o cabeçalho "IA · análise de 10/11 a 09/12/2026 (30 dias)", aviso quando o período não é 30 dias e quando há filtro de tipo, campanha, formato ou tema. Bolinha da prioridade em `estilo.css`.
- `scripts/conferir_textos_ia.py` ampliado: além das campanhas, recalcula as regras da Assets (cansado, fraco, testes contra a média do grupo, vida útil por formato e canal, palavras-chave com parcela perdida, sem conta em 14 dias, rótulo Baixo, força do anúncio, Google Ads x MMP). Confere também os tamanhos (frases e palavras), a quantidade de achados por visão e se falta algum texto.

**Conferência:** `conferir_textos_ia.py` com OK (99 blocos, 392 números). Ele pegou 3 números meus errados de arredondamento (48,5% → 48,4%; R$ 38,6 mil → R$ 38,7 mil; R$ 26,4 mil → R$ 26,5 mil). Na página (servidor local temporário): cartões de Todos, Google, Meta e TikTok batem; as 16 visões mostram o Diagnóstico; o Explicar está ligado nas 15 campanhas nos 3 períodos; na Assets, as 4 visões mostram as Recomendações e os números dos criativos (16,3%, 1,72, 1,8, 3,7, hook de 51,0%) batem. A conferência na página mostrou que a vida útil segue o filtro de canal (Vídeo UGC ~41 dias na Meta, ~40 no total): o texto da Meta foi corrigido e o script passou a usar o valor por canal. Console sem erro.

**Falta:** revisão do Leo; depois "Pergunte ao analista" e a etapa 8.

### 14/12: etapa 7 aprovada, ajuste final
- O Leo aprovou os textos. Ajuste: "Abra sua conta em 5 minutos" aparecia como fraco na Meta e como modelo no Google. As Recomendações Meta 4, TikTok 4 e Google 5 agora explicam que a mesma mensagem funciona com quem já busca conta (intenção, Google) e não com quem está no feed (descoberta, Meta e TikTok).
- `conferir_textos_ia.py` ganhou a checagem de que o criativo da Meta e o "Passo a passo para abrir a conta" do TikTok têm o mesmo tema ("Abrir conta em minutos") e estão fracos. Conferência com OK (99 blocos, 393 números).

**Próximo passo:** "Pergunte ao analista" e etapa 8.

### 14/12: Pergunte ao analista
**Plano aprovado pelo Leo:** botão fixo em todas as abas que abre um painel lateral com perguntas de diretor e respostas escritas na montagem, com aviso de que não é um chat ao vivo. A Visão geral continua só com fatos; o painel é opcional. Ajustes do Leo no plano: a pergunta 14 virou "Por que o CAC subiu?", separando Black Friday e saturação com números; entrou a pergunta 15, "Qual seria o próximo teste que eu faria?", com 3 testes em ordem.

**Feito**
- `data/textos-ia.js`: bloco `pergunte` com 4 temas e 15 perguntas (Verba e retorno 6; Canais 4; Confiança nos dados 3; Criativos e tendência 2). Cada uma tem resposta (até 3 frases), lista opcional (só na 15), "hipótese a testar" quando a resposta depende de algo que os dados não provam (10 das 15) e "ver na tela" (aba e filtros).
- Pergunta 14 (CAC): o CAC subiu 3,6% em 30 dias; sem os 4 dias da Black Friday (26 a 28/11 e a Cyber Monday, 30/11), a alta seria de 1,9%. Nesses dias o CAC foi 12,3% maior que no resto do período. O que sobra é saturação: fora da Black Friday, a verba por dia cresceu 6,3% e o CPI 3,6%.
- Pergunta 15 (testes, em ordem de verba em jogo): holdout geográfico do TikTok (20,2% da verba); meta de CPA da Google App · Conta aberta iOS ajustada ao MMP (dividir por 1,31); variações de "Abri minha conta no ônibus" antes de cansar.
- `assets/js/pergunte.js` (novo): botão amarelo fixo (no celular só o ícone, acima do menu de baixo) e gaveta à direita com perguntas em sanfona, aviso "Não é um chat ao vivo", aviso extra quando o período não é 30 dias, Esc e clique fora fecham, foco preso dentro da gaveta. O link "Ver em…" abre a aba com canal e sistema escolhidos e o período em 30 dias (`ir()` novo em `canais.js` e `assets.js`; `IPE_APP` em `app.js`). Estilos no fim de `estilo.css`.
- `scripts/conferir_textos_ia.py`: números permitidos por pergunta (incluindo os da pergunta, como os R$ 100 mil), afirmações em palavras (as duas em Escalar são do Google Android; as três em Pausar são do TikTok e somam mais de R$ 100 mil; a Black Friday está na janela e explica cerca de metade da alta; os testes estão em ordem de verba), tamanhos (resposta 1 a 3 frases e até 80 palavras; hipótese 1 a 2 frases; itens de lista até 2 frases), 10 a 15 perguntas, temas e destinos válidos.

**Conferência:** `conferir_textos_ia.py` com OK (114 blocos, 515 números). Teste do próprio conferidor: troquei de propósito 43,5% por 43,4% e 12,3% por 12,0%, e ele acusou os dois. Na página (servidor local temporário): botão em todas as abas; "Ver em Canais › Google › Android" abre a aba com Google e Android e mostra R$ 229.925, CAC de R$ 14,64 e 6,8% abaixo da referência, como na resposta; os links de Assets › Google, Sobre e Visão geral funcionam; com o filtro em 7 dias aparece o aviso; Esc fecha; console sem erro; no celular a gaveta ocupa a tela inteira.

**Achado fora desta etapa:** no celular (375 px), a Visão geral tem 15 px de rolagem lateral (menu de baixo e alguns cartões passam da tela). Já existia antes; fica para a etapa 8.

**Próximo passo:** etapa 8.

### 14/12: largura em telas grandes
- O Leo viu, num monitor de 27", uma faixa vazia grande à direita: o conteúdo tinha limite de 1640 px e ficava alinhado à esquerda.
- `estilo.css`: o conteúdo passa a ocupar a largura da tela até 2240 px e, acima disso, fica centralizado; a partir de 1900 px as margens laterais sobem de 28 para 36 px. Os limites de leitura de texto (aba Sobre, respostas do painel) continuam.
- Conferência (servidor local temporário): em 2560 px o conteúdo vai de 269 a 2509 px (centralizado, 44 px de folga de cada lado), nas 4 abas, com os gráficos ocupando toda a largura; em 1920 px preenche até a borda; em 1440 px nada muda.


### 14/12: etapa 8a, rolagem lateral no celular corrigida
- **Causa:** (1) na Visão geral, os cartões menores (CAC, custo por 1º depósito etc.) tinham medidor de 70 px + texto sem quebra de linha, e o texto passava 15 px da tela; isso também esticava o menu de baixo, que é fixo na largura da página. (2) Na Assets e na Sobre, o submenu fixo usava margem de -16 px enquanto o conteúdo tem 14 px de margem: 2 px a mais.
- **Correção (`estilo.css`, só em telas até 760 px):** nos cartões menores o medidor fica em cima do valor e o texto pode quebrar; submenu com margem de 14 px.
- **Conferência em 375 px nas 4 abas** (servidor local temporário): largura da página = 375 px em todas, menu de baixo termina em 375 px. As tabelas largas continuam com rolagem própria dentro do cartão (de propósito).

### 14/12: etapa 8a, READMEs
- `README.md` (PT) e `README.en.md` (EN), com link de um para o outro no topo. Seções: Destaques (4 achados), o que é, abas, regras de decisão, dados, uso da IA, processo (as 3 explorações dentro de `<details>`), como abrir, quem fez. Sem licença.
- Print da Visão geral em `docs/visao-geral.png` (Chrome sem janela, 1440 px, 30 dias), no topo no lugar do GIF. Para refazer: tirar novo print do `index.html#visao-geral`.
- Correção do Leo: no último clique, Meta e TikTok tendem a ser SUBestimados (o crédito vai para o Google).
- **A preencher:** link do site e GIF (marcados como `[a preencher]` / `[to be added]`). Destaques tirados dos textos da IA e do `PROGRESSO` (números conferidos antes por `conferir_textos_ia.py`).
- **Falta na etapa 8:** GIF, post do LinkedIn, racional do nome, rascunhos da aba Sobre (classe `rascunho`), push e GitHub Pages.

### 14/12: etapa 9a, marca final e ajustes antes de publicar
- **Logo novo:** "ipê" em Space Grotesk 700 com o circunflexo do "ê" desenhado como chevron amarelo (#F2B705). As letras viraram contornos (sem depender de fonte instalada). Arquivos: `assets/img/logo-ipe.svg` (palavra) e `assets/img/icone-ipe.svg` (chevron amarelo sobre quadrado grafite #1F2933, também é o favicon). Aplicado no menu lateral (no modo estreito só o ícone), no favicon e nas miniaturas de anúncio da Assets. A flor antiga ficou em `docs/exploracoes/flor-ipe-antiga.svg`; as explorações A/B/C e o `rascunho-ipe.html` não foram alterados (histórico).
- **Aba Sobre › Marca:** texto "Por que Ipê" do Leo, em 3 parágrafos, com o ícone ao lado (em cima no celular). O `[rascunho]` da Marca saiu; resta 1 (Como a IA foi usada).
- **Nome aprovado:** "provisório" removido dos dois READMEs, do ESCOPO, do CLAUDE e do PROGRESSO.
- **Referências de terceiros:** `docs/referencias/` removida do repositório (`git rm`); cópia conferida em uma pasta fora do repositório. Os READMEs dizem "inspirada em referências de dashboards financeiros". O histórico do git não foi reescrito (decisão do Leo): as imagens continuam em commits antigos.
- **ROAS → "Receita ÷ investimento (período)"** na Visão geral e na Canais (cartão e cabeçalho da tabela: "Receita ÷ invest."), com a legenda em letra legível: "Receita ÷ investimento nas mesmas datas. Mede só o período: o retorno de longo prazo é o pLTV/CAC."
- **CLAUDE.md:** fonte corrigida para IBM Plex Sans (Space Grotesk só no logo).
- Print `docs/visao-geral.png` refeito com o logo e o cartão novos.
- **Conferência (servidor local temporário):** console sem erro; sem rolagem lateral em 375 px nas 4 abas; nenhum "ROAS" restante na página.

**Falta na etapa 9:** GIF, post do LinkedIn, link do site nos READMEs, push e GitHub Pages.


### 14/12: aba Sobre, ordem das seções
- A seção "Marca" passou para logo depois de "O que é" (menu de seções e corpo da página). Console sem erro.

### 14/12: aba Sobre, "Como a IA foi usada" escrita
- O `[rascunho]` foi trocado pelos dois parágrafos do Leo, com os títulos em negrito ("O que funcionou e onde eu entrei." e "Onde a IA não fica sozinha."), depois dos dois parágrafos que já existiam.
- Não sobra nenhum trecho de rascunho: a classe `rascunho` (CSS), a constante `RASC` e o comentário em `sobre.js` foram removidos. Busca em `index.html` e `assets/`: zero ocorrências. Console sem erro.


### 14/12: GIF de demonstração e links nos READMEs
- **`docs/demo.gif`** (1280 × 760, 30 s, 1,9 MB): Visão geral de 30 para 90 dias; aba Canais filtrando TikTok e abrindo um ✦ Explicar; aba Assets rolando até os testes de criativos; painel "Pergunte ao analista" abrindo uma resposta. Quadros tirados do site pelo servidor local com o Chrome em modo headless; montagem com Pillow (instalado só para o usuário, `pip --user`, nada no repositório). O script de captura ficou fora do repositório.
- Nos dois READMEs: o GIF ocupa o lugar do print e os "[a preencher]" viraram o link https://leonardo-denis.github.io/dashboard-midia-ipe/. O `docs/visao-geral.png` continua na pasta, sem uso nos READMEs.
- **Falta:** post do LinkedIn, push (GitHub Desktop) e ligar o GitHub Pages.
