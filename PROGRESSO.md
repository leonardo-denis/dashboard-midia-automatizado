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
- Decisão aprovada: selos conforme o escopo (os valores do rascunho, 1,45 e 1,05, não valem):
  - Escalar: pLTV/CAC > 1,5 e CAC na meta (até R$ 25).
  - Pausar: pLTV/CAC < 1,0 ou CAC mais de 30% acima da meta (acima de R$ 32,50).
  - Otimizar: todos os outros casos.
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
- Selos (etapa 7): com a regra "Pausar se CAC > R$ 32,50", 9 das 15 campanhas saem Pausar, incluindo todas as de iOS e Search/Meta web, cujos CACs de referência do próprio escopo (R$ 35, R$ 38) já passam do limite. Hoje: 2 Escalar, 4 Otimizar, 9 Pausar. Decidir na etapa 7 se a régua de CAC deve ser por sistema/tipo de campanha.
- Inst→conta total de app ficou 37,2% (meta ~40%): com o TikTok na faixa de 22 a 28%, a média não chega a 40% sem tirar algum canal da faixa.
- TikTok iOS com CPI R$ 14,34 (2,4% acima do teto): efeito do criativo cansado, mantido de propósito.

**Próximo passo:** etapa 5 (Visão geral de verdade + GitHub Pages).
