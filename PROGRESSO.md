# PROGRESSO.md: diário do projeto

## Etapas
- [x] 1. Marca e metas (10/12)
- [x] 2. Rascunho visual: Visão geral, Canais e Assets (10/12)
- [x] 3. Pasta do projeto, CLAUDE.md, GitHub e primeiro teste no Claude Code (10/12)
- [x] 4. Script de dados fictícios (10/12)
- [ ] 5. Visão geral de verdade + publicar no GitHub Pages
- [ ] 6. Abas Canais e Assets
- [ ] 7. Textos da IA (Diagnóstico, Explicar) e selos (usar Opus)
- [ ] 8. Aba Sobre, README PT/EN, GIF, post do LinkedIn, racional do nome

## Diário
### 10/12
- Escopo, marca (Ipê, provisório) e metas definidos. Rascunho aprovado em `docs/rascunho-ipe.html`.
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

**Placar (últimos 30 dias, 10/11 a 09/12): 2 Escalar, 10 Otimizar, 3 Pausar.**

| Canal | Campanha | Sistema | pLTV/CAC | Selo | CAC x referência |
| --- | --- | --- | --- | --- | --- |
| Google | App · Instalação | Android | 1,79 | Escalar | R$ 14,50 (7,6% abaixo da ref. de R$ 15,70) |
| Google | App · Instalação | iOS | 1,32 | Otimizar | R$ 34,24 (9,2% abaixo da ref. de R$ 37,70) |
| Google | App · Conta aberta | Android | 1,93 | Escalar | R$ 14,57 (7,2% abaixo da ref. de R$ 15,70) |
| Google | App · Conta aberta | iOS | 1,38 | Otimizar | R$ 35,40 (6,1% abaixo da ref. de R$ 37,70) |
| Google | Search · Genérico | Web | 1,36 | Otimizar | R$ 34,56 (1,3% abaixo da ref. de R$ 35) |
| Google | PMax · Conta digital | Web | 1,35 | Otimizar | R$ 29,61 (1,3% abaixo da ref. de R$ 30) |
| Meta | Advantage+ App · Instalação | Android | 1,40 | Otimizar | R$ 21,71 (1,0% acima da ref. de R$ 21,50) |
| Meta | Advantage+ App · Instalação | iOS | 1,06 | Otimizar | R$ 49,01 (5,0% abaixo da ref. de R$ 51,60) |
| Meta | App · Conta aberta | Android | 1,47 | Otimizar | R$ 21,60 (0,5% acima da ref. de R$ 21,50) |
| Meta | App · Conta aberta | iOS | 1,13 | Otimizar | R$ 49,08 (4,9% abaixo da ref. de R$ 51,60) |
| Meta | Site · Web-to-app | Web | 1,10 | Otimizar | R$ 37,68 (0,8% abaixo da ref. de R$ 38) |
| TikTok | App · Instalação | Android | 0,94 | Pausar | R$ 23,67 (0,3% acima da ref. de R$ 23,60) |
| TikTok | App · Instalação | iOS | 0,70 | Pausar | R$ 57,13 (0,9% acima da ref. de R$ 56,60) |
| TikTok | App · Conta aberta | Android | 1,04 | Otimizar | R$ 23,31 (1,2% abaixo da ref. de R$ 23,60) |
| TikTok | App · Conta aberta | iOS | 0,76 | Pausar | R$ 55,27 (2,3% abaixo da ref. de R$ 56,60) |

Observação: as campanhas de iOS incluem os 3 últimos dias incompletos do SKAN, o que puxa o pLTV/CAC delas um pouco para baixo. Na etapa 7, a regra vai para `assets/js/regras.js`.

### 10/12: fluxo do Git
- Regra no CLAUDE.md: o Claude faz commits no `main`, mas não faz push; o Leo faz o push pelo GitHub Desktop.
