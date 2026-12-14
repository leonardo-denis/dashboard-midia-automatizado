// Textos da IA (etapa 7): Diagnóstico e Explicar (aba Canais) e Recomendações (aba Assets).
// Escritos pelo Claude na montagem, a partir de data/dados.js, e salvos aqui: a página não chama nenhuma IA.
// Todo número citado é conferido por scripts/conferir_textos_ia.py (rodar depois de regerar os dados).
// Formato: JSON dentro de window.IPE_TEXTOS (o script de conferência lê este arquivo como JSON).
// Diagnóstico: chave "canal|sistema", janela fixa de 30 dias. Explicar: por campanha e por período (7, 30, 90).
// Recomendações: por canal, janela fixa de 30 dias, com prioridade (1 = primeiro).
// Pergunte ao analista: perguntas de diretor com resposta (até 3 frases), lista opcional, "teste" (hipótese a testar,
// só quando a resposta depende de algo que os dados não provam) e "ver" (aba e filtros que mostram os números).
// Regra de escrita: "fato" com até 2 frases (~45 palavras), "ação" com 1 a 2 frases, sem repetir números que a tabela já mostra.
window.IPE_TEXTOS = {
  "base": { "ate": "2026-12-09", "janela": 30, "semente": 20261209 },

  "diagnostico": {
    "Todos|Todos": [
      {
        "titulo": "Retorno dentro da faixa, mas caindo.",
        "fato": "A conta fecha com pLTV/CAC de 1,34, dentro da faixa de 1,25 a 1,5, e CAC 2,9% abaixo da meta de R$ 25. Contra os 30 dias anteriores, o investimento cresceu 7,9%, o CAC subiu 3,6% e o pLTV/CAC caiu 4,1%.",
        "acao": "Tratar o próximo mês como de eficiência, não de volume: realocar dentro da verba atual antes de aumentá-la."
      },
      {
        "titulo": "Google sustenta, TikTok pesa.",
        "fato": "O Google fecha com pLTV/CAC de 1,59 usando 46,3% da verba; o TikTok, com 0,90 usando 20,2%. Todas as campanhas com selo Pausar são do TikTok, e as duas com selo Escalar são do Google.",
        "acao": "Tirar verba das campanhas em Pausar do TikTok e levar para o Google App Android, respeitando a ressalva do último clique descrita na visão do TikTok."
      },
      {
        "titulo": "Verba fora da divisão do plano.",
        "fato": "O Google gastou 3,7% acima da meta do canal, a Meta 3,6% abaixo e o TikTok 2,0% acima. Só o desvio do Google vem acompanhado de retorno acima de 1,5.",
        "acao": "Manter o desvio a favor do Google enquanto ele ficar acima de 1,5 e corrigir o do TikTok já neste mês."
      }
    ],
    "Todos|iOS": [
      {
        "titulo": "Um quarto da verba, um sétimo das contas.",
        "fato": "O iOS ficou com 25,9% da verba e 14,2% das contas. Cada conta vale R$ 48,01 de pLTV, contra R$ 27,38 no Android, mas isso não compensa o custo: o pLTV/CAC do iOS é 1,08, contra 1,50 do Android.",
        "acao": "Cortar primeiro o iOS do TikTok, com as duas campanhas em Pausar, e manter o iOS de Google e Meta em Otimizar."
      },
      {
        "titulo": "CAC em alta, em parte pelo SKAN.",
        "fato": "O CAC do iOS subiu 8,7% contra os 30 dias anteriores, a maior alta entre os sistemas. Parte é atraso: os 3 últimos dias chegam incompletos ao MMP.",
        "acao": "Ler o iOS pelos filtros de 30 ou 90 dias, nunca pelo de 7, e confirmar a tendência quando o SKAN completar."
      }
    ],
    "Todos|Android": [
      {
        "titulo": "O motor da conta.",
        "fato": "O Android leva 53,9% da verba e traz 71,6% das contas, com pLTV/CAC de 1,50. Dentro dele, o Google fecha em 1,85 e o TikTok em 0,97.",
        "acao": "Usar o Android como destino das verbas realocadas, começando pelo Google App Android."
      },
      {
        "titulo": "Retorno que depende de custo baixo.",
        "fato": "O cliente de Android vale R$ 27,38 de pLTV, o menor valor entre os sistemas. O retorno se sustenta porque o CAC é baixo, de R$ 18,25.",
        "acao": "Acompanhar o CAC do Android semana a semana: com valor por conta baixo, uma alta pequena de custo já tira campanhas da faixa."
      }
    ],
    "Todos|Web": [
      {
        "titulo": "Web no plano, retorno no piso.",
        "fato": "A web ficou com 20,2% da verba, em linha com os 20% do plano, e fecha com pLTV/CAC de 1,26, perto do piso de 1,25. O Search e o PMax ficam bem acima do site da Meta, que está perto do limite de Pausar.",
        "acao": "Dentro da web, passar verba do site da Meta para o Search, começando pelas palavras que perdem impressões por orçamento."
      },
      {
        "titulo": "Cliente valioso, custo alto.",
        "fato": "Cada conta da web vale R$ 43,61 de pLTV, bem acima do Android (R$ 27,38), e 52,1% delas fazem o 1º depósito. O que limita o retorno é o custo, de R$ 34,68 por conta.",
        "acao": "Atacar o custo na passagem do site para o app, onde a web perde mais gente (ver Meta › Web)."
      }
    ],

    "Google|Todos": [
      {
        "titulo": "O canal que sustenta o retorno.",
        "fato": "Com 46,3% da verba, o Google trouxe 54,4% das contas e fecha com pLTV/CAC de 1,59, o único canal acima de 1,5. As duas campanhas com selo Escalar da conta estão aqui, ambas no Android.",
        "acao": "Usar o Google App Android como destino das verbas que saírem do TikTok, em degraus, acompanhando o CAC contra a referência de R$ 15,70."
      },
      {
        "titulo": "CAC acima da referência por causa do iOS e da web.",
        "fato": "O CAC do canal está 8,7% acima da referência de R$ 19. O Android fica abaixo da referência do sistema; a média sobe com o iOS, cujo CAC subiu 10,7% em 30 dias, e com a web, que tem referência própria mais alta.",
        "acao": "Avaliar o Google por sistema, não pela média: escalar o Android e otimizar iOS e web (ver as visões por sistema)."
      },
      {
        "titulo": "Verba acima do plano, com retorno.",
        "fato": "O canal gastou 3,7% acima da meta de R$ 450 mil e fechou 3,9% acima da meta de contas. Contra os 30 dias anteriores, o investimento cresceu 9,1% e o CAC 3,0%: a saturação existe, mas é leve.",
        "acao": "Manter o Google acima dos 45% do plano enquanto o pLTV/CAC do canal ficar acima de 1,5."
      }
    ],
    "Google|Android": [
      {
        "titulo": "Conta aberta entrega mais valor.",
        "fato": "As duas campanhas estão em Escalar, mas a de Conta aberta traz clientes de mais valor com custo parecido: cada conta vale R$ 28,12 de pLTV, contra R$ 25,92 na Instalação.",
        "acao": "Quando escalar, dar prioridade à App · Conta aberta Android."
      },
      {
        "titulo": "Espaço para crescer, com custo subindo.",
        "fato": "Em 30 dias, o investimento do Google Android subiu 8,6% e o CAC só 1,8%. No filtro de 90 dias, porém, o CAC das duas campanhas subiu 10,0% e 13,5% contra o trimestre anterior: cada degrau de verba custa mais.",
        "acao": "Aumentar a verba em degraus de 15% a 20% por semana e parar quando o pLTV/CAC de 30 dias de qualquer das duas se aproximar de 1,5."
      }
    ],
    "Google|iOS": [
      {
        "titulo": "CAC do iOS em alta.",
        "fato": "O CAC do Google iOS subiu 10,7% contra os 30 dias anteriores, a maior alta entre os sistemas do canal, e o pLTV/CAC caiu 9,8%. Parte vem dos 3 dias incompletos do SKAN.",
        "acao": "Segurar a verba do iOS no nível atual até o SKAN completar os dias pendentes e o CAC de 30 dias se estabilizar."
      },
      {
        "titulo": "O Google Ads conta mais do que o MMP.",
        "fato": "Na App · Conta aberta iOS, o Google Ads registra 31,4% mais contas do que o MMP, mesmo sem os dias do SKAN. Se o lance usa as conversões do Google, a campanha paga por contas que o MMP não confirma.",
        "acao": "Ajustar a meta de CPA da campanha ao número do MMP (dividir por 1,31) ou otimizar por um evento que o SKAN confirme."
      }
    ],
    "Google|Web": [
      {
        "titulo": "No Search, o retorno está nas palavras-chave.",
        "fato": "Search e PMax empatam em Otimizar. No Search, uma palavra sem nenhuma conta em 14 dias e outra com CAC 43,4% acima da referência puxam a média para baixo.",
        "acao": "Negativar \"cartão para negativado\", baixar o lance de \"cartão de crédito fácil\" e passar a verba para \"abrir conta pelo celular\", que perde 25,2% das impressões por orçamento (detalhes na aba Assets)."
      },
      {
        "titulo": "PMax com anúncio incompleto.",
        "fato": "O grupo \"Cartão sem anuidade\" do PMax tem força do anúncio Fraca: 3 títulos e nenhum vídeo próprio. Sem vídeo, o Google monta um automaticamente, em geral pior.",
        "acao": "Subir pelo menos 2 títulos e 1 vídeo próprio no grupo antes de qualquer aumento de verba no PMax."
      }
    ],

    "Meta|Todos": [
      {
        "titulo": "Retorno dentro da faixa, com folga pequena.",
        "fato": "A Meta fecha com pLTV/CAC de 1,28, dentro da faixa de 1,25 a 1,5, e as cinco campanhas estão em Otimizar. O valor por conta é o maior dos três canais (R$ 36,32), mas o CAC subiu 4,1% contra os 30 dias anteriores.",
        "acao": "Antes de buscar volume, trabalhar os criativos: há um teste perdendo e dois criativos fracos com verba (aba Assets)."
      },
      {
        "titulo": "Abaixo do plano de verba e de contas.",
        "fato": "O canal gastou 3,6% abaixo da meta de R$ 350 mil e fechou 0,5% abaixo da meta de contas. A campanha mais perto de Escalar é a App · Conta aberta Android, a 0,01 do limite.",
        "acao": "Se ela passar de 1,5 nos próximos 30 dias, usar nela a folga de verba do plano."
      },
      {
        "titulo": "iOS e site seguram o canal.",
        "fato": "O Android da Meta fecha em 1,45, mas iOS e site ficam perto do limite de Pausar e somam 48,4% da verba do canal.",
        "acao": "Ver as visões iOS e Web: são elas que decidem se o canal sobe ou desce de faixa."
      }
    ],
    "Meta|Android": [
      {
        "titulo": "Conta aberta a um passo de Escalar.",
        "fato": "A App · Conta aberta Android fica a 0,01 do limite de Escalar em 30 dias e já passa de 1,5 no filtro de 7 dias. Cada conta vale R$ 31,93 de pLTV, contra R$ 30,16 na Instalação.",
        "acao": "Aumentar a verba dela em 10% a 15% por semana e só tratá-la como Escalar quando os 30 dias passarem de 1,5."
      },
      {
        "titulo": "Instalação com custo subindo mais.",
        "fato": "O CAC da Advantage+ App · Instalação Android subiu bem mais que o da Conta aberta nos últimos 30 dias, e menos instalações viram conta.",
        "acao": "Mover verba da Instalação para a Conta aberta aos poucos, acompanhando o CAC da Conta aberta."
      }
    ],
    "Meta|iOS": [
      {
        "titulo": "Cliente mais valioso da conta, retorno no limite.",
        "fato": "No iOS, cada conta da Meta vale R$ 53,87 de pLTV, o maior valor entre canais e sistemas, mas o pLTV/CAC fica em 1,10. As duas campanhas estão em Otimizar, a 0,09 e 0,10 do limite de Pausar.",
        "acao": "Concentrar a verba de iOS na App · Conta aberta, que tem o público semelhante a depositantes, e não aumentar o sistema até o pLTV/CAC passar de 1,2."
      },
      {
        "titulo": "Semana fraca pelo SKAN.",
        "fato": "No filtro de 7 dias, a Advantage+ App · Instalação iOS cai para Pausar porque 3 dos 7 dias ainda estão incompletos. Nos filtros de 30 e 90 dias ela fica em Otimizar.",
        "acao": "Não pausar pela semana: esperar o SKAN completar e decidir pelo selo de 30 dias."
      }
    ],
    "Meta|Web": [
      {
        "titulo": "Site perto do limite, com a menor ativação da web.",
        "fato": "O Site · Web-to-app está a 0,07 do limite de Pausar e tem a menor ativação entre as campanhas de web. O cliente vale R$ 40,91 de pLTV, mais que no Android da Meta (R$ 31,12), mas custa 78,7% a mais.",
        "acao": "Revisar a passagem do site para o app (link direto para a loja e cadastro logo na primeira tela) antes de mexer em público ou verba."
      },
      {
        "titulo": "Prazo para reagir.",
        "fato": "O site leva 20,1% da verba da Meta com o pior retorno do canal.",
        "acao": "Se o ajuste no fluxo não levar o site acima de 1,1 em 30 dias, passar parte da verba para a App · Conta aberta Android."
      }
    ],

    "TikTok|Todos": [
      {
        "titulo": "Volume barato, retorno abaixo de 1,0.",
        "fato": "O TikTok tem o CPI mais baixo dos três canais (R$ 7,18), mas só 24,9% das instalações viram conta, contra 42,9% no Google. Com 20,2% da verba, trouxe 17,0% das contas, e o pLTV/CAC fecha em 0,90.",
        "acao": "Concentrar a verba em App · Conta aberta Android, a única campanha do canal acima de 1,0, e tirar das três em Pausar. Como o último clique subvaloriza canais de descoberta, cortes acima de 30% da verba pedem antes um teste de holdout geográfico (desligar o TikTok em algumas praças e comparar o total de contas)."
      },
      {
        "titulo": "Meta de contas batida, valor por conta baixo.",
        "fato": "O canal fechou 11,6% acima da meta de contas, que usa o CAC de referência mais alto (R$ 29). Mas cada conta vale R$ 25,90 de pLTV, o menor valor entre os canais (R$ 32,76 no Google e R$ 36,32 na Meta).",
        "acao": "Cobrar o TikTok por um piso de pLTV/CAC de 1,0, e não pelo volume de contas. O piso fica abaixo do 1,25 da empresa porque, no último clique, um canal de descoberta ajuda os outros canais a converter e recebe menos crédito do que gera; esse piso precisa ser confirmado pelo teste de holdout."
      },
      {
        "titulo": "CAC subindo, puxado por um criativo cansado.",
        "fato": "O CAC do canal subiu 5,3% contra os 30 dias anteriores. O \"Cartão sem anuidade (UGC)\" ficou com 27,0% da verba do TikTok, está cansado pela regra fixa (frequência de 4,3 e CTR 44,6% menor que 4 semanas antes) e tem pLTV/CAC de 0,79.",
        "acao": "Passar a verba dele para os criativos de criador, os únicos do canal acima de 1,0: \"Reagindo ao meu extrato\", \"3 apps que uso pra organizar grana\" e \"Conta digital x banco tradicional\" (detalhes na aba Assets)."
      },
      {
        "titulo": "Piora gradual, não um mês ruim.",
        "fato": "O pLTV/CAC do canal caiu 6,0% contra os 30 dias anteriores e, no filtro de 90 dias, 9,1% contra o trimestre anterior. Ainda assim, o TikTok ficou com 20,2% da verba, acima dos 20% do plano.",
        "acao": "Não aumentar a verba do canal até a App · Conta aberta Android passar duas semanas seguidas acima de 1,0; se ela cair abaixo, levar a diferença para o Google App Android."
      }
    ],
    "TikTok|iOS": [
      {
        "titulo": "Cliente mais valioso, mas caro demais.",
        "fato": "No iOS, cada conta do TikTok vale R$ 41,14 de pLTV, 79,7% mais que no Android, mas o CAC é 2,4 vezes maior. O pLTV/CAC do sistema fica em 0,74, e as duas campanhas estão em Pausar.",
        "acao": "Pausar as duas, como manda o selo, e levar os R$ 65,0 mil de cada 30 dias (31,9% da verba do canal) para as campanhas de iOS do Google, ambas em Otimizar."
      },
      {
        "titulo": "Não é efeito do SKAN.",
        "fato": "Os 3 últimos dias do iOS chegam incompletos e puxam o resultado para baixo, mas no filtro de 90 dias, em que esse atraso pesa pouco, as duas campanhas também ficam abaixo de 1,0. O CPI está 1,8% acima do teto da faixa e subiu 11,1% em 30 dias.",
        "acao": "Decidir agora, sem esperar os dados do SKAN completarem."
      }
    ],
    "TikTok|Android": [
      {
        "titulo": "Mesmo CAC, retorno diferente.",
        "fato": "As duas campanhas de Android têm CAC quase igual, mas a de Conta aberta traz clientes de mais valor: cada conta vale R$ 23,89 de pLTV, contra R$ 21,90 na Instalação. Otimizar pela conta aberta faz o TikTok buscar quem termina o cadastro, não quem só instala.",
        "acao": "Passar a verba da App · Instalação Android para a App · Conta aberta Android, em etapas."
      },
      {
        "titulo": "A Conta aberta já sente a verba a mais.",
        "fato": "O CAC da Conta aberta subiu bem mais que o da Instalação nos últimos 30 dias, e o pLTV/CAC dela está a 0,01 do limite de Pausar. É o padrão de saturação: mais verba, contas mais caras.",
        "acao": "Fazer a transferência em degraus de 20% por semana e parar se o pLTV/CAC da Conta aberta cair abaixo de 1,0; o que não couber vai para o Google App Android."
      }
    ]
  },

  "explicar": {
    "c01": {
      "7": "Escalar porque o pLTV/CAC passa do limite de 1,5 da regra. Cada conta vale R$ 25,73 de pLTV e custa menos que a referência do Google Android: no Android, o retorno vem do custo baixo.",
      "30": "Escalar porque o pLTV/CAC passa do limite de 1,5 da regra. O valor por conta é modesto (R$ 25,92 de pLTV), mas o CAC abaixo da referência do Google Android deixa folga.",
      "90": "Escalar porque o pLTV/CAC passa de 1,5 também no trimestre, com cada conta valendo R$ 26,17 de pLTV. O resultado é estável: a campanha fica em Escalar nos três períodos."
    },
    "c02": {
      "7": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra. Na semana, o CAC encostou na referência do Google iOS, em parte pelos 3 dias incompletos do SKAN; cada conta vale R$ 45,12 de pLTV.",
      "30": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra. O cliente de iOS vale mais (R$ 45,48 de pLTV por conta), mas o CAC também é mais alto e subiu nos últimos 30 dias.",
      "90": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 no trimestre, mais perto do teto do que nos 30 dias. Cada conta vale R$ 45,13 de pLTV; o que mudou foi o custo, que subiu nas últimas semanas."
    },
    "c03": {
      "7": "Escalar porque o pLTV/CAC passa do limite de 1,5 da regra. Cada conta vale R$ 27,69 de pLTV, e o CAC da semana caiu contra a semana anterior.",
      "30": "Escalar porque o pLTV/CAC passa do limite de 1,5 da regra, o maior da conta. Otimizar pela conta aberta traz clientes de mais valor (R$ 28,12 de pLTV por conta) com custo abaixo da referência do Google Android.",
      "90": "Escalar porque o pLTV/CAC passa de 1,5 também no trimestre, com cada conta valendo R$ 28,15 de pLTV. Fica em Escalar nos três períodos, assim como a App · Instalação Android."
    },
    "c04": {
      "7": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra. Na semana, o CAC ficou acima da referência do Google iOS, em parte pelos 3 dias incompletos do SKAN; cada conta vale R$ 47,84 de pLTV.",
      "30": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra. Cada conta vale R$ 47,82 de pLTV, mas o Google Ads conta 31,4% mais contas do que o MMP nesta campanha, e lances guiados pela plataforma tendem a pagar caro.",
      "90": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 no trimestre, com cada conta valendo R$ 48,17 de pLTV. O retorno é melhor no trimestre do que nos 30 dias porque o CAC subiu nas últimas semanas."
    },
    "c05": {
      "7": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra. Na semana, o CAC ficou abaixo da referência do Search, e cada conta vale R$ 48,15 de pLTV.",
      "30": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra. Cada conta vale R$ 47,22 de pLTV, mas duas palavras-chave puxam a média: \"cartão para negativado\" quase não abre conta e \"cartão de crédito fácil\" tem CAC 43,4% acima da referência.",
      "90": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 também no trimestre, com cada conta valendo R$ 47,06 de pLTV. O resultado é estável; o ganho está em limpar as palavras-chave, não em mudar a verba."
    },
    "c06": {
      "7": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra, perto do teto na semana. Cada conta vale R$ 40,39 de pLTV, com CAC abaixo da referência do PMax.",
      "30": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra. Cada conta vale R$ 40,04 de pLTV, e o grupo \"Cartão sem anuidade\" roda com força do anúncio Fraca, o que limita os anúncios que o Google consegue montar.",
      "90": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 também no trimestre, com cada conta valendo R$ 40,23 de pLTV. O CAC fica abaixo da referência de R$ 30 nos três períodos."
    },
    "c07": {
      "7": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra. Cada conta vale R$ 29,80 de pLTV, e o CAC da semana ficou acima da referência da Meta Android.",
      "30": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra. Com custo na referência da Meta Android, o que separa a campanha de Escalar é o valor por conta: R$ 30,16 de pLTV, contra R$ 31,93 na Conta aberta.",
      "90": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 no trimestre, perto do teto. Cada conta vale R$ 30,17 de pLTV; nos últimos 30 dias o CAC subiu e o retorno caiu um pouco."
    },
    "c08": {
      "7": "Pausar porque o pLTV/CAC da semana ficou abaixo do limite de 1,0 da regra. O motivo principal é o SKAN: 3 dos 7 dias ainda estão incompletos e inflam o CAC; nos filtros de 30 e 90 dias a campanha fica em Otimizar.",
      "30": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra, mas a 0,09 do limite de Pausar. Cada conta vale R$ 51,99 de pLTV, o que só se paga porque o CAC ficou abaixo da referência da Meta iOS.",
      "90": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 no trimestre. Cada conta vale R$ 52,00 de pLTV, e o CAC abaixo da referência da Meta iOS mantém a campanha acima de 1,0."
    },
    "c09": {
      "7": "Escalar porque o pLTV/CAC da semana passou do limite de 1,5 da regra, com o CAC abaixo da referência da Meta Android. Nos filtros de 30 e 90 dias ela fica em Otimizar, no limite: vale confirmar antes de escalar.",
      "30": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra, a 0,01 do limite de Escalar. Cada conta vale R$ 31,93 de pLTV, o maior valor da Meta no Android.",
      "90": "Otimizar porque o pLTV/CAC fica em 1,50 no trimestre, no teto da faixa: para Escalar, a regra pede mais de 1,5. Cada conta vale R$ 31,97 de pLTV."
    },
    "c10": {
      "7": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra, perto do limite de Pausar. Na semana, os 3 dias incompletos do SKAN levaram o CAC para acima da referência da Meta iOS.",
      "30": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra, a 0,10 do limite de Pausar. Cada conta vale R$ 55,38 de pLTV, o maior valor por conta entre as campanhas, mas o CAC também é o mais alto fora do TikTok.",
      "90": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 no trimestre. Cada conta vale R$ 55,23 de pLTV, e o CAC abaixo da referência da Meta iOS mantém a campanha acima de 1,0."
    },
    "c11": {
      "7": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra, perto do limite de Pausar. Cada conta vale R$ 40,75 de pLTV, e a semana teve CAC abaixo da referência do site.",
      "30": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra, a 0,07 do limite de Pausar. Cada conta vale R$ 40,91 de pLTV, mas menos da metade das contas faz o 1º depósito, a menor ativação entre as campanhas de web.",
      "90": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 no trimestre, perto do limite de Pausar. Cada conta vale R$ 41,00 de pLTV, e o CAC abaixo da referência do site é o que segura o selo."
    },
    "c12": {
      "7": "Pausar porque o pLTV/CAC fica abaixo do limite de 1,0 da regra. Mesmo com CAC abaixo da referência na semana, cada conta devolve R$ 21,97 de pLTV, menos do que custa.",
      "30": "Pausar porque o pLTV/CAC fica abaixo do limite de 1,0 da regra. O custo está na referência; o problema é o valor de quem chega (R$ 21,90 de pLTV por conta), já que a campanha otimiza para instalação, não para conta aberta.",
      "90": "Pausar porque o pLTV/CAC fica abaixo de 1,0 também no trimestre, com R$ 22,01 de pLTV por conta. Não é um mês ruim: a campanha fica em Pausar nos três períodos."
    },
    "c13": {
      "7": "Pausar porque o pLTV/CAC fica bem abaixo do limite de 1,0 da regra. Parte é o SKAN (3 dos 7 dias incompletos inflam o CAC), mas nos filtros de 30 e 90 dias a campanha também fica abaixo de 1,0.",
      "30": "Pausar porque o pLTV/CAC fica abaixo do limite de 1,0 da regra. O cliente de iOS vale mais (R$ 39,74 de pLTV por conta), mas não o bastante para pagar um CAC 2,4 vezes o da Instalação Android.",
      "90": "Pausar porque o pLTV/CAC fica abaixo de 1,0 no trimestre, quando o atraso do SKAN pesa pouco. Mesmo com CAC abaixo da referência, cada conta devolve só R$ 40,02 de pLTV."
    },
    "c14": {
      "7": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra, mas perto do limite de Pausar. Cada conta vale R$ 24,37 de pLTV, pouco mais do que custa.",
      "30": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 da regra, a apenas 0,01 do limite de Pausar. O custo está na referência; falta valor por conta (R$ 23,89 de pLTV), e mesmo assim é a única campanha do TikTok acima de 1,0.",
      "90": "Otimizar porque o pLTV/CAC fica entre 1,0 e 1,5 no trimestre, com CAC abaixo da referência e R$ 23,94 de pLTV por conta. Nos últimos 30 dias o CAC subiu e a folga quase acabou."
    },
    "c15": {
      "7": "Pausar porque o pLTV/CAC fica abaixo do limite de 1,0 da regra. Os 3 dias incompletos do SKAN pesam muito em 7 dias, mas com os dados completos a campanha continua abaixo de 1,0 (filtros de 30 e 90 dias).",
      "30": "Pausar porque o pLTV/CAC fica abaixo do limite de 1,0 da regra. Cada conta vale R$ 42,39 de pLTV, o maior valor do TikTok, mas ainda assim devolve só 77% do que custa.",
      "90": "Pausar porque o pLTV/CAC fica abaixo de 1,0 no trimestre, quando o atraso do SKAN pesa pouco. O CAC fica abaixo da referência e cada conta vale R$ 42,15 de pLTV, mas não cobre o custo."
    }
  },

  "recomendacoesAssets": {
    "Todos": [
      {
        "prioridade": 1,
        "titulo": "Negativar \"cartão para negativado\".",
        "fato": "A palavra do Search custou R$ 1,6 mil nos últimos 14 dias sem abrir nenhuma conta.",
        "acao": "Negativar e levar a verba para \"abrir conta pelo celular\", que se paga e perde 25,2% das impressões por orçamento."
      },
      {
        "prioridade": 2,
        "titulo": "Tirar verba do criativo cansado do TikTok.",
        "fato": "O \"Cartão sem anuidade (UGC)\" é o criativo com mais verba da conta, está cansado pela regra fixa e tem pLTV/CAC de 0,79.",
        "acao": "Passar a verba para os criativos de criador do TikTok, os únicos do canal acima de 1,0."
      },
      {
        "prioridade": 3,
        "titulo": "Encerrar o teste \"Pix agendado, sem custo\".",
        "fato": "O teste da Meta está Perdendo, com CAC 32,5% acima da média do grupo, enquanto o \"Pix na hora, sem tarifa\" está Vencendo no TikTok.",
        "acao": "Pausar e levar para a Meta a promessa que está vencendo no TikTok."
      },
      {
        "prioridade": 4,
        "titulo": "Diversificar antes de o vencedor da Meta cansar.",
        "fato": "\"Abri minha conta no ônibus\" divide com o criativo cansado do TikTok o posto de maior verba da conta e é Vídeo UGC, o formato que cansa mais rápido (~40 dias).",
        "acao": "Colocar 2 ou 3 variações do depoimento em teste agora, antes que a frequência dele chegue a 3,5."
      },
      {
        "prioridade": 5,
        "titulo": "Pausar os criativos fracos.",
        "fato": "Três criativos estão fracos pela regra (dois na Meta e um no TikTok) e somam R$ 38,7 mil no período.",
        "acao": "Pausar os três e redistribuir a verba entre os criativos com pLTV/CAC acima de 1,25."
      }
    ],
    "Google": [
      {
        "prioridade": 1,
        "titulo": "Negativar \"cartão para negativado\".",
        "fato": "A palavra custou R$ 1,6 mil e teve 688 cliques nos últimos 14 dias sem abrir nenhuma conta. A busca atrai quem procura crédito com restrição, uma necessidade que a conta digital não atende.",
        "acao": "Incluir como palavra negativa no Search e levar a verba para \"abrir conta pelo celular\"."
      },
      {
        "prioridade": 2,
        "titulo": "Mais verba para \"abrir conta pelo celular\".",
        "fato": "A palavra tem pLTV/CAC de 1,50 e perde 25,2% das impressões possíveis por orçamento, a maior perda por orçamento entre as palavras do Search.",
        "acao": "Subir o orçamento do grupo \"Conta digital\" com a verba liberada pela negativação e acompanhar se o CAC segue abaixo da referência de R$ 35."
      },
      {
        "prioridade": 3,
        "titulo": "Rever \"cartão de crédito fácil\".",
        "fato": "A palavra tem o CPC mais alto do Search e pLTV/CAC abaixo de 1,0: o leilão ficou mais caro e ela deixou de se pagar.",
        "acao": "Baixar o lance em 20% e, se o pLTV/CAC não passar de 1,0 em 30 dias, pausar a palavra."
      },
      {
        "prioridade": 4,
        "titulo": "Trocar o título \"O banco que cabe no seu bolso\".",
        "fato": "O título está com rótulo Baixo há 22 dias na App · Instalação, com CTR abaixo dos principais recursos da campanha.",
        "acao": "Substituir por um benefício concreto, no estilo de \"Conta digital grátis\", que tem rótulo Melhor."
      },
      {
        "prioridade": 5,
        "titulo": "Completar o PMax \"Cartão sem anuidade\".",
        "fato": "O grupo tem força do anúncio Fraca: 3 títulos e nenhum vídeo próprio.",
        "acao": "Subir 2 títulos e 1 vídeo, começando pelo \"Abra sua conta em 5 minutos\", que tem rótulo Melhor no App. Na Meta o mesmo criativo está fraco, e não é contradição: a mensagem funciona com quem já busca conta (intenção, Google) e não com quem está no feed (descoberta, Meta e TikTok)."
      }
    ],
    "Meta": [
      {
        "prioridade": 1,
        "titulo": "Encerrar o teste \"Pix agendado, sem custo\".",
        "fato": "O criativo saiu do aprendizado e está Perdendo, com CAC 32,5% acima da média do grupo. O tema Pix funciona no TikTok, onde \"Pix na hora, sem tarifa\" está Vencendo.",
        "acao": "Pausar e testar na Meta a promessa do TikTok, mais simples de entender do que o agendamento."
      },
      {
        "prioridade": 2,
        "titulo": "Diversificar antes de o vencedor cansar.",
        "fato": "\"Abri minha conta no ônibus\" leva 16,3% da verba da Meta e ainda não cansou, mas a frequência dele subiu de 2,2 para 2,5 em 12 semanas. Vídeo UGC é o formato que cansa mais rápido na Meta (~41 dias).",
        "acao": "Produzir 2 ou 3 variações do depoimento, com outros clientes e outras situações do dia a dia, e colocá-las em teste enquanto o original ainda performa."
      },
      {
        "prioridade": 3,
        "titulo": "Reforçar \"Testei o cartão sem anuidade\".",
        "fato": "É o criativo da Meta com o maior pLTV/CAC (1,72) e o menor CAC, com frequência de só 1,8.",
        "acao": "Dar mais verba a ele nos grupos onde já roda e usar o formato (cliente testando o produto) como modelo para os próximos."
      },
      {
        "prioridade": 4,
        "titulo": "Pausar os dois criativos fracos.",
        "fato": "\"Seu banco cobra tarifa? O Ipê não\" tem hook 55,0% abaixo da média da Meta e \"Abra sua conta em 5 minutos\" tem CTR 60,6% abaixo; juntos, somam R$ 26,5 mil no período.",
        "acao": "Pausar os dois e redistribuir a verba entre os criativos com pLTV/CAC acima de 1,25. \"Abra sua conta em 5 minutos\" vai bem no Google porque fala com quem já busca conta (intenção); no feed, com quem não está procurando (descoberta), a mesma mensagem não prende."
      },
      {
        "prioridade": 5,
        "titulo": "Preparar substituto para \"Pix, cartão e rendimento num app só\".",
        "fato": "O estático tem frequência média de 3,7 no período, acima do limite de 3,5 da regra do cansado; o alerta ainda não disparou porque o CTR não caiu.",
        "acao": "Deixar uma nova versão pronta para entrar assim que o CTR começar a cair."
      }
    ],
    "TikTok": [
      {
        "prioridade": 1,
        "titulo": "Tirar verba do \"Cartão sem anuidade (UGC)\".",
        "fato": "O criativo está cansado (frequência de 4,3 e CTR 44,6% menor que 4 semanas antes) e ainda leva cerca de 45% da verba dos grupos \"Amplo 18 a 34 anos\".",
        "acao": "Limitar o criativo a 15% da verba dos grupos e passar o resto para os de criador."
      },
      {
        "prioridade": 2,
        "titulo": "Dar mais espaço aos criadores.",
        "fato": "Os três criativos de criador são os únicos do TikTok com pLTV/CAC acima de 1,0, e \"Reagindo ao meu extrato\" tem o maior hook do canal.",
        "acao": "Encomendar 2 novos vídeos de criador agora: \"Reagindo ao meu extrato\" está há 40 dias no ar, e no TikTok o formato cansa em ~48 dias."
      },
      {
        "prioridade": 3,
        "titulo": "Crescer \"Pix na hora, sem tarifa\" com cuidado.",
        "fato": "O teste está Vencendo, com CAC 20,0% abaixo da média do grupo, mas o pLTV/CAC ainda fica abaixo de 1,0.",
        "acao": "Aumentar a verba aos poucos e checar o pLTV/CAC em 2 semanas: CAC baixo com cliente de pouco valor não resolve o problema do canal."
      },
      {
        "prioridade": 4,
        "titulo": "Pausar \"Passo a passo para abrir a conta\".",
        "fato": "O vídeo está fraco (CTR 54,4% abaixo da média do TikTok) e tem o pior pLTV/CAC do canal.",
        "acao": "Pausar. Abrir conta rápido é uma mensagem para quem já busca conta (intenção, onde o \"Abra sua conta em 5 minutos\" do Google tem rótulo Melhor), não para quem rola o feed do TikTok sem estar procurando (descoberta)."
      }
    ]
  },

  "pergunte": {
    "temas": ["Verba e retorno", "Canais", "Confiança nos dados", "Criativos e tendência"],
    "itens": [
      {
        "id": "p01", "tema": "Verba e retorno",
        "pergunta": "Como está a conta, em resumo?",
        "resposta": "Dentro da faixa, mas piorando: o pLTV/CAC fecha em 1,34, entre 1,25 e 1,5, e o CAC está 2,9% abaixo da meta de R$ 25. Contra os 30 dias anteriores, porém, o CAC subiu 3,6% e o pLTV/CAC caiu 4,1%. O Google, com 1,59, sustenta a conta; o TikTok, com 0,90, puxa para baixo.",
        "ver": { "aba": "visao-geral" }
      },
      {
        "id": "p02", "tema": "Verba e retorno",
        "pergunta": "Onde eu colocaria R$ 100 mil a mais?",
        "resposta": "No Google App Android, onde estão as duas campanhas com selo Escalar da conta: pLTV/CAC de 1,85 com R$ 229,9 mil nos últimos 30 dias. Mas R$ 100 mil são 43,5% a mais sobre essa verba, e no trimestre o CAC das duas já subiu 10,0% e 13,5%: cada degrau deve sair mais caro. O que não couber iria para \"abrir conta pelo celular\" no Search, que perde 25,2% das impressões por orçamento.",
        "teste": "Que o Google Android aguenta a verba nova acima de 1,5. Entrar em degraus de 15% a 20% por semana e parar quando o pLTV/CAC de 30 dias de qualquer das duas se aproximar de 1,5.",
        "ver": { "aba": "canais", "canal": "Google", "sistema": "Android" }
      },
      {
        "id": "p03", "tema": "Verba e retorno",
        "pergunta": "Se eu tivesse que cortar R$ 100 mil, de onde tiraria?",
        "resposta": "Das três campanhas com selo Pausar, todas do TikTok, que somam R$ 133,9 mil em 30 dias. Primeiro as duas de iOS (R$ 65,0 mil), que ficam abaixo de 1,0 até no filtro de 90 dias; o restante sai da App · Instalação Android. A App · Conta aberta Android do TikTok, a única do canal acima de 1,0, fica.",
        "teste": "Que o corte não derruba contas de outros canais. R$ 100 mil são 49,0% da verba do TikTok, acima dos 30% a partir dos quais um corte pede antes um teste de holdout geográfico.",
        "ver": { "aba": "canais", "canal": "TikTok", "sistema": "Todos" }
      },
      {
        "id": "p04", "tema": "Verba e retorno",
        "pergunta": "Estamos dividindo bem a verba entre os canais?",
        "resposta": "No tamanho, sim: os três canais ficaram a menos de 4% da meta de verba. Na direção, nem todo desvio se paga: o Google gastou 3,7% acima, com pLTV/CAC de 1,59; o TikTok, 2,0% acima, com 0,90; e a Meta ficou 3,6% abaixo, com 1,28.",
        "ver": { "aba": "visao-geral" }
      },
      {
        "id": "p05", "tema": "Verba e retorno",
        "pergunta": "O que dá para ganhar sem gastar nada a mais?",
        "resposta": "Três ajustes que só mudam a verba de lugar. Negativar \"cartão para negativado\", que custou R$ 1,6 mil em 14 dias sem abrir nenhuma conta; pausar os três criativos fracos, que somam R$ 38,7 mil no período; e tirar verba do \"Cartão sem anuidade (UGC)\", cansado e com pLTV/CAC de 0,79, levando-a para os criativos de criador do TikTok.",
        "ver": { "aba": "assets", "canal": "Todos" }
      },
      {
        "id": "p15", "tema": "Verba e retorno",
        "pergunta": "Qual seria o próximo teste que eu faria?",
        "resposta": "Três, em ordem de verba em jogo.",
        "lista": [
          "Holdout geográfico do TikTok: desligar o canal em algumas praças e comparar o total de contas. É ele que decide o destino de 20,2% da verba, hoje com pLTV/CAC de 0,90 no último clique.",
          "Meta de CPA ajustada ao MMP na App · Conta aberta iOS do Google: dividir a meta por 1,31, porque o Google Ads conta 31,4% mais contas do que o MMP.",
          "Duas ou três variações de \"Abri minha conta no ônibus\", que leva 16,3% da verba da Meta e é Vídeo UGC, o formato que cansa mais rápido (~41 dias na Meta)."
        ],
        "teste": "Cada um testa uma hipótese: se o TikTok gera contas que o último clique não mostra; se o Google iOS rende mais pagando pelo número do MMP; e se o depoimento segura o resultado com outros rostos.",
        "ver": { "aba": "canais", "canal": "TikTok", "sistema": "Todos" }
      },

      {
        "id": "p06", "tema": "Canais",
        "pergunta": "O TikTok vale a pena?",
        "resposta": "No último clique, ainda não: o pLTV/CAC fecha em 0,90. O CPI é o mais baixo dos três canais (R$ 7,18), mas só 24,9% das instalações viram conta, contra 42,9% no Google, e cada conta vale R$ 25,90 de pLTV, o menor valor entre os canais. A App · Conta aberta Android é a única campanha do TikTok acima de 1,0; as outras três estão em Pausar.",
        "teste": "Que o TikTok, como canal de descoberta, ajuda os outros a converter e por isso merece um piso de 1,0 em vez de 1,25. Só um holdout geográfico confirma esse piso.",
        "ver": { "aba": "canais", "canal": "TikTok", "sistema": "Todos" }
      },
      {
        "id": "p07", "tema": "Canais",
        "pergunta": "Por que o Google está tão melhor que os outros?",
        "resposta": "Porque fala com quem já está procurando conta: 42,9% das instalações viram conta, contra 39,4% na Meta e 24,9% no TikTok. No Android, o CAC fica 6,8% abaixo da referência e o pLTV/CAC chega a 1,85, com as duas campanhas em Escalar. O cliente não é o mais valioso (R$ 32,76 de pLTV, contra R$ 36,32 na Meta): a vantagem está no custo.",
        "teste": "Que parte do mérito é do último clique: quem conheceu a Ipê no feed e depois buscou no Google conta como conta do Google. O holdout do TikTok também mede isso.",
        "ver": { "aba": "canais", "canal": "Google", "sistema": "Todos" }
      },
      {
        "id": "p08", "tema": "Canais",
        "pergunta": "A Meta está mais perto de crescer ou de cair?",
        "resposta": "Está no meio, com as duas portas abertas. A App · Conta aberta Android fica a 0,01 do limite de Escalar; já as duas de iOS e o site ficam a 0,09, 0,10 e 0,07 do limite de Pausar e somam 48,4% da verba do canal. O pLTV/CAC do canal, de 1,28, fica perto do piso da faixa, de 1,25.",
        "teste": "Que a Conta aberta Android aguenta mais verba: aumentar 10% a 15% por semana e só tratá-la como Escalar quando os 30 dias passarem de 1,5.",
        "ver": { "aba": "canais", "canal": "Meta", "sistema": "Todos" }
      },
      {
        "id": "p09", "tema": "Canais",
        "pergunta": "A web vale os 20% da verba?",
        "resposta": "Vale pelo cliente, não pelo custo. Cada conta da web vale R$ 43,61 de pLTV, contra R$ 27,38 no Android, mas custa R$ 34,68, e o pLTV/CAC fecha em 1,26, perto do piso de 1,25. Dentro dela, Search e PMax ficam bem acima do site da Meta, que está perto do limite de Pausar.",
        "teste": "Que o site da Meta melhora com uma passagem mais curta para o app (link direto para a loja e cadastro na primeira tela). Se ele não passar de 1,1 em 30 dias, a verba sai do site.",
        "ver": { "aba": "canais", "canal": "Todos", "sistema": "Web" }
      },

      {
        "id": "p10", "tema": "Confiança nos dados",
        "pergunta": "Quanto confiar nos números do iOS?",
        "resposta": "Para decidir, use os filtros de 30 e 90 dias, nunca o de 7. Os 3 últimos dias do iOS chegam incompletos ao MMP (SKAN): sem eles, o pLTV/CAC do iOS em 30 dias passa de 1,08 para 1,12, e em 7 dias a Advantage+ App · Instalação iOS da Meta chega a cair para Pausar. Quando o Google Ads mostra mais contas do que o MMP (31,4% a mais na App · Conta aberta iOS), vale o MMP.",
        "ver": { "aba": "canais", "canal": "Todos", "sistema": "iOS" }
      },
      {
        "id": "p11", "tema": "Confiança nos dados",
        "pergunta": "Por que o Google Ads mostra mais contas do que o dashboard?",
        "resposta": "Porque cada plataforma conta pelas próprias regras, e o dashboard usa só o MMP, a fonte única da verdade. A maior diferença está na App · Conta aberta iOS: o Google Ads registra 31,4% mais contas do que o MMP, mesmo sem os 3 dias do SKAN. Se o lance usa as conversões do Google, a campanha paga por contas que o MMP não confirma.",
        "teste": "Que ajustar a meta de CPA ao número do MMP (dividir por 1,31) mantém o volume com custo menor.",
        "ver": { "aba": "assets", "canal": "Google" }
      },
      {
        "id": "p12", "tema": "Confiança nos dados",
        "pergunta": "O que este dashboard não consegue me dizer?",
        "resposta": "Há três limites. O pLTV é previsto pelos 7 primeiros dias de cada cliente e só se confirma em 180 dias; a atribuição é de último clique, que dá menos crédito a canais de descoberta como TikTok e Meta; e o iOS chega com 3 dias de atraso. Além disso, os dados são fictícios: mostram o método, não servem para conclusões de mercado.",
        "ver": { "aba": "sobre" }
      },

      {
        "id": "p13", "tema": "Criativos e tendência",
        "pergunta": "Qual é o maior risco nos criativos hoje?",
        "resposta": "O \"Cartão sem anuidade (UGC)\", do TikTok: leva 27,0% da verba do canal, está cansado pela regra (frequência de 4,3 e CTR 44,6% menor que 4 semanas antes) e tem pLTV/CAC de 0,79. O próximo da fila é \"Abri minha conta no ônibus\", com 16,3% da verba da Meta: ainda não cansou, mas é Vídeo UGC, o formato que cansa mais rápido na Meta (~41 dias).",
        "teste": "Que duas ou três variações do depoimento seguram o resultado quando o original cansar. Colocá-las em teste agora, antes que a frequência dele chegue a 3,5.",
        "ver": { "aba": "assets", "canal": "Todos" }
      },
      {
        "id": "p14", "tema": "Criativos e tendência",
        "pergunta": "Por que o CAC subiu?",
        "resposta": "O CAC subiu 3,6% contra os 30 dias anteriores, e cerca de metade disso é Black Friday: nos 4 dias do evento (26 a 28/11 e a segunda, 30/11), o leilão ficou mais caro e o CAC foi 12,3% maior que no resto do período. Sem esses dias, a alta seria de 1,9%, e essa parte é saturação: fora da Black Friday, a verba por dia cresceu 6,3% e o custo por instalação subiu 3,6%.",
        "teste": "Que a alta de 1,9% é mesmo saturação. Se for, ela some quando a verba diária voltar ao nível dos 30 dias anteriores; se não sumir, a causa está em outro lugar, como o criativo cansado do TikTok.",
        "ver": { "aba": "canais", "canal": "Todos", "sistema": "Todos" }
      }
    ]
  }
};
