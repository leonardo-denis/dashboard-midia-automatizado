#!/usr/bin/env python3
"""Gerador dos dados fictícios do dashboard Ipê (MMP simulado). Etapa 4.

Como rodar (na pasta do projeto):  python3 scripts/gerar_dados.py
Grava data/dados.js. Só usa a biblioteca padrão do Python.

Princípio: existe UMA base, no nível mais baixo (anúncio, palavra-chave ou grupo
do Google App/PMax), com uma linha por dia. Grupo, campanha, canal e Visão geral
são sempre SOMAS dessa base. Dinheiro em centavos (inteiros), para as somas
baterem até o último centavo. Semente fixa: rodar de novo gera o mesmo arquivo.
"""
import datetime as dt
import json
import math
import os
import random

SEMENTE = 20261209
FIM = dt.date(2026, 12, 9)
N_DIAS = 180
INICIO = FIM - dt.timedelta(days=N_DIAS - 1)
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, "data", "dados.js")

rng = random.Random(SEMENTE)

# ---------------------------------------------------------------------------
# Premissas de negócio (valores de referência para um mês típico, últimos 30 dias)
# ---------------------------------------------------------------------------
# Campanhas: canal, nome, objetivo, sistema, verba 30 dias (R$),
#   CPM (R$), CTR, CPI (R$), inst→conta, conta→1º depósito,
#   receita 30d por depositante (R$), pLTV 180d por conta (R$), cliques→visitas (só web)
CAMPANHAS = [
    ("Google", "App · Instalação",            "Instalação",   "Android", 100000, 16, .018,  6.0, .415, .53, 19, 26, None),
    ("Google", "App · Instalação",            "Instalação",   "iOS",      42000, 30, .017, 14.0, .425, .56, 22, 45, None),
    ("Google", "App · Conta aberta",          "Conta aberta", "Android", 124000, 18, .017,  6.9, .470, .55, 19, 28, None),
    ("Google", "App · Conta aberta",          "Conta aberta", "iOS",      54000, 32, .016, 15.6, .460, .57, 22, 48, None),
    ("Google", "Search · Genérico",           "Web-to-app",   "Web",      90000, None, None, 14.5, .420, .56, 21, 47, .90),
    ("Google", "PMax · Conta digital",        "Web-to-app",   "Web",      40000, 22, .020, 10.5, .350, .50, 19, 40, .85),
    ("Meta",   "Advantage+ App · Instalação", "Instalação",   "Android",  82000, 20, None,  8.0, .370, .49, 18, 30, None),
    ("Meta",   "Advantage+ App · Instalação", "Instalação",   "iOS",      43000, 38, None, 18.0, .380, .52, 21, 52, None),
    ("Meta",   "App · Conta aberta",          "Conta aberta", "Android", 100000, 22, None,  8.9, .410, .51, 18, 32, None),
    ("Meta",   "App · Conta aberta",          "Conta aberta", "iOS",      55000, 40, None, 19.5, .410, .53, 21, 55, None),
    ("Meta",   "Site · Web-to-app",           "Web-to-app",   "Web",      70000, 24, None, 15.6, .410, .48, 18, 41, .80),
    ("TikTok", "App · Instalação",            "Instalação",   "Android",  66000,  8, None,  5.2, .230, .39, 15, 22, None),
    ("TikTok", "App · Instalação",            "Instalação",   "iOS",      30000, 14, None, 12.5, .240, .42, 17, 40, None),
    ("TikTok", "App · Conta aberta",          "Conta aberta", "Android",  70000,  9, None,  5.9, .265, .41, 15, 24, None),
    ("TikTok", "App · Conta aberta",          "Conta aberta", "iOS",      34000, 15, None, 13.8, .270, .43, 17, 42, None),
]

# Criativos (Meta e TikTok). m1–m5 e t1–t4 vêm do rascunho; os demais foram criados na etapa 4.
# id: canal, formato, nome, CTR, fator de custo (CPI), hook rate, retenção 25/50/75/100 (% das visualizações de 3s),
#     frequência inicial e final (sem a história de cansaço), dia de estreia (índice 0..179; 179 = 09/12), tema
CRIATIVOS = {
    "m1":  ("Meta", "Vídeo UGC", '"Abri minha conta no ônibus"',           .016, .90, .41, (58, 39, 26, 17), 1.8, 2.5, 0,   "Depoimento de cliente"),
    "m2":  ("Meta", "Carrossel", "4 motivos para trocar de banco",         .011, 1.08, None, None,             2.2, 3.1, 0,   "Comparação com banco tradicional"),
    "m3":  ("Meta", "Vídeo", "Cartão amarelo, anuidade zero",              .013, 1.12, .33, (52, 33, 21, 13), 2.4, 3.4, 0,   "Cartão sem anuidade"),
    "m4":  ("Meta", "Estático", "Pix, cartão e rendimento num app só",     .009, 1.20, None, None,             2.6, 3.8, 0,   "Pix"),
    "m5":  ("Meta", "Vídeo UGC", "Testei o cartão sem anuidade",           .018, .88, .44, (61, 42, 29, 19), 1.4, 1.9, 120, "Cartão sem anuidade"),
    "m6":  ("Meta", "Vídeo", "Cashback em toda compra no cartão",          .014, .95, .38, (54, 35, 22, 14), 1.9, 2.7, 0,   "Cashback"),
    "m7":  ("Meta", "Carrossel", "Quem trocou conta: 4 clientes contam",   .012, 1.00, None, None,             1.8, 2.6, 60,  "Depoimento de cliente"),
    "m8":  ("Meta", "Vídeo", "Seu banco cobra tarifa? O Ipê não",          .007, 1.30, .17, (40, 22, 12, 6),  2.0, 2.9, 0,   "Comparação com banco tradicional"),
    "m9":  ("Meta", "Estático", "Abra sua conta em 5 minutos",             .005, 1.38, None, None,             2.3, 3.2, 0,   "Abrir conta em minutos"),
    "m10": ("Meta", "Vídeo UGC", "Como organizo meu salário (criadora)",   .017, .92, .45, (60, 41, 28, 18), 1.5, 2.2, 90,  "Criador de finanças"),
    "m11": ("Meta", "Vídeo UGC", "Pix agendado, sem custo",                    .011, 1.32, .36, (52, 33, 21, 13), 1.0, 1.4, 160, "Pix"),   # (14/12) perde o teste
    "m12": ("Meta", "Estático", "Seu dinheiro rende 100% do CDI",          .010, 1.05, None, None,             2.0, 2.9, 0,   "Rendimento"),
    "t1":  ("TikTok", "Vídeo UGC", "Cartão sem anuidade (UGC)",            .015, .85, .40, (45, 27, 16, 9),  1.7, 2.6, 0,   "Cartão sem anuidade"),
    "t2":  ("TikTok", "Criador", "3 apps que uso pra organizar grana",    .015, .86, .47, (63, 44, 31, 21), 1.2, 1.6, 0,   "Criador de finanças"),
    "t3":  ("TikTok", "Vídeo", "Rendendo enquanto você dorme",            .012, .97, .38, (55, 36, 23, 15), 1.6, 2.2, 0,   "Rendimento"),
    "t4":  ("TikTok", "Criador", "Reagindo ao meu extrato",               .017, .84, .51, (66, 47, 33, 23), 1.0, 1.3, 140, "Criador de finanças"),
    "t5":  ("TikTok", "Criador", "Conta digital x banco tradicional",     .014, .90, .45, (60, 40, 27, 18), 1.3, 1.9, 0,   "Comparação com banco tradicional"),
    "t6":  ("TikTok", "Vídeo UGC", "Ganhei cashback no primeiro mês",     .013, .95, .41, (56, 36, 23, 15), 1.4, 2.0, 0,   "Cashback"),
    "t7":  ("TikTok", "Vídeo", "Passo a passo para abrir a conta",        .006, 1.40, .19, (42, 24, 13, 7),  1.5, 2.1, 0,   "Abrir conta em minutos"),
    "t8":  ("TikTok", "Vídeo UGC", "Pix na hora, sem tarifa",             .016, .88, .46, (60, 41, 28, 18), 1.0, 1.2, 165, "Pix"),
}
# (14/12, vida útil por formato) Criativos que estrearam dentro da base, cansaram e foram pausados antes de 29/10.
# Mesmo formato da tupla de CRIATIVOS. Em PAUSA: grupos onde rodaram (nome do grupo, por canal), parte no grupo,
# dias até o CTR começar a cair (queda de 50% em 14 dias, frequência subindo) e dias no ar até a pausa.
# Rodam com sorteio próprio (semente + 41) e dividem a verba do grupo com os irmãos: o total do grupo não muda e
# os últimos 30 dias ficam iguais.
CRIATIVOS.update({
    "p1":  ("Meta", "Vídeo UGC", "Abri a conta na fila do banco",        .017, .90, .43, (59, 40, 27, 18), 1.2, 4.3, 8,  "Depoimento de cliente"),
    "p2":  ("TikTok", "Vídeo UGC", "Meu primeiro Pix sem tarifa",        .016, .88, .44, (58, 38, 25, 16), 1.2, 4.4, 30, "Pix"),
    "p3":  ("Meta", "Vídeo", "Cartão que cabe no bolso",                 .013, 1.00, .35, (53, 34, 22, 14), 1.3, 4.2, 5,  "Cartão sem anuidade"),
    "p4":  ("TikTok", "Vídeo", "Conta aberta em 3 passos",               .012, .98, .37, (54, 35, 22, 14), 1.3, 4.2, 15, "Abrir conta em minutos"),
    "p5":  ("Meta", "Estático", "Anuidade zero. Pra sempre.",            .010, 1.05, None, None,             1.4, 4.1, 10, "Cartão sem anuidade"),
    "p6":  ("Meta", "Estático", "Rende mais que a poupança",             .010, 1.08, None, None,             1.4, 4.1, 40, "Rendimento"),
    "p7":  ("Meta", "Carrossel", "5 tarifas que você não paga",          .012, 1.02, None, None,             1.3, 4.0, 12, "Comparação com banco tradicional"),
    "p8":  ("Meta", "Carrossel", "Do Pix ao cartão em 1 app",            .011, 1.04, None, None,             1.3, 4.0, 35, "Pix"),
    "p9":  ("TikTok", "Criador", "Organizei o mês com o app",            .016, .86, .48, (62, 43, 30, 20), 1.1, 4.3, 20, "Criador de finanças"),
    "p10": ("TikTok", "Criador", "Testei 3 bancos digitais",             .015, .88, .46, (61, 42, 29, 19), 1.1, 4.3, 45, "Comparação com banco tradicional"),
})
PAUSA = {   # id: (grupos (canal, nome da campanha, nome do grupo), parte no grupo, dias até a queda, dias no ar)
    "p1": ([("Meta", "Advantage+ App · Instalação", "Advantage+ público")], .16, 29, 49),
    "p2": ([("TikTok", "App · Instalação", "Amplo 18 a 34 anos"), ("TikTok", "App · Conta aberta", "Amplo 18 a 34 anos")], .14, 27, 47),
    "p3": ([("Meta", "App · Conta aberta", "Semelhante 1% depositantes")], .15, 46, 66),
    "p4": ([("TikTok", "App · Instalação", "Interesse: finanças e investimentos"), ("TikTok", "App · Conta aberta", "Interesse: finanças e investimentos")], .14, 43, 63),
    "p5": ([("Meta", "App · Conta aberta", "Interesse: finanças pessoais")], .14, 53, 73),
    "p6": ([("Meta", "Site · Web-to-app", "Semelhante 1% depositantes")], .16, 49, 69),
    "p7": ([("Meta", "Site · Web-to-app", "Semelhante 1% depositantes")], .14, 63, 83),
    "p8": ([("Meta", "Site · Web-to-app", "Interesse: finanças pessoais")], .15, 59, 79),
    "p9": ([("TikTok", "App · Instalação", "Interesse: finanças e investimentos"), ("TikTok", "App · Conta aberta", "Interesse: finanças e investimentos")], .15, 37, 57),
    "p10": ([("TikTok", "App · Instalação", "Amplo 18 a 34 anos"), ("TikTok", "App · Conta aberta", "Amplo 18 a 34 anos")], .14, 35, 55),
}

# História: o criativo t1 cansa nos últimos 25 dias (frequência passa de 4, CTR cai).
CANSACO = {"criativo": "t1", "inicio": N_DIAS - 25, "ctr_final": .007, "hook_final": .29,
           "freq_final": 4.6, "custo_extra": .55}

# Grupos: (nome, participação na verba da campanha, fator de custo, filhos)
# (11/12, aba Assets) No TikTok "Amplo 18 a 34 anos", a plataforma concentra ~45% da verba no t1 (o vencedor
# antigo), que é o mesmo criativo que cansa: concentração e cansaço contam a mesma história.
# filhos = criativos (Meta/TikTok), palavras-chave (Search) ou nada (Google App/PMax: o MMP não abre o Google por recurso;
# os números por recurso vêm da plataforma, gerados mais abaixo)
GRUPOS = {
    ("Google", "App · Instalação"):   [("Público amplo", .55, 1.0, None), ("Sinais: finanças pessoais", .45, .92, None)],
    ("Google", "App · Conta aberta"): [("Público amplo", .55, 1.0, None), ("Sinais: finanças pessoais", .45, .92, None)],
    ("Google", "PMax · Conta digital"): [("Conta digital gratuita", .60, .97, None), ("Cartão sem anuidade", .40, 1.05, None)],
    ("Google", "Search · Genérico"): [
        ("Conta digital", .67, 1.0, "kw:conta digital|conta digital gratuita|abrir conta online|conta corrente gratuita|melhor conta digital|abrir conta pelo celular"),
        ("Cartão sem anuidade", .17, 1.0, "kw:cartão sem anuidade|cartão de crédito fácil"),
        ("Banco digital", .16, 1.0, "kw:banco digital|conta que rende"),
    ],
    ("Meta", "Advantage+ App · Instalação"): [("Advantage+ público", 1.0, 1.0,
                                               {"m1": .22, "m3": .18, "m4": .12, "m6": .18, "m10": .15, "m11": .15})],
    ("Meta", "App · Conta aberta"): [("Semelhante 1% depositantes", .60, .88,
                                      {"m2": .20, "m5": .22, "m3": .15, "m7": .18, "m12": .13, "m8": .12}),
                                     ("Interesse: finanças pessoais", .40, 1.15,
                                      {"m4": .22, "m1": .28, "m9": .15, "m6": .20, "m10": .15})],
    ("Meta", "Site · Web-to-app"): [("Semelhante 1% depositantes", .55, .92, {"m2": .35, "m4": .20, "m12": .25, "m7": .20}),
                                    ("Interesse: finanças pessoais", .45, 1.08, {"m1": .30, "m2": .25, "m8": .20, "m11": .25})],
    ("TikTok", "App · Instalação"):   [("Amplo 18 a 34 anos", .60, 1.04, {"t1": .42, "t3": .21, "t6": .18, "t7": .05, "t8": .14}),
                                       ("Interesse: finanças e investimentos", .40, .93, {"t2": .32, "t4": .25, "t5": .36, "t7": .07})],
    ("TikTok", "App · Conta aberta"): [("Amplo 18 a 34 anos", .60, 1.04, {"t1": .42, "t3": .21, "t6": .18, "t7": .05, "t8": .14}),
                                       ("Interesse: finanças e investimentos", .40, .93, {"t2": .32, "t4": .25, "t5": .36, "t7": .07})],
}

# Palavras-chave (Search): participação na verba, CPC (R$), CTR, fator de custo — do rascunho.
PALAVRAS = {
    "conta digital": (.20, 1.9, .061, .95), "conta digital gratuita": (.14, 1.7, .074, .86),
    "abrir conta online": (.12, 2.1, .052, .98), "cartão sem anuidade": (.12, 2.6, .048, 1.12),
    "banco digital": (.10, 2.3, .041, 1.05), "conta corrente gratuita": (.08, 1.8, .066, .90),
    "melhor conta digital": (.07, 2.4, .039, 1.18), "abrir conta pelo celular": (.06, 1.9, .058, .93),
    "cartão de crédito fácil": (.05, 3.1, .032, 1.40), "conta que rende": (.06, 2.2, .044, 1.02),
}

# (14/12, alertas do Google) Concorrência no leilão de "cartão de crédito fácil": o custo por instalação sobe até
# +30% ao longo das últimas 4 semanas (o CAC da palavra passa a ficar bem acima da referência do Search).
CPC_ALTA = {"palavra": "cartão de crédito fácil", "dias": 28, "alta": .30}
# (14/12) Palavra de cauda longa que entrou há ~60 dias pela correspondência ampla: gera cliques, quase não abre
# conta e, desde 20 dias antes do fim da base, nenhuma (quem busca crédito para negativado não passa na análise).
# Gerada depois do laço principal, com sorteio próprio, para não mudar nenhum outro número.
PALAVRA_NOVA = {"palavra": "cartão para negativado", "grupo": "Cartão sem anuidade", "estreia": N_DIAS - 60,
                "verba_dia": 105.0, "cpc": 2.3, "ctr": .055, "inst_por_clique": .035, "conta_por_inst": .30,
                "sem_conta_dias": 20}

# Recursos do Google (3º nível do Google App, PMax e Search): rótulo e participação nas impressões.
# (14/12) App e PMax ganham impressões, cliques, custo e conversões por dia (Google Ads), mais abaixo.
RECURSOS_GOOGLE = [
    ("App · Conta aberta", "Vídeo", "Abra sua conta em 5 minutos", "Melhor", .24),
    ("App · Conta aberta", "Vídeo", "Pix grátis e rendendo", "Bom", .18),
    ("App · Conta aberta", "Imagem", "Cartão sem anuidade, pra sempre", "Bom", .16),
    ("App · Conta aberta", "Título", "Conta digital grátis", "Melhor", .17),
    ("App · Conta aberta", "Título", "Seu dinheiro rende 100% do CDI", "Bom", .13),
    ("App · Conta aberta", "Descrição", "Abra em minutos, sem tarifa e com cartão sem anuidade", "Bom", .12),
    ("App · Instalação", "Vídeo", "Abra sua conta em 5 minutos", "Bom", .34),
    ("App · Instalação", "Imagem", "Seu dinheiro rende 100% do CDI", "Baixo", .18),
    ("App · Instalação", "Título", "O banco que cabe no seu bolso", "Baixo", .20),
    ("App · Instalação", "Título", "Pix, cartão e rendimento", "Bom", .28),
    ("PMax · Conta digital", "Imagem", "Cartão amarelo, anuidade zero", "Melhor", .45),
    ("PMax · Conta digital", "Título", "Conta digital Ipê", "Bom", .35),
    ("PMax · Conta digital", "Descrição", "Conta gratuita com cartão sem anuidade", "Aprendendo", .20),
    ("Search · Genérico", "Título", "Conta Digital Grátis | Ipê", "Melhor", .40),
    ("Search · Genérico", "Título", "Abra Sua Conta em 5 Minutos", "Bom", .33),
    ("Search · Genérico", "Descrição", "Sem tarifas, Pix grátis e cartão sem anuidade.", "Bom", .27),
]

# Histórias do calendário (etapa 4, refeitas em 11/12 para ficar mais realista)
# Perfil da semana (weekday(): 0 = segunda ... 6 = domingo). Verba oscila pouco; a conversão cai ao longo da semana
# e o fim de semana é o mais fraco (contas ~22% abaixo dos dias úteis).
PERFIL_VERBA = {0: 1.03, 1: 1.02, 2: 1.01, 3: 1.00, 4: .98, 5: .95, 6: .93}
PERFIL_CONV = {0: 1.10, 1: 1.05, 2: 1.01, 3: .97, 4: .92, 5: .86, 6: .83}
SALARIO = (5, 20)                  # dias de salário: mais gente abre conta e deposita
# Pico estreito (sino com desvio de 0,6 dia): o próprio dia 5 ou 20 fica ~15% acima do mesmo dia da semana
# nas semanas vizinhas; os dias ao lado sobem pouco, então o pico aparece no gráfico diário.
PICO_SALARIO = {"conv": .13, "ativ": .10, "largura": 0.6}
# Feriados: nível absoluto do dia (verba, conversão), na mesma escala do perfil da semana.
# Vale a MAIOR queda entre o feriado e o dia da semana (não se somam): feriado no domingo fica como o pior dos dois.
FERIADOS = {dt.date(2026, 9, 7): (.93, .80),     # Independência (segunda)
            dt.date(2026, 10, 12): (.94, .82),   # Nossa Senhora Aparecida (segunda)
            dt.date(2026, 11, 2): (.94, .84),    # Finados (segunda)
            dt.date(2026, 11, 15): (.90, .78),   # Proclamação da República (domingo)
            dt.date(2026, 11, 20): (.92, .80)}   # Consciência Negra (sexta)
BLACK_FRIDAY = dt.date(2026, 11, 27)
BF_PESO = {-1: .35, 0: 1.0, 1: .35, 3: .25}      # quinta, sexta, sábado e a segunda seguinte (Cyber Monday)
BF = {"verba": .25, "cpm": .45, "custo": .15, "conv": -.07, "ctr": -.06}   # efeito no dia cheio
RITMO_CANAL = {"Google": 1.025, "Meta": 0.97, "TikTok": 1.015}  # ritmo de gasto: nenhum canal crava a meta
AJUSTE_RECEITA = 1.03
ELASTICIDADE = 0.5                                # saturação: +10% de verba ≈ +5% no CPI
SKAN = [0.9, 0.7, 0.4]                            # iOS: completude dos 3 últimos dias (antepenúltimo → ontem)


def tendencia(t):
    """Verba cresce ao longo dos 180 dias (0,72 → 1,00)."""
    return 0.72 + 0.28 * t / (N_DIAS - 1)


TEND_REF = sum(tendencia(t) for t in range(N_DIAS - 30, N_DIAS)) / 30


def fatores_do_dia(data):
    """Multiplicadores do calendário para um dia (antes da calibração)."""
    d = data.day
    pico = max(math.exp(-((d - x) ** 2) / (2 * PICO_SALARIO["largura"] ** 2)) for x in SALARIO)
    verba, conv = PERFIL_VERBA[data.weekday()], PERFIL_CONV[data.weekday()]
    if data in FERIADOS:   # a maior das duas quedas, sem somar
        verba, conv = min(verba, FERIADOS[data][0]), min(conv, FERIADOS[data][1])
    f = {"verba": verba, "conv": conv * (1 + PICO_SALARIO["conv"] * pico),
         "ativ": 1 + PICO_SALARIO["ativ"] * pico, "cpm": 1.0, "custo": 1.0, "ctr": 1.0}
    peso = BF_PESO.get((data - BLACK_FRIDAY).days, 0)
    if peso:
        f["verba"] *= 1 + BF["verba"] * peso
        f["cpm"] *= 1 + BF["cpm"] * peso
        f["custo"] *= 1 + BF["custo"] * peso
        f["conv"] *= 1 + BF["conv"] * peso
        f["ctr"] *= 1 + BF["ctr"] * peso
    return f


# Calibração: nos últimos 30 dias a média de verba, conversão e ativação fica igual à do calendário antigo
# (semana simples, sem feriado), então os totais mensais e as metas continuam perto dos de antes.
_ANTIGO = {"verba": (5 * 1.029 + 2 * .926) / 7, "conv": (5 * 1.036 + 2 * .898) / 7, "ativ": 1.0}
_ULT = [INICIO + dt.timedelta(days=t) for t in range(N_DIAS - 30, N_DIAS)]
CALIBRA = {k: _ANTIGO[k] / (sum(fatores_do_dia(x)[k] for x in _ULT) / 30) for k in _ANTIGO}


def ruido(desvio):
    return max(0.6, min(1.4, rng.gauss(1.0, desvio)))


rng2 = random.Random(SEMENTE + 7)   # choques por campanha e dia (separado, para não mudar o resto do sorteio)
CHOQUES = {}


def choque(t, cid):
    """Dia bom ou ruim da campanha inteira (todos os anúncios juntos): dá mais variação diária."""
    if (t, cid) not in CHOQUES:
        CHOQUES[(t, cid)] = (max(.7, min(1.3, rng2.gauss(1, .08))), max(.7, min(1.3, rng2.gauss(1, .09))))
    return CHOQUES[(t, cid)]


def inteiro(x):
    """Arredondamento sorteado: mantém a média certa mesmo com números pequenos."""
    base = math.floor(x)
    return int(base + (1 if rng.random() < x - base else 0))


# ---------------------------------------------------------------------------
# Cadastro: canais, campanhas, grupos, criativos e unidades (a base)
# ---------------------------------------------------------------------------
campanhas, grupos, unidades, criativos, palavras, recursos = [], [], [], [], [], []

for cid, (cr_id, c) in enumerate(CRIATIVOS.items()):
    criativos.append({"id": cr_id, "canal": c[0], "formato": c[1], "nome": c[2],
                      "tema": c[10], "video": c[5] is not None,
                      "estreia": (INICIO + dt.timedelta(days=c[9])).isoformat()})
    if cr_id in PAUSA:   # último dia no ar
        criativos[-1]["fim"] = (INICIO + dt.timedelta(days=c[9] + PAUSA[cr_id][3] - 1)).isoformat()

for ci, c in enumerate(CAMPANHAS):
    canal, nome, objetivo, sistema = c[0], c[1], c[2], c[3]
    camp_id = "c%02d" % (ci + 1)
    campanhas.append({"id": camp_id, "canal": canal, "nome": nome, "objetivo": objetivo, "sistema": sistema})
    for gi, (gnome, gpart, gfator, filhos) in enumerate(GRUPOS[(canal, nome)]):
        g_id = "%sg%d" % (camp_id, gi + 1)
        grupos.append({"id": g_id, "campanha": camp_id, "nome": gnome})
        if filhos is None:
            unidades.append({"id": g_id + "u", "grupo": g_id, "tipo": "grupo", "parte": gpart, "fator": gfator})
        elif isinstance(filhos, str):
            kws = filhos[3:].split("|")
            for kw in kws:
                parte = PALAVRAS[kw][0] / sum(PALAVRAS[k][0] for k in kws)
                unidades.append({"id": "%sk%d" % (g_id, len(palavras) + 1), "grupo": g_id, "tipo": "palavra",
                                 "palavra": kw, "parte": gpart * parte, "fator": gfator * PALAVRAS[kw][3]})
                palavras.append(kw)
        else:
            for cr_id, parte in filhos.items():
                unidades.append({"id": "%s%s" % (g_id, cr_id), "grupo": g_id, "tipo": "anuncio", "criativo": cr_id,
                                 "parte": gpart * parte, "fator": gfator * CRIATIVOS[cr_id][4]})

for cr_id, (gs, parte, _, _) in PAUSA.items():
    for (canal, nome, gnome) in gs:
        for camp in campanhas:
            if camp["canal"] != canal or camp["nome"] != nome:
                continue
            g = next(x for x in grupos if x["campanha"] == camp["id"] and x["nome"] == gnome)
            gfator = next(x[2] for x in GRUPOS[(canal, nome)] if x[0] == gnome)
            gpart = next(x[1] for x in GRUPOS[(canal, nome)] if x[0] == gnome)
            unidades.append({"id": "%s%s" % (g["id"], cr_id), "grupo": g["id"], "tipo": "anuncio", "criativo": cr_id,
                             "parte": gpart * parte, "fator": gfator * CRIATIVOS[cr_id][4], "pausado": True})

for r in RECURSOS_GOOGLE:
    for camp in campanhas:
        if camp["canal"] == "Google" and camp["nome"] == r[0]:
            recursos.append({"campanha": camp["id"], "tipo": r[1], "texto": r[2], "rotulo": r[3], "impressoes_parte": r[4]})

grupo_de = {g["id"]: g for g in grupos}
camp_de = {c["id"]: c for c in campanhas}
param_de = {"c%02d" % (i + 1): c for i, c in enumerate(CAMPANHAS)}

# Normaliza o fator de custo dentro de cada campanha: as unidades variam entre si,
# mas a campanha como um todo fica no CPI de referência.
for camp in campanhas:
    us = [u for u in unidades if grupo_de[u["grupo"]]["campanha"] == camp["id"]]
    h = sum(u["parte"] / u["fator"] for u in us if not u.get("pausado"))   # (14/12) pausados fora: nada muda
    for u in us:
        u["fator"] *= h

# ---------------------------------------------------------------------------
# Geração diária
# ---------------------------------------------------------------------------
CAMPOS = ["dia", "unidade", "investimento", "impressoes", "cliques", "visitas", "instalacoes", "contas",
          "depositos", "receita30", "pltv", "frequencia", "video3s", "video25", "video50", "video75", "video100"]
SOMAVEIS = CAMPOS[2:11] + CAMPOS[12:]  # frequência não se soma (é média de pessoas alcançadas)

datas = [INICIO + dt.timedelta(days=t) for t in range(N_DIAS)]
linhas = []
uidx = {u["id"]: i for i, u in enumerate(unidades)}

linhas_pausados = []   # (14/12) linhas dos criativos pausados: entram no fim, para não mudar os sorteios seguintes
RNG_PRINCIPAL, rng6 = rng, random.Random(SEMENTE + 41)


def no_ar(x, t):
    c = CRIATIVOS[x["criativo"]]
    return t >= c[9] and not (x.get("pausado") and t >= c[9] + PAUSA[x["criativo"]][3])


# frequência: cada anúncio tem sua própria leve oscilação diária
for t, data in enumerate(datas):
    cal = fatores_do_dia(data)
    f_verba = cal["verba"] * CALIBRA["verba"]
    f_conv = cal["conv"] * CALIBRA["conv"]
    f_ativ = cal["ativ"] * CALIBRA["ativ"]
    tend = tendencia(t) / TEND_REF
    for u in unidades:
        camp = camp_de[grupo_de[u["grupo"]]["campanha"]]
        p = param_de[camp["id"]]
        verba30, cpm, ctr, cpi, r_conta, r_dep, rec_dep, pltv_conta, r_visita = p[4:]
        sistema = camp["sistema"]

        # criativo novo: até a estreia não roda; depois, a verba do grupo se redistribui
        parte = u["parte"]
        cr = CRIATIVOS.get(u.get("criativo"))
        if u["tipo"] == "anuncio":
            if not no_ar(u, t):
                continue
            irmaos = [x for x in unidades if x["grupo"] == u["grupo"]]
            ativos = [x for x in irmaos if no_ar(x, t)]
            # a soma de referência ignora os pausados: o grupo gasta o mesmo, com ou sem eles no ar
            parte = u["parte"] * sum(x["parte"] for x in irmaos if not x.get("pausado")) / sum(x["parte"] for x in ativos)
        rng = rng6 if u.get("pausado") else RNG_PRINCIPAL

        ch_verba, ch_conv = choque(t, camp["id"])
        n_verba = ruido(0.10)
        investimento = verba30 / 30 * RITMO_CANAL[camp["canal"]] * parte * tend * f_verba * n_verba * ch_verba
        # saturação: dias com mais verba pagam mais caro por instalação
        custo = cpi * u["fator"] * (tend * n_verba) ** ELASTICIDADE * ruido(0.09) * cal["custo"]
        if u.get("palavra") == CPC_ALTA["palavra"] and t >= N_DIAS - CPC_ALTA["dias"]:
            custo *= 1 + CPC_ALTA["alta"] * (t - (N_DIAS - CPC_ALTA["dias"])) / (CPC_ALTA["dias"] - 1)

        freq = 0
        ctr_u = ctr
        hook = None
        if u["tipo"] == "anuncio":
            ctr_u = cr[3] * (0.9 if sistema == "iOS" else 1.0)
            hook = cr[5]
            idade = (t - cr[9]) / max(1, N_DIAS - 1 - cr[9])
            freq = cr[7] + (cr[8] - cr[7]) * idade
            if u["criativo"] == CANSACO["criativo"] and t >= CANSACO["inicio"]:
                k = (t - CANSACO["inicio"]) / (N_DIAS - 1 - CANSACO["inicio"])
                freq = cr[8] + (CANSACO["freq_final"] - cr[8]) * k
                ctr_u = cr[3] + (CANSACO["ctr_final"] - cr[3]) * k
                hook = cr[5] + (CANSACO["hook_final"] - cr[5]) * k
                custo *= 1 + CANSACO["custo_extra"] * k
            if u.get("pausado"):   # (14/12) vida útil: frequência sobe e o CTR cai 50% em 14 dias depois da "queda"
                _, _, queda, _ = PAUSA[u["criativo"]]
                d = t - cr[9]
                freq = cr[7] + (cr[8] - cr[7]) * min(1.2, d / (queda + 10))
                k = min(1.0, max(0.0, (d - queda) / 14))
                ctr_u = cr[3] * (0.9 if sistema == "iOS" else 1.0) * (1 - .5 * k)
                hook = cr[5] * (1 - .3 * k) if cr[5] else None
                custo *= 1 + .4 * k
            freq *= ruido(0.03)
        elif u["tipo"] == "palavra":
            _, cpc, ctr_kw, _ = PALAVRAS[u["palavra"]]
            cpm = cpc * ctr_kw * 1000
            ctr_u = ctr_kw

        cpm *= cal["cpm"]
        ctr_u *= cal["ctr"]
        impressoes = inteiro(investimento / cpm * 1000 * ruido(0.05))
        cliques = min(impressoes, inteiro(impressoes * ctr_u * ruido(0.05)))
        visitas = inteiro(cliques * r_visita * ruido(0.03)) if sistema == "Web" else 0
        teto = visitas if sistema == "Web" else cliques
        instalacoes = min(teto, inteiro(investimento / custo))
        contas = min(instalacoes, inteiro(instalacoes * r_conta * f_conv * ch_conv * ruido(0.07)))
        depositos = min(contas, inteiro(contas * r_dep * f_ativ * ruido(0.05)))
        # +3% (11/12): com a receita por data de calendário, a safra demora a virar receita do período;
        # o ajuste mantém a receita de 30 dias perto da meta de R$ 400 mil, como antes.
        receita = depositos * rec_dep * AJUSTE_RECEITA * ruido(0.08)
        pltv = contas * pltv_conta * ruido(0.06)

        # iOS (SKAN): os 3 últimos dias chegam incompletos ao MMP
        if sistema == "iOS" and t >= N_DIAS - 3:
            comp = SKAN[t - (N_DIAS - 3)]
            instalacoes = inteiro(instalacoes * comp)
            contas = min(instalacoes, inteiro(contas * comp))
            depositos = min(contas, inteiro(depositos * comp))
            receita *= comp
            pltv *= comp

        v3 = v25 = v50 = v75 = v100 = 0
        if hook is not None:
            ret = cr[6]
            v3 = min(impressoes, inteiro(impressoes * hook * ruido(0.04)))
            v25 = inteiro(v3 * ret[0] / 100)
            v50 = inteiro(v25 * ret[1] / ret[0])
            v75 = inteiro(v50 * ret[2] / ret[1])
            v100 = inteiro(v75 * ret[3] / ret[2])

        (linhas_pausados if u.get("pausado") else linhas).append([t, uidx[u["id"]], round(investimento * 100), impressoes, cliques, visitas, instalacoes,
                       contas, depositos, round(receita * 100), round(pltv * 100), round(freq * 100),
                       v3, v25, v50, v75, v100])

# Palavra nova (sorteio separado, semente + 31): linhas acrescentadas no fim, sem mexer nas demais
rng5 = random.Random(SEMENTE + 31)


def r5(desvio):
    return max(0.6, min(1.4, rng5.gauss(1.0, desvio)))


def int5(x):
    base = math.floor(x)
    return int(base + (1 if rng5.random() < x - base else 0))


_search = next(c for c in campanhas if c["nome"].startswith("Search"))
_g = next(g for g in grupos if g["campanha"] == _search["id"] and g["nome"] == PALAVRA_NOVA["grupo"])
_pn = PALAVRA_NOVA
unidades.append({"id": "%sk%d" % (_g["id"], len(palavras) + 1), "grupo": _g["id"], "tipo": "palavra",
                 "palavra": _pn["palavra"], "parte": 0, "fator": 1})
palavras.append(_pn["palavra"])
uidx[unidades[-1]["id"]] = len(unidades) - 1
for t in range(_pn["estreia"], N_DIAS):
    cal = fatores_do_dia(datas[t])
    inv = _pn["verba_dia"] * cal["verba"] * CALIBRA["verba"] * r5(.12)
    cliques = int5(inv / (_pn["cpc"] * r5(.08)))
    impressoes = int5(cliques / (_pn["ctr"] * r5(.06)))
    visitas = int5(cliques * .90 * r5(.03))
    inst = min(visitas, int5(visitas * _pn["inst_por_clique"] * r5(.15)))
    sem = t >= N_DIAS - _pn["sem_conta_dias"]
    contas = 0 if sem else min(inst, int5(inst * _pn["conta_por_inst"]))
    deps = min(contas, int5(contas * .35))
    linhas.append([t, uidx[unidades[-1]["id"]], round(inv * 100), impressoes, cliques, visitas, inst, contas, deps,
                   round(deps * 21 * r5(.08) * 100), round(contas * 30 * r5(.06) * 100), 0, 0, 0, 0, 0, 0])

rng = RNG_PRINCIPAL
linhas.extend(linhas_pausados)

# ---------------------------------------------------------------------------
# Pós-processamento por linha (sorteio separado, para não mexer no resto)
# ---------------------------------------------------------------------------
rng3 = random.Random(SEMENTE + 13)

# (b) Tempo entre a abertura da conta e o 1º depósito. "depositos" continua sendo o total em até 30 dias,
# atribuído ao dia de abertura (safra). Aqui ele é dividido em quando o 1º depósito aconteceu:
# no próprio dia (D0), até D1, D3, D7, D14 e D30 (acumulados).
MARCOS = [0, 1, 3, 7, 14, 30]
CURVA_DEP = [.45, .62, .75, .86, .94, 1.0]          # parte dos depositantes que já depositou em cada marco
VELOC_DEP = {"Google": 1.10, "Meta": 1.0, "TikTok": .75}   # TikTok deposita mais devagar
SALARIO_ACELERA = 1.35                               # contas abertas até 3 dias antes do salário depositam mais rápido


def dias_ate_salario(data):
    for k in range(0, 32):
        if (data + dt.timedelta(days=k)).day in SALARIO:
            return k
    return 99


for ln in linhas:
    camp = camp_de[grupo_de[unidades[ln[1]]["grupo"]]["campanha"]]
    v = VELOC_DEP[camp["canal"]] * (SALARIO_ACELERA if dias_ate_salario(datas[ln[0]]) <= 3 else 1.0)
    acum = [1 - (1 - c) ** v for c in CURVA_DEP[:-1]] + [1.0]
    cont = [0] * len(MARCOS)
    for _ in range(ln[CAMPOS.index("depositos")]):
        r = rng3.random()
        k = next(i for i, c in enumerate(acum) if r < c)
        cont[k] += 1
    tot = 0
    ln_dep = []
    for k in range(len(MARCOS) - 1):   # D0..D14 acumulados; o D30 é o próprio campo depositos
        tot += cont[k]
        ln_dep.append(tot)
    ln.extend(ln_dep)

# (a) Receita por data de calendário: a receita D30 de cada safra (receita30, no dia de abertura) é
# distribuída pelos 30 dias seguintes, mais forte no começo. A receita só existe até o último dia da base.
# Antes do 1º dia (13/06) também havia safras: estimadas pela média dos 14 primeiros dias da unidade.
PESO_REC = [0.5 + math.exp(-k / 7) for k in range(30)]
PESO_REC = [w / sum(PESO_REC) for w in PESO_REC]
IR = CAMPOS.index("receita30")
rec_cal = {}


def espalha(u, t0, centavos):
    partes = [int(centavos * w) for w in PESO_REC]
    partes[0] += centavos - sum(partes)          # o resto fica no dia 0: a soma bate no centavo
    for k, c in enumerate(partes):
        if 0 <= t0 + k < N_DIAS:
            rec_cal[(u, t0 + k)] = rec_cal.get((u, t0 + k), 0) + c


inicio_u = {}
for ln in linhas:
    inicio_u.setdefault(ln[1], []).append(ln)
for u, lns in inicio_u.items():
    if lns[0][0] == 0:   # unidade no ar desde o 1º dia: recebe as safras anteriores
        base = sum(x[IR] for x in lns[:14]) / 14
        tref = sum(tendencia(x[0]) for x in lns[:14]) / 14
        for t0 in range(-29, 0):
            espalha(u, t0, round(base * tendencia(t0) / tref))
for ln in linhas:
    espalha(ln[1], ln[0], ln[IR])
for ln in linhas:
    ln.append(rec_cal.get((ln[1], ln[0]), 0))

CAMPOS += ["dep_d0", "dep_d1", "dep_d3", "dep_d7", "dep_d14", "receita"]
SOMAVEIS = CAMPOS[2:11] + CAMPOS[12:]

# Total por dia (para a Visão geral), somado a partir da mesma base
totais_dia = [[t] + [0] * len(SOMAVEIS) for t in range(N_DIAS)]
pos = [CAMPOS.index(c) for c in SOMAVEIS]
for ln in linhas:
    alvo = totais_dia[ln[0]]
    for j, p in enumerate(pos):
        alvo[j + 1] += ln[p]

# ---------------------------------------------------------------------------
# (14/12, aba Assets) Google Ads por recurso (App e PMax) e parcela de impressões do Search.
# Estes números são da PLATAFORMA (Google Ads), não do MMP: o MMP não abre o Google por recurso.
# Sorteio separado (semente + 21): nada do que veio antes muda.
# ---------------------------------------------------------------------------
rng4 = random.Random(SEMENTE + 21)


def ruido4(desvio):
    return max(0.6, min(1.4, rng4.gauss(1.0, desvio)))


def reparte(total, pesos):
    """Divide um inteiro em partes proporcionais aos pesos; a soma bate exatamente (maiores restos)."""
    s = sum(pesos)
    brutos = [total * p / s for p in pesos]
    partes = [int(math.floor(b)) for b in brutos]
    resto = total - sum(partes)
    for i in sorted(range(len(pesos)), key=lambda i: brutos[i] - partes[i], reverse=True)[:resto]:
        partes[i] += 1
    return partes


# Efeito do rótulo do Google sobre CTR e conversão por clique (o rótulo resume justamente isso)
ROTULO_CTR = {"Melhor": 1.18, "Bom": 1.0, "Baixo": .78, "Aprendendo": .90}
ROTULO_CONV = {"Melhor": 1.15, "Bom": 1.0, "Baixo": .80, "Aprendendo": .85}
# Conversões da plataforma x MMP: o Google conta conversões modeladas e por visualização, então reporta mais
# (iOS ainda mais, porque o MMP depende do SKAN). A conversão é a ação otimizada da campanha.
# (14/12) Fator por campanha: App · Conta aberta iOS chega a ~1,31x (modelagem agressiva do evento de conta no iOS).
PLATAFORMA_CONV = {("App · Instalação", "Android"): 1.10, ("App · Instalação", "iOS"): 1.18,
                   ("App · Conta aberta", "Android"): 1.10, ("App · Conta aberta", "iOS"): 1.31,
                   ("PMax · Conta digital", "Web"): 1.10}
# (14/12) Há quantos dias (contados do último dia da base) o recurso está com o rótulo atual; antes disso era "Bom".
# Padrão: 75 dias. Os dois "Baixo" mudaram há pouco: um há 22 dias (dispara a regra de 14 dias), outro há 6.
ROTULO_HA_DIAS = {("App · Instalação", "O banco que cabe no seu bolso"): 22,
                  ("App · Instalação", "Seu dinheiro rende 100% do CDI"): 6,
                  ("PMax · Conta digital", "Conta gratuita com cartão sem anuidade"): 12}
# (14/12) Inventário de recursos por grupo (App: grupo de anúncios; PMax: grupo de recursos):
# títulos, descrições, imagens e vídeos próprios (sem vídeo próprio, o Google gera um automático).
INVENTARIO = {
    ("App · Instalação", "Android", "Público amplo"): (5, 5, 12, 3), ("App · Instalação", "Android", "Sinais: finanças pessoais"): (5, 4, 8, 2),
    ("App · Instalação", "iOS", "Público amplo"): (5, 5, 8, 2), ("App · Instalação", "iOS", "Sinais: finanças pessoais"): (5, 3, 4, 1),
    ("App · Conta aberta", "Android", "Público amplo"): (5, 5, 10, 3), ("App · Conta aberta", "Android", "Sinais: finanças pessoais"): (5, 5, 6, 2),
    ("App · Conta aberta", "iOS", "Público amplo"): (5, 4, 6, 2), ("App · Conta aberta", "iOS", "Sinais: finanças pessoais"): (5, 4, 5, 2),
    ("PMax · Conta digital", "Web", "Conta digital gratuita"): (11, 5, 15, 2), ("PMax · Conta digital", "Web", "Cartão sem anuidade"): (3, 2, 6, 0),
}


def forca_anuncio(tit, desc, img, vid):
    """Força do anúncio como o Google mostra (simplificada): poucos títulos ou nenhum vídeo próprio = Fraca."""
    if tit < 5 or vid == 0:
        return "Fraca"
    if img < 5 or vid < 2:
        return "Média"
    if vid >= 3 and img >= 10 and desc >= 5:
        return "Excelente"
    return "Boa"


inventario = []
for g in grupos:
    c = camp_de[g["campanha"]]
    k = (c["nome"], c["sistema"], g["nome"])
    if k in INVENTARIO:
        tit, desc, img, vid = INVENTARIO[k]
        inventario.append({"grupo": g["id"], "titulos": tit, "descricoes": desc, "imagens": img, "videos": vid,
                           "forca": forca_anuncio(tit, desc, img, vid)})

for i, r in enumerate(recursos):
    r["id"] = "r%02d" % (i + 1)
    r["rotulo_desde"] = datas[N_DIAS - 1 - ROTULO_HA_DIAS.get((camp_de[r["campanha"]]["nome"], r["texto"]), 75)].isoformat()

IU = {m: CAMPOS.index(m) for m in ("investimento", "impressoes", "cliques", "instalacoes", "contas")}
por_camp_dia = {}
for ln in linhas:
    c = grupo_de[unidades[ln[1]]["grupo"]]["campanha"]
    a = por_camp_dia.setdefault((c, ln[0]), {m: 0 for m in IU})
    for m, p in IU.items():
        a[m] += ln[p]

linhas_recursos = []
for camp in campanhas:
    if camp["canal"] != "Google" or camp["nome"].startswith("Search"):
        continue
    rs = [(i, r) for i, r in enumerate(recursos) if r["campanha"] == camp["id"]]
    conv_m = "instalacoes" if camp["objetivo"] == "Instalação" else "contas"
    for t in range(N_DIAS):
        a = por_camp_dia.get((camp["id"], t))
        if not a:
            continue
        rot = [r["rotulo"] if datas[t].isoformat() >= r["rotulo_desde"] else "Bom" for _, r in rs]
        w_imp = [r["impressoes_parte"] * ruido4(.06) for _, r in rs]
        w_cli = [w * ROTULO_CTR[ro] * ruido4(.05) for w, ro in zip(w_imp, rot)]
        w_inv = [w * ruido4(.04) for w in w_cli]
        w_conv = [w * ROTULO_CONV[ro] * ruido4(.06) for w, ro in zip(w_cli, rot)]
        base = a[conv_m]
        if camp["sistema"] == "iOS" and t >= N_DIAS - 3:   # o Google não espera o SKAN: conta o dia cheio
            base = base / SKAN[t - (N_DIAS - 3)]
        conv_tot = int(round(base * PLATAFORMA_CONV[(camp["nome"], camp["sistema"])] * ruido4(.03)))
        imp = reparte(a["impressoes"], w_imp)
        cli = reparte(a["cliques"], w_cli)
        inv = reparte(a["investimento"], w_inv)
        conv = reparte(conv_tot, w_conv)
        for k, (i, _) in enumerate(rs):
            cli[k] = min(cli[k], imp[k])
            linhas_recursos.append([t, i, inv[k], imp[k], cli[k], conv[k]])

# (14/12) Parcela de impressões perdida por palavra-chave e dia (Google Ads), x1000: por orçamento e por ranking.
# Parcela de impressões = 1 − as duas perdas. A da campanha sai da soma das palavras (~62%).
# "abrir conta pelo celular" é boa (pLTV/CAC acima de 1) e perde ~26% por orçamento: a oportunidade da regra.
PERDA_ORC = {"abrir conta pelo celular": .26, "conta corrente gratuita": .17, "conta digital": .11}
PERDA_RANK = {"cartão de crédito fácil": .42, "melhor conta digital": .36, "cartão para negativado": .20}
IUN, IINV = CAMPOS.index("unidade"), CAMPOS.index("investimento")
linhas_parcela = []
for ln in linhas:
    u = unidades[ln[IUN]]
    if u["tipo"] != "palavra":
        continue
    data = datas[ln[0]]
    orc = PERDA_ORC.get(u["palavra"], .09) - (.02 if data.weekday() >= 5 else 0)
    rank = PERDA_RANK.get(u["palavra"], .28) + .15 * BF_PESO.get((data - BLACK_FRIDAY).days, 0)
    orc, rank = max(0, orc * ruido4(.08)), max(0, rank * ruido4(.06))
    linhas_parcela.append([ln[0], ln[IUN], int(round(orc * 1000)), int(round(rank * 1000))])

# ---------------------------------------------------------------------------
# Gravação
# ---------------------------------------------------------------------------
dados = {
    "sobre": "Dados 100% fictícios (MMP simulado), gerados por scripts/gerar_dados.py com semente fixa.",
    "semente": SEMENTE,
    "periodo": {"inicio": INICIO.isoformat(), "fim": FIM.isoformat(), "dias": [d.isoformat() for d in datas]},
    "unidades_de_medida": {"investimento": "centavos", "receita30": "centavos (D30 da safra, no dia de abertura)",
                           "receita": "centavos (receita do dia, por data de calendário)", "pltv": "centavos",
                           "dep_d0..dep_d14": "1º depósitos acumulados até D0, D1, D3, D7, D14 (o D30 é depositos)",
                           "frequencia": "x100 (média de 7 dias, não somar)"},
    "skan": {"dias_atrasados": 3, "completude": SKAN, "nota": "iOS: os 3 últimos dias chegam incompletos ao MMP (SKAN)."},
    "canais": ["Google", "Meta", "TikTok"],
    "campanhas": campanhas,
    "grupos": grupos,
    "criativos": criativos,
    "unidades": [{k: v for k, v in u.items() if k not in ("parte", "fator")} for u in unidades],
    "recursos_google": recursos,
    "recursos_google_fonte": "Google Ads (plataforma), não o MMP. Conversão = ação otimizada da campanha "
                             "(instalação em App · Instalação; conta aberta nas demais), contada pelo Google.",
    "campos_recursos": ["dia", "recurso", "investimento", "impressoes", "cliques", "conversoes"],
    "linhas_recursos": linhas_recursos,
    "inventario_google": inventario,
    "campos_parcela": ["dia", "unidade", "perdida_orcamento", "perdida_ranking"],
    "parcela_unidade": "x1000 (parte das impressões possíveis perdida; parcela = 1 − as duas)",
    "linhas_parcela": linhas_parcela,
    "campos": CAMPOS,
    "linhas": linhas,
    "campos_totais": ["dia"] + SOMAVEIS,
    "totais_dia": totais_dia,
}

with open(SAIDA, "w", encoding="utf-8") as f:
    f.write("// Dados fictícios (MMP simulado). Gerado por scripts/gerar_dados.py; não editar à mão.\n")
    f.write("window.IPE_DADOS = ")
    json.dump(dados, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

print("Gravado %s: %d unidades, %d linhas diárias, %.0f KB"
      % (os.path.relpath(SAIDA, RAIZ), len(unidades), len(linhas), os.path.getsize(SAIDA) / 1024))
