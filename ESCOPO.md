# Escopo do Projeto 1: dashboard de mídia paga com IA

Documento de referência para o Claude Code. Decisões tomadas pelo Leo em 10/12/2026.
Rascunho visual aprovado: `docs/rascunho-ipe.html` (abrir no navegador). Ele é a planta: a versão final deve manter o conteúdo e elevar o acabamento.

## Produto
- Fintech fictícia brasileira **Ipê** (nome provisório), banco digital, produto = **abertura de conta digital**, atrativo = cartão sem anuidade.
- Marca: grafite #1F2933 (principal), amarelo-ipê #F2B705 (destaque), creme #FFF8E1. Dashboard em tema escuro grafite, amarelo só no que importa. Verde/vermelho reservados para status (Escalar/Pausar).
- Público do dashboard: recrutadores e gestores/diretores de growth.
- Tudo em português. README em português e inglês.

## Dados (fictícios, script com semente fixa)
- 90 dias (gerar 180 para ter período anterior), diário, de 13/06/2026 a 09/12/2026. Fonte única: MMP (simulado).
- Canais: Google, Meta, TikTok. App é prioridade (80% da verba), web 20% (Google Search genérico + PMax, Meta site). Sem branded por enquanto. Sem campanhas de reengajamento.
- Web é sempre web-to-app: não existe abertura de conta no site. As campanhas web levam o usuário a instalar o app (atribuído pelo MMP via link de rastreamento) e a conta é aberta no app.
- 3 níveis: campanha → grupo de anúncios → criativo/asset.
- Funil app: impressões → cliques → instalações → contas abertas (métrica principal) → 1º depósito (ativação).
- Funil web: impressões → cliques → visitas → instalações (web-to-app) → contas abertas (no app) → 1º depósito.
- Criativos de vídeo (Meta e TikTok) trazem visualizações de 3 segundos (para o hook rate) e retenção 25/50/75/100%.
- Histórias embutidas: criativo do TikTok cansando (frequência > 4, CTR caindo); fim de semana ~22% mais fraco; TikTok com CPI barato mas CAC/pLTV piores; iOS com dados atrasados (SKAN); saturação (mais verba = CPI mais caro).

## Metas
| Item | Meta |
| --- | --- |
| Investimento | R$ 1 milhão/mês (80% app, 20% web) |
| Canais | Google 45%, Meta 35%, TikTok 20% |
| Instalação → conta | ~40% |
| CAC (custo por conta aberta) | R$ 25 |
| Conta → 1º depósito | ~50% |
| Custo por 1º depósito | R$ 50 |
| Receita do período | R$ 400 mil/mês (receita gerada nas datas do filtro, por data de calendário, por clientes de qualquer safra) |
| pLTV/CAC (pLTV 180 dias, previsto pelos 7 primeiros dias) | 1,25 a 1,5 |

Faixas por canal (app): Google App CPI Android R$5-7 / iOS R$12-16, inst→conta 42-47%, CAC ~R$19. Meta CPI R$6-9 / R$16-21, 38-42%, CAC ~R$27. TikTok CPI R$4-6 / R$11-14, 22-28%, CAC ~R$29. iOS ≈ 2,4x Android. Web: Search genérico CAC ~R$35, PMax ~R$30, Meta web ~R$38.

Selo de decisão (por regra, não pela IA), decidido só pelo pLTV/CAC da campanha: **Escalar** se > 1,5; **Otimizar** de 1,0 a 1,5 (inclusive); **Pausar** se < 1,0. O CAC não decide o selo: aparece só como distância da referência do mesmo canal e sistema (iOS com iOS, Android com Android, Web com Web).

Referências de CAC por canal e sistema (app derivado da referência do canal, com iOS = 2,4x Android e a mistura de verba do gerador; a média ponderada volta à referência do canal):

| Canal | Android | iOS | Web |
| --- | --- | --- | --- |
| Google | R$ 15,70 | R$ 37,70 | Search genérico R$ 35; PMax R$ 30 |
| Meta | R$ 21,50 | R$ 51,60 | Site R$ 38 |
| TikTok | R$ 23,60 | R$ 56,60 | — |

Referências de ativação e de custo por 1º depósito por canal (aba Canais), como o CAC: **ativação** Google 52%, Meta 50%, TikTok 40%; **custo por 1º depósito** = CAC de referência ÷ ativação de referência (Google R$ 36,54; Meta R$ 54,00; TikTok R$ 72,50). Em Todos os canais vale a meta geral (50% e R$ 50). Com sistema escolhido, a referência é a média das campanhas selecionadas, ponderada pelo investimento (verba ÷ contas esperadas). CPI e instalação → conta usam as faixas por canal acima (CPI só com canal e sistema Android/iOS escolhidos; instalação → conta com canal e sistema Android/iOS, ou a meta geral de ~40% em Todos x Todos).

Metas por canal (investimento e contas), usadas na Visão geral:
- **Investimento do canal** = participação do canal x R$ 1 milhão (Google R$ 450 mil, Meta R$ 350 mil, TikTok R$ 200 mil por mês).
- **Contas do canal**: a meta total de 40.000 contas/mês é distribuída entre os canais em proporção à verba planejada ÷ CAC de referência do canal (R$ 19, R$ 27 e R$ 29). Pesos: Google 450.000/19, Meta 350.000/27, TikTok 200.000/29, normalizados para somar 40.000. Resultado: Google ~21.757, Meta ~11.908, TikTok ~6.335. As metas de canal escalam com o filtro de período (dias ÷ 30), como as demais.

Metas sempre mostradas como distância exata ("4,3% acima", "0,7 p.p. abaixo"), nunca "fora da meta".

## Abas
1. **Visão geral** (diretor, "sala de controle": densa, cabe em pouco mais de uma tela): só filtro de período. 4 cartões grandes (contas, 1º depósitos, receita, investimento) com distância da meta e minigráfico; 5 menores com medidor de meta (CAC, custo por 1º depósito, ativação, ROAS 30d sem medidor, pLTV/CAC); destaques factuais em faixas de insight com ícone (sem recomendações); realizado x meta acumulado; contas e 1º depósitos por dia; meta x realizado por canal (barras de progresso de investimento e contas); eficiência por canal (bolhas CAC x pLTV/CAC); funil app x web.
2. **Canais** (operacional): seletor de canal, de sistema (iOS/Android/Web) e de tipo de campanha (Instalação/Conta aberta/Web-to-app); KPIs do canal; ritmo do mês (gasto e contas x plano, com projeção de fechamento); **Diagnóstico** (recomendações escritas pelo Claude); tabela de campanhas com frequência (Meta/TikTok; "—" no Google), selo e botão Explicar; clique na campanha abre os grupos; tendência diária com até 2 métricas (dois eixos); coorte de ativação (safras semanais x 1º depósito em D0, D1, D3, D7, D14, D30); quadro SKAN no filtro iOS.
3. **Assets** (feita em 11/12; detalhes no PROGRESSO): filtros canal, tipo, campanha, formato, tema e período; indicadores, alertas por regra (cansado, fraco, concentração), espaço "Recomendações (IA)" logo abaixo dos alertas (preenchido na etapa 7; alertas = regras fixas, recomendações = IA), matriz CTR x pLTV/CAC, tabela ou cartões, formato e tema, ciclo de vida, retenção e hook, submenu fixo com âncoras para as seções, testes de criativos (novos, até 28 dias, contra a média do grupo: Aprendendo, Vencendo, Perdendo ou Empatado), vida útil por formato (dias até o cansaço), miniaturas ilustrativas dos criativos e colunas Δ CTR e Δ CAC contra o período anterior. Google: indicadores próprios, alertas do Google por regra fixa (rótulo "Baixo" há 14 dias ou mais, força do anúncio fraca, palavra-chave com CAC alto, palavra-chave sem conta em 14 dias, oportunidade por orçamento, conversões plataforma x MMP), força do anúncio por grupo, palavras-chave do Search (MMP, com parcela de impressões e perdas do Google Ads) e recursos de App/PMax com impressões, cliques, CTR, custo, conversões, custo por conversão e rótulo, com fonte "Google Ads (plataforma)": o MMP não abre o Google por recurso, então não há CAC nem pLTV por recurso, e a frequência fica "—". Meta/TikTok = cartões ou lista, alerta de criativo cansado, hook rate, retenção 25/50/75/100%.
4. **Sobre o projeto**: dados simulados, método, regra do pLTV, metas, como a IA foi usada, racional da marca (Leo escreve), quem fez.

## IA
- v1 pública: textos (Diagnóstico, Explicar) gerados pelo Claude Code na montagem e salvos na página. Sem chave de API, sem custo por visita.
- "Pergunte ao analista" (14/12): botão fixo em todas as abas com 15 perguntas de diretor e respostas escritas na montagem (não é chat ao vivo; aviso no painel). Respostas com "hipótese a testar" quando os dados não provam a conclusão.
- v2: versão funcional ao vivo rodando no Mac (como o Jarvis), gravada em vídeo.

## Fora da v1
Aba SKAN completa; coluna plataforma x MMP; termos de busca e índice de qualidade; branded pago x orgânico; chat ao vivo.

## Mudanças de escopo
- 10/12/2026: selo passa a depender só do pLTV/CAC; CAC vira distância da referência por canal e sistema.
- 10/12/2026 (etapa 4): removidas as campanhas de Reengajamento; web passa a ser só web-to-app (conta sempre aberta no app); funil web = cliques › visitas › instalações › contas › 1º depósito; vídeos com visualizações de 3 segundos para o hook rate.
- 11/12/2026 (redesenho): sistema visual com duas intensidades. Visão geral = sala de controle (densa e vibrante); Canais e Assets = mesa de trabalho (calma, tabelas legíveis, cor só para alerta e decisão). Menu lateral com as 4 abas, filtro de período em todas as abas, Manrope guardada no projeto.
- 11/12/2026 (redesenho): saem da Visão geral o gráfico "investimento x receita semanal com ROAS" (o ROAS tem cartão próprio) e "participação dos canais" (vira a barra de investimento em "meta x realizado por canal"). Entra a regra de metas por canal descrita acima.
- 11/12/2026 (redesenho): Canais ganha mapa de calor de contas por dia da semana (13 semanas fixas, ignora o filtro de período); selo Otimizar com contorno amarelo-ipê, Escalar em verde e Pausar em vermelho; Diagnóstico e Explicar entram na etapa 7 (a página só reserva o espaço).
- 11/12/2026 (Canais): indicadores em duas linhas, Negócio e Mídia; funil do canal ao lado do CAC diário; seletor de colunas Negócio | Mídia na tabela de campanhas; ativação e custo por 1º depósito passam a ser comparados com a referência do canal (Google 52%, Meta 50%, TikTok 40%). "Alcance" não existe nos dados: aparece como estimativa (impressões ÷ frequência média).
- 11/12/2026 (Canais, rodada final): "Receita D30" e "ROAS D30" dão lugar a "Receita do período" e "ROAS do período" (receita ÷ investimento nas datas do filtro) em todas as abas; a meta de R$ 400 mil/mês passa a valer para a receita do período. O pLTV/CAC continua por safra. Entram na aba Canais o filtro de tipo de campanha, o bloco "Ritmo do mês", o gráfico de tendência com seletor de métricas (no lugar de "CAC e contas por dia"), a variação do CAC na tabela de campanhas e a coorte de ativação. Dados: receita por data de calendário, tempo até o 1º depósito, pico de salário (~15%) e feriados de 07/09, 12/10 e 02/11 (feriado no domingo não soma as quedas).
- 14/12/2026 (Assets, análise final): testes de criativos por regra fixa (bloco `criativos.teste` de `regras.js`): Aprendendo com menos de 50 contas desde a estreia (inspirado nos 50 eventos semanais por conjunto de anúncios da Meta); depois, Vencendo com CAC 10% ou mais abaixo da média do grupo, Perdendo com 10% ou mais acima, Empatado entre os dois. Vida útil por formato = dias entre a estreia e o 1º disparo da regra do cansado (só criativos que estrearam dentro da base; o 1º dia possível é o 35º). Dados: 10 criativos históricos já pausados (status "Pausado") e o m11 mais caro. Miniaturas são desenhos ilustrativos, não anúncios reais.
- 14/12/2026 (Assets, 2ª rodada): espaço "Recomendações (IA)" abaixo dos alertas. Alertas do Google por regra fixa (bloco `google` de `regras.js`): rótulo "Baixo" há 14 dias ou mais; força do anúncio fraca (menos de 5 títulos ou sem vídeo próprio); palavra-chave com CAC mais de 30% acima da referência e 3% ou mais da verba do Search; palavra-chave com custo acima de R$ 300 e nenhuma conta nos últimos 14 dias (prevalece sobre o CAC alto); oportunidade (pLTV/CAC acima de 1,0 e mais de 20% das impressões perdidas por orçamento); conversões Google Ads x MMP com diferença acima de 25% (sem os 3 dias do SKAN). Dados novos: data do rótulo, inventário e força por grupo, parcela perdida por orçamento e por ranking por palavra, fator plataforma x MMP por campanha, alta de CPC em "cartão de crédito fácil" e a palavra "cartão para negativado".
- 14/12/2026 (Assets): o Google Ads passa a informar impressões, cliques, custo e conversões por recurso (App e PMax), gerados pelo script como números da plataforma (conversões ~10% acima do MMP; iOS ~20%), além da parcela de impressões do Search por dia. Substitui a nota antiga "o Google não informa custo nem CAC por recurso". A matriz de decisão passa a ser CTR x pLTV/CAC (linha em 1,0), com quadrantes "Atrai e se paga", "Se paga, mas atrai pouco: testar ganchos", "Atrai, mas não se paga: revisar a promessa" e "Não atrai nem se paga" (sem as palavras dos selos, que são das campanhas). Canal e formato viram ícones antes do nome do criativo.
- 11/12/2026 (Assets): regras fixas de criativo em `regras.js`: cansado (últimos 7 dias, frequência > 3,5 e CTR caindo mais de 30% contra 4 semanas antes; não segue o filtro de período), fraco (CTR ou hook 35% ou mais abaixo da média do canal), concentração (> 40% da verba do grupo), novo (até 28 dias). Na matriz (até 14/12), o CAC era um índice da referência das campanhas onde o criativo rodou (100 = na referência). Palavras-chave do Search ficam em Assets. Dados: t1 com ~45% da verba dos grupos "Amplo 18 a 34 anos" do TikTok.
