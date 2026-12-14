# CLAUDE.md: regras do projeto

Este arquivo é lido pelo Claude Code no início de toda conversa. Ele traz o contexto e as regras fixas do projeto.

## Quem sou e o que é o projeto
- Sou o Leo, gestor sênior de Growth/Performance (9 anos, fintech e apps). Não sou programador.
- Projeto 1 do meu portfólio no GitHub: um dashboard de mídia paga com IA para uma fintech fictícia (Ipê).
- O escopo completo está em `ESCOPO.md`. O rascunho visual aprovado está em `docs/rascunho-ipe.html`.

## Como trabalhar comigo
- Fale sempre em português.
- Antes de mudar arquivos, me diga em 2 ou 3 frases o que vai fazer e por quê.
- Explique termos técnicos com uma analogia simples na primeira vez que aparecerem.
- Faça uma etapa por vez. No fim de cada etapa, atualize o `PROGRESSO.md` (o que foi feito, o que falta, decisões).
- Se algo do escopo não fizer sentido tecnicamente, me avise antes de mudar.
- Trabalhe direto no branch `main` (sem criar branches nem pull requests).
- Faça commits, mas não tente push; o Leo faz o push pelo GitHub Desktop.

## Regras fixas
- Dados 100% fictícios, gerados por script com semente fixa (sempre os mesmos números). Nunca dados reais de cliente.
- Números de negócio vêm do MMP simulado (fonte única da verdade).
- Nenhuma chave de API na página. A IA da v1 são textos gerados na montagem e salvos na página.
- Metas sempre como distância exata ("4,3% acima da meta de R$ 25", "0,7 p.p. abaixo"). Nunca escrever só "fora da meta".
- Visão geral sem recomendações (só fatos). Recomendações ficam no "Diagnóstico" da aba Canais.
- Selos Escalar/Otimizar/Pausar vêm de regras fixas; a IA só explica.

## Tecnologia
- Site estático (HTML, CSS e JavaScript), sem servidor, publicado no GitHub Pages.
- Gráficos com ECharts. Fonte IBM Plex Sans (Space Grotesk só no logo).
- Tema escuro: fundo #111519, cartões #1A2027, grafite #1F2933, amarelo-ipê #F2B705 só para destaque, creme #FFF8E1 para textos de destaque. Verde e vermelho só para status.
- Estrutura sugerida: `index.html`, `assets/` (css, js), `data/` (dados gerados), `scripts/` (gerador de dados), `docs/` (rascunho, imagens).
- Use a skill frontend-design para o visual: deve parecer produto de verdade, não "cara de IA".
