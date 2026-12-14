# Ipê · Dashboard de mídia paga com IA

[English version](README.en.md)

Todos os dados deste projeto são simulados. A Ipê é uma fintech fictícia.

![Demonstração do dashboard: Visão geral, Canais, Assets e Pergunte ao analista](docs/demo.gif)

*Site: [https://leonardo-denis.github.io/dashboard-midia-ipe/](https://leonardo-denis.github.io/dashboard-midia-ipe/)*

## O que é e para quem

É um dashboard de aquisição de uma fintech fictícia, a Ipê, um banco digital que usa o cartão sem anuidade como atrativo para a abertura de conta. Ele reúne Google, Meta e TikTok, em app e web-to-app, e responde o que um gestor de growth precisa saber na segunda-feira: se a meta está sendo batida, onde está o problema e o que fazer. Fiz para mostrar como penso a análise de mídia paga. Os leitores que tenho em mente são gestores e diretores de growth, quem recruta para essa área e colegas de profissão, que trabalham com mídia e growth. Trabalho com isso há 9 anos, em fintechs e apps.

## O que cada aba responde

- **Visão geral:** como estamos contra a meta? Só fatos, sem recomendação: contas, 1º depósitos, receita, investimento, CAC, ativação e pLTV/CAC, sempre com a distância exata da meta.
- **Canais:** onde está o problema e o que fazer? Campanhas com selo, diagnóstico por canal e sistema, ritmo do mês, tendência diária, coorte de ativação e o quadro do SKAN no iOS.
- **Assets:** quais criativos funcionam, quais cansaram e o que produzir a seguir? Alertas por regra, testes de criativos, vida útil por formato e uma seção própria do Google (palavras-chave e recursos).
- **Sobre o projeto:** como isso foi feito, com glossário, regras e processo.
- **Pergunte ao analista:** botão em todas as abas com 15 perguntas que um diretor faria. As respostas foram escritas na montagem. Não é um chat ao vivo, e o painel avisa isso.

## Exemplos do que o dashboard encontra

São achados nos dados simulados, escolhidos para mostrar o tipo de leitura que o dashboard permite.

- **TikTok traz volume sem qualidade:** o CPI é o mais baixo dos três canais (R$ 7,18), mas só 24,9% das instalações viram conta, contra 42,9% no Google. O pLTV/CAC do canal fecha em 0,90.
- **O Google Ads conta 31% mais que o MMP no iOS:** na campanha App · Conta aberta iOS, são 1.891 contas na plataforma contra 1.439 no MMP.
- **O CAC subiu 3,6% em 30 dias; metade é Black Friday e metade é saturação:** sem os 4 dias da Black Friday, a alta seria de 1,9%.
- **Uma palavra-chave gasta e não converte:** "cartão para negativado" custou R$ 1,6 mil e 688 cliques nos últimos 14 dias, sem nenhuma conta aberta.

## Regras de decisão

O selo de cada campanha depende só do pLTV/CAC (pLTV de 180 dias, previsto pelos 7 primeiros dias, dividido pelo CAC):

| pLTV/CAC | Selo |
| --- | --- |
| acima de 1,5 | Escalar |
| de 1,0 a 1,5 | Otimizar |
| abaixo de 1,0 | Pausar |

O CAC não decide o selo. Ele aparece como distância da referência do mesmo canal e sistema (iOS com iOS, Android com Android). Os alertas de criativo (cansado, fraco, concentração de verba) e de Google (rótulo baixo, palavra-chave sem conta etc.) também são regras fixas, escritas em `assets/js/regras.js`.

**A IA explica e não decide.** O selo e os alertas vêm das regras; o texto da IA conta o porquê e sugere a ação.

## Como os dados foram feitos

- **São simulados.** Um script em Python (`scripts/gerar_dados.py`) gera tudo com semente fixa (20261209), então os números são sempre os mesmos. São 180 dias (13/06 a 09/12/2026) e 15 campanhas. Nenhum dado de cliente real foi usado.
- **O MMP simulado é a fonte da verdade.** Todo número de negócio (contas, depósitos, receita) vem dele. O Google Ads aparece só onde a plataforma informa algo que o MMP não abre, como custo por recurso, e sempre rotulado como fonte da plataforma.
- **Atribuição por último clique.** Isso tem um limite: canais de descoberta, como Meta e TikTok, tendem a ser subestimados. A pessoa vê o vídeo, busca depois e o crédito vai para o Google. Só um teste de incrementalidade (por exemplo, um holdout geográfico) mede esse efeito, e os textos do dashboard dizem isso quando recomendam cortar verba de um canal de descoberta.
- **iOS e SKAN:** os 3 últimos dias de iOS chegam incompletos, e o dashboard avisa quando isso afeta um número.
- Histórias embutidas de propósito: um criativo do TikTok que cansa, fim de semana cerca de 20% mais fraco, dias de salário e feriados, Black Friday e saturação (mais verba, CPI mais caro).

## Como usei a IA

- **Para construir:** o código foi feito com o Claude Code, a partir do escopo que escrevi e do rascunho visual que aprovei. Eu defini o que mostrar e as regras; ele escreveu o código, e eu revisei cada etapa.
- **Textos gerados e congelados, sem API:** o Diagnóstico, o "Explicar", as Recomendações e as respostas do "Pergunte ao analista" foram escritos na montagem e salvos em `data/textos-ia.js`. A página publicada não tem chave de API nem custo por visita.
- **Conferidor de números:** `scripts/conferir_textos_ia.py` recalcula, a partir dos dados, cada número que um texto pode citar (hoje 515) e exige que todo número escrito esteja nessa lista. Também confere os selos e as afirmações em palavras ("a única acima de 1,0"). Testei o conferidor trocando números de propósito, e ele acusou.

## Processo

O visual passou por várias rodadas. Antes da direção final testei três direções e descartei as três. Os prints do topo de cada uma:

<details>
<summary>As 3 direções visuais descartadas</summary>

**A. Relatório editorial** (serifa, filetes, sem cartões): jornal demais.

![Exploração A](docs/exploracoes/exploracao-a.png)

**B. Terminal de mercado** (preto, fonte monoespaçada, âmbar): técnica demais.

![Exploração B](docs/exploracoes/exploracao-b.png)

**C. Produto Ipê** (creme, flor de ipê, faixas de cor): despojada demais.

![Exploração C](docs/exploracoes/exploracao-c.png)

As páginas completas estão em `docs/exploracoes/` e abrem com dois cliques.

</details>

A direção aprovada usa duas intensidades: a Visão geral é uma "sala de controle" (densa, com medidores e cor), e Canais e Assets são uma "mesa de trabalho" (calma, com tabelas legíveis e cor só para alerta e decisão). A direção foi inspirada em referências de dashboards financeiros.

## Como abrir no computador

Dê dois cliques em `index.html`. Não precisa de servidor, instalação nem internet (a fonte e o ECharts estão na pasta).

Para regerar os dados, é preciso ter o Python 3 e rodar:

```bash
python3 scripts/gerar_dados.py
python3 scripts/conferir_dados.py
```

O primeiro grava `data/dados.js`; o segundo confere que os níveis (anúncio, grupo, campanha, canal) somam certo. Para conferir os textos da IA: `python3 scripts/conferir_textos_ia.py`.

## Quem fez

Leonardo Denis, gestor sênior de Growth/Performance. [LinkedIn](https://www.linkedin.com/in/leonardodenis-growth-performance/)
