// Textos da IA (etapa 7): Diagnóstico e Explicar (aba Canais) e Recomendações (aba Assets).
// Escritos pelo Claude na montagem, a partir de data/dados.js, e salvos aqui: a página não chama nenhuma IA.
// Todo número citado é conferido por scripts/conferir_textos_ia.py (rodar depois de regerar os dados).
// Formato: JSON dentro de window.IPE_TEXTOS (o script de conferência lê este arquivo como JSON).
// Diagnóstico: chave "canal|sistema", janela fixa de 30 dias. Explicar: por campanha e por período (7, 30, 90).
window.IPE_TEXTOS = {
  "base": { "ate": "2026-12-09", "janela": 30, "semente": 20261209 },

  "diagnostico": {
    "TikTok|Todos": [
      {
        "titulo": "Volume barato, retorno abaixo de 1,0.",
        "fato": "O TikTok tem o CPI mais baixo dos três canais (R$ 7,18, contra R$ 8,86 do Google e R$ 11,22 da Meta), mas só 24,9% das instalações viram conta (42,9% no Google e 39,4% na Meta). Com 20,2% da verba, trouxe 17,0% das contas, e o pLTV/CAC fecha em 0,90: 0,10 abaixo do limite de 1,0 que separa Otimizar de Pausar e 0,35 abaixo do piso de 1,25 da meta.",
        "acao": "Concentrar a verba do canal em App · Conta aberta Android, a única campanha do TikTok acima de 1,0 (1,01), e tirar das três que a regra marca como Pausar. Ressalva: o MMP dá a conta ao último clique, e o TikTok é canal de descoberta; quem viu o vídeo e depois buscou o Ipê no Google aparece como conta do Search. Antes de cortar mais de 30% da verba do canal, medir com um teste de holdout geográfico (desligar o TikTok em algumas praças e comparar o total de contas)."
      },
      {
        "titulo": "Meta de contas batida, valor por conta baixo.",
        "fato": "O canal fechou 7.072 contas, 11,6% acima da meta de 6,3 mil, e o custo por 1º depósito de R$ 70,94 está 2,1% abaixo da referência de R$ 72,50. Os dois parecem bons porque as referências do TikTok já embutem o CAC mais alto dos três canais (R$ 29). O que pesa é o valor: o pLTV médio por conta é R$ 25,90, contra R$ 32,76 no Google e R$ 36,32 na Meta, e 40,7% das contas fazem o 1º depósito, contra 54,6% no Google.",
        "acao": "Cobrar o TikTok pelo pLTV/CAC, não pelo volume de contas. Na próxima revisão de metas, trocar a meta de contas do canal por um pLTV/CAC mínimo de 1,0."
      },
      {
        "titulo": "CAC subindo, puxado por um criativo cansado.",
        "fato": "O CAC do canal foi a R$ 28,84, 5,3% acima dos 30 dias anteriores. O \"Cartão sem anuidade (UGC)\" levou R$ 55,1 mil, 27,0% da verba do TikTok, e está cansado pela regra fixa: frequência de 4,3 e CTR de 0,80% contra 1,45% de 4 semanas antes. No período, ele tem CAC de R$ 32,41 e pLTV/CAC de 0,79.",
        "acao": "Tirar verba do \"Cartão sem anuidade (UGC)\" e passar para os criativos de criador, os que se pagam no canal: \"Reagindo ao meu extrato\" (pLTV/CAC de 1,09), \"3 apps que uso pra organizar grana\" (1,04) e \"Conta digital x banco tradicional\" (1,02). Detalhes na aba Assets."
      },
      {
        "titulo": "Piora gradual, não um mês ruim.",
        "fato": "O pLTV/CAC do canal caiu 6,0% contra os 30 dias anteriores. No filtro de 90 dias ele fica em 0,95, 9,1% abaixo dos 90 dias anteriores. Mesmo assim, o TikTok segue com 20,2% da verba, acima dos 20% do plano.",
        "acao": "Não aumentar a verba do TikTok até a App · Conta aberta Android ficar acima de 1,0 por duas semanas seguidas. Se ela cair abaixo de 1,0, reduzir a verba do canal e levar a diferença para o Google App Android, onde as duas campanhas têm selo Escalar."
      }
    ],
    "TikTok|iOS": [
      {
        "titulo": "Cliente mais valioso, mas caro demais.",
        "fato": "No iOS, cada conta do TikTok vale R$ 41,14 de pLTV, 79,7% mais que no Android (R$ 22,90), mas custa R$ 55,79, 2,4 vezes o CAC do Android (R$ 23,53). O pLTV/CAC fica em 0,74, e as duas campanhas estão em Pausar pela regra (0,70 em Instalação e 0,77 em Conta aberta).",
        "acao": "Pausar as duas campanhas de iOS do TikTok, como manda o selo. Isso libera R$ 65,0 mil a cada 30 dias (31,9% da verba do canal), que podem ir para as campanhas de iOS do Google (pLTV/CAC de 1,30 em Instalação e 1,29 em Conta aberta)."
      },
      {
        "titulo": "Não é efeito do SKAN.",
        "fato": "Os 3 últimos dias do iOS chegam incompletos ao MMP e puxam o pLTV/CAC para baixo, mas o resultado se repete fora deles: no filtro de 90 dias, as duas campanhas ficam em 0,76 e 0,83, também abaixo de 1,0. O CPI de R$ 14,25 está 1,8% acima do teto de R$ 14 da faixa e subiu 11,1% contra os 30 dias anteriores.",
        "acao": "Decidir agora, sem esperar os dias do SKAN completarem: mesmo com os dados completos, as campanhas de iOS do TikTok não chegam a 1,0."
      }
    ],
    "TikTok|Android": [
      {
        "titulo": "Mesmo CAC, retorno diferente.",
        "fato": "As duas campanhas de Android têm CAC quase igual (R$ 23,44 em Instalação e R$ 23,61 em Conta aberta), mas o pLTV/CAC é 0,93 contra 1,01. A diferença está em quem chega: na Conta aberta, 26,3% das instalações viram conta (23,4% na Instalação) e o pLTV por conta é R$ 23,89 (R$ 21,90 na Instalação). Otimizar pela conta aberta faz o TikTok buscar quem termina o cadastro, não quem só instala.",
        "acao": "Passar a verba da App · Instalação Android (R$ 68,9 mil em 30 dias) para a App · Conta aberta Android, em etapas."
      },
      {
        "titulo": "A Conta aberta já sente a verba a mais.",
        "fato": "O CAC da App · Conta aberta Android subiu 8,7% contra os 30 dias anteriores (de R$ 21,73 para R$ 23,61), e o pLTV/CAC está em 1,01, a 0,01 do limite de Pausar. É o padrão de saturação: mais verba, contas mais caras.",
        "acao": "Fazer a transferência em degraus de 20% por semana e parar se o pLTV/CAC da Conta aberta cair abaixo de 1,0. O que não couber vai para o Google App Android, que tem selo Escalar."
      }
    ]
  },

  "explicar": {
    "c12": {
      "7": "Pausar porque o pLTV/CAC está em 0,97, abaixo do limite de 1,0 da regra. A semana foi melhor que a média (CAC de R$ 22,55, 4,4% abaixo da referência de R$ 23,60), mas cada conta devolve R$ 21,97 de pLTV, menos do que custa.",
      "30": "Pausar porque o pLTV/CAC está em 0,93, abaixo do limite de 1,0 da regra: cada conta custa R$ 23,44 e devolve R$ 21,90 de pLTV. O custo não é o problema (o CAC está 0,7% abaixo da referência de R$ 23,60); o problema é o valor de quem chega, já que a campanha otimiza para instalação e só 23,4% das instalações viram conta.",
      "90": "Pausar porque o pLTV/CAC em 90 dias é 0,97, abaixo do limite de 1,0 da regra. Com CAC de R$ 22,66 (4,0% abaixo da referência de R$ 23,60) e pLTV de R$ 22,01 por conta, o resultado não é de um mês ruim: é o padrão do trimestre."
    },
    "c13": {
      "7": "Pausar porque o pLTV/CAC está em 0,56, bem abaixo do limite de 1,0 da regra. Parte disso é o SKAN: 3 dos 7 dias do filtro ainda estão incompletos, o que infla o CAC (R$ 70,42, 24,4% acima da referência de R$ 56,60). Com os dados completos a campanha continua abaixo de 1,0, como mostram os filtros de 30 e 90 dias (0,70 e 0,76).",
      "30": "Pausar porque o pLTV/CAC está em 0,70, abaixo do limite de 1,0 da regra. O CAC de R$ 56,65 está praticamente na referência de R$ 56,60 (0,1% acima), e cada conta vale R$ 39,74 de pLTV: o cliente de iOS vale mais, mas não o bastante para pagar um CAC 2,4 vezes o da Instalação Android (R$ 23,44).",
      "90": "Pausar porque o pLTV/CAC em 90 dias é 0,76, abaixo do limite de 1,0 da regra. Nesse filtro o atraso do SKAN pesa pouco e o CAC fica 7,2% abaixo da referência (R$ 52,50 contra R$ 56,60), mas cada conta devolve só R$ 40,02 de pLTV."
    },
    "c14": {
      "7": "Otimizar porque o pLTV/CAC está em 1,02, dentro da faixa de 1,0 a 1,5 da regra, mas perto do limite de Pausar. O CAC da semana (R$ 23,89) está 1,2% acima da referência de R$ 23,60, e cada conta vale R$ 24,37 de pLTV: a campanha se paga, com pouca folga.",
      "30": "Otimizar porque o pLTV/CAC está em 1,01: dentro da faixa de 1,0 a 1,5 da regra, a apenas 0,01 do limite de Pausar. Cada conta custa R$ 23,61, na referência de R$ 23,60 do TikTok Android (0,1% acima), e vale R$ 23,89 de pLTV: o custo está no lugar, falta valor por conta. Mesmo no limite, é a única campanha do TikTok acima de 1,0.",
      "90": "Otimizar porque o pLTV/CAC em 90 dias é 1,08, dentro da faixa de 1,0 a 1,5 da regra. No trimestre, o CAC ficou 5,7% abaixo da referência (R$ 22,25 contra R$ 23,60) e cada conta valeu R$ 23,94 de pLTV; nos últimos 30 dias o CAC subiu e a folga diminuiu (1,01)."
    },
    "c15": {
      "7": "Pausar porque o pLTV/CAC está em 0,62, abaixo do limite de 1,0 da regra. Os 3 dias incompletos do SKAN pesam muito em 7 dias e inflam o CAC (R$ 70,13, 23,9% acima da referência de R$ 56,60), mas com os dados completos a campanha continua abaixo de 1,0 (0,77 em 30 dias e 0,83 em 90).",
      "30": "Pausar porque o pLTV/CAC está em 0,77, abaixo do limite de 1,0 da regra. O CAC de R$ 55,03 está 2,8% abaixo da referência de R$ 56,60, e o cliente de iOS vale mais (R$ 42,39 de pLTV por conta, o maior do TikTok), mas ainda assim cada conta devolve só 77% do que custa.",
      "90": "Pausar porque o pLTV/CAC em 90 dias é 0,83, abaixo do limite de 1,0 da regra. Com o atraso do SKAN diluído, o CAC fica 9,8% abaixo da referência (R$ 51,03 contra R$ 56,60), e o pLTV de R$ 42,15 por conta não cobre o custo."
    }
  },

  "recomendacoesAssets": {}
};
