#!/usr/bin/env python3
"""Conferência de data/dados.js (etapa 4). Lê o arquivo gravado, não o gerador.

Como rodar:  python3 scripts/conferir_dados.py
Para com erro se qualquer soma não bater; no fim imprime as histórias e a
tabela dos últimos 30 dias por canal ao lado das metas do ESCOPO.md.
"""
import datetime as dt
import json
import os
from collections import defaultdict

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
txt = open(os.path.join(RAIZ, "data", "dados.js"), encoding="utf-8").read()
D = json.loads(txt[txt.index("{"): txt.rindex("}") + 1])

C = {c: i for i, c in enumerate(D["campos"])}
SOMA = D["campos_totais"][1:]
dias = D["periodo"]["dias"]
N = len(dias)
grupo = {g["id"]: g for g in D["grupos"]}
camp = {c["id"]: c for c in D["campanhas"]}
unid = D["unidades"]
erros = []

# 1. Cadastro coerente: cada unidade aponta para um grupo, cada grupo para uma campanha
for u in unid:
    if u["grupo"] not in grupo or grupo[u["grupo"]]["campanha"] not in camp:
        erros.append("unidade sem pai: %s" % u["id"])
assert N == 180 and dias[-1] == "2026-12-09", "período errado"
assert not any(c["nome"].find("Reengajamento") >= 0 for c in D["campanhas"]), "ainda há reengajamento"

# 2. Somas em três caminhos independentes, para cada dia e cada métrica
por_grupo = defaultdict(lambda: defaultdict(int))
por_camp_direto = defaultdict(lambda: defaultdict(int))
for ln in D["linhas"]:
    u = unid[ln[1]]
    g = u["grupo"]
    for m in SOMA:
        por_grupo[(ln[0], g)][m] += ln[C[m]]
        por_camp_direto[(ln[0], grupo[g]["campanha"])][m] += ln[C[m]]
    # funil coerente linha a linha
    if not (ln[C["depositos"]] <= ln[C["contas"]] <= ln[C["instalacoes"]] <= ln[C["cliques"]] <= ln[C["impressoes"]]):
        erros.append("funil invertido na linha %s" % ln[:2])
    if camp[grupo[g]["campanha"]]["sistema"] == "Web" and not ln[C["instalacoes"]] <= ln[C["visitas"]] <= ln[C["cliques"]]:
        erros.append("funil web invertido na linha %s" % ln[:2])
    if not (ln[C["dep_d0"]] <= ln[C["dep_d1"]] <= ln[C["dep_d3"]] <= ln[C["dep_d7"]] <= ln[C["dep_d14"]] <= ln[C["depositos"]]):
        erros.append("1º depósitos acumulados (D0 a D30) diminuem na linha %s" % ln[:2])
    if ln[C["receita"]] < 0:
        erros.append("receita negativa na linha %s" % ln[:2])
    if not ln[C["video100"]] <= ln[C["video75"]] <= ln[C["video50"]] <= ln[C["video25"]] <= ln[C["video3s"]]:
        erros.append("retenção de vídeo invertida na linha %s" % ln[:2])

por_camp = defaultdict(lambda: defaultdict(int))
for (t, g), v in por_grupo.items():
    for m in SOMA:
        por_camp[(t, grupo[g]["campanha"])][m] += v[m]
por_canal = defaultdict(lambda: defaultdict(int))
for (t, c), v in por_camp.items():
    for m in SOMA:
        por_canal[(t, camp[c]["canal"])][m] += v[m]
        if v[m] != por_camp_direto[(t, c)][m]:
            erros.append("campanha %s dia %d %s: grupos != anúncios" % (c, t, m))
for tot in D["totais_dia"]:
    t = tot[0]
    for j, m in enumerate(SOMA):
        soma_canais = sum(por_canal[(t, ch)][m] for ch in D["canais"])
        if soma_canais != tot[j + 1]:
            erros.append("dia %d %s: Visão geral %d != canais %d" % (t, m, tot[j + 1], soma_canais))

# 3. Anúncios ativos por grupo (Meta e TikTok): entre 3 e 6 em todos os dias
ativos = defaultdict(int)
for ln in D["linhas"]:
    u = unid[ln[1]]
    if u["tipo"] == "anuncio":
        ativos[(ln[0], u["grupo"])] += 1
for g in D["grupos"]:
    if any(u["tipo"] == "anuncio" for u in unid if u["grupo"] == g["id"]):
        n = [ativos[(t, g["id"])] for t in range(N)]
        if min(n) < 3 or max(n) > 6:
            erros.append("grupo %s com %d a %d anúncios ativos" % (g["id"], min(n), max(n)))

# 4. Receita por data de calendário: é a receita D30 das safras espalhada nos 30 dias seguintes.
# Fica abaixo do total das safras (as safras recentes ainda não viraram receita) e acima de 95% dele
# (as safras anteriores a 13/06 entram no começo da base).
rec_safra = sum(ln[C["receita30"]] for ln in D["linhas"])
rec_cal = sum(ln[C["receita"]] for ln in D["linhas"])
if not 0.95 * rec_safra < rec_cal < rec_safra:
    erros.append("receita por calendário (%d) fora do esperado contra as safras (%d)" % (rec_cal, rec_safra))

if erros:
    print("\n".join(erros[:30]))
    raise SystemExit("CONFERÊNCIA FALHOU: %d erros" % len(erros))
print("OK: unidade → grupo → campanha → canal → Visão geral batem em todos os %d dias e %d métricas (%d linhas)."
      % (N, len(SOMA), len(D["linhas"])))


# ---------------------------------------------------------------------------
# Ajudantes de leitura
# ---------------------------------------------------------------------------
def soma(filtro, t0, t1):
    s = defaultdict(int)
    for ln in D["linhas"]:
        if t0 <= ln[0] <= t1:
            u = unid[ln[1]]
            c = camp[grupo[u["grupo"]]["campanha"]]
            if filtro(u, c):
                for m in SOMA:
                    s[m] += ln[C[m]]
    return s


def br(x, d=1):
    return ("{:,.%df}" % d).format(x).replace(",", "X").replace(".", ",").replace("X", ".")


def reais(x, d=2):
    return "R$ " + br(x, d)


def dist(v, meta, fmt):
    p = (v / meta - 1) * 100
    if abs(p) < 0.05:
        return "na meta de %s" % fmt(meta)
    return "%s%% %s da meta de %s" % (br(abs(p)), "acima" if p > 0 else "abaixo", fmt(meta))


def faixa(v, lo, hi, fmt):
    if lo <= v <= hi:
        return "dentro da faixa %s–%s" % (fmt(lo), fmt(hi))
    if v > hi:
        return "%s%% acima do teto de %s" % (br((v / hi - 1) * 100), fmt(hi))
    return "%s%% abaixo do piso de %s" % (br((1 - v / lo) * 100), fmt(lo))


def faixa_pp(v, lo, hi):
    if lo <= v <= hi:
        return "dentro da faixa %s–%s%%" % (br(lo * 100, 0), br(hi * 100, 0))
    if v > hi:
        return "%s p.p. acima do teto de %s%%" % (br((v - hi) * 100), br(hi * 100, 0))
    return "%s p.p. abaixo do piso de %s%%" % (br((lo - v) * 100), br(lo * 100, 0))


def faixa_x(v, lo, hi):
    if lo <= v <= hi:
        return "dentro da faixa %s–%s" % (br(lo, 2), br(hi, 2))
    if v > hi:
        return "%s acima do teto de %s" % (br(v - hi, 2), br(hi, 2))
    return "%s abaixo do piso de %s" % (br(lo - v, 2), br(lo, 2))


U = N - 1  # último dia
print("\n## Histórias embutidas")
# fim de semana (últimos 90 dias)
util, fds = [0, 0], [0, 0]
for t in range(N - 90, N):
    d = dt.date.fromisoformat(dias[t])
    alvo = fds if d.weekday() >= 5 else util
    alvo[0] += D["totais_dia"][t][1 + SOMA.index("contas")]
    alvo[1] += 1
print("- Fim de semana: contas por dia %s%% abaixo do dia útil (últimos 90 dias)."
      % br((1 - (fds[0] / fds[1]) / (util[0] / util[1])) * 100))
# saturação
for ch in D["canais"]:
    a = soma(lambda u, c: c["canal"] == ch, N - 180, N - 91)
    b = soma(lambda u, c: c["canal"] == ch, N - 90, U - 3)
    print("- Saturação %s: verba %s%%, CPI %s%% (90 dias recentes x 90 anteriores, sem os dias do SKAN)."
          % (ch, br((b["investimento"] / a["investimento"] - 1) * 100),
             br(((b["investimento"] / b["instalacoes"]) / (a["investimento"] / a["instalacoes"]) - 1) * 100)))
# cansaço TikTok
t1 = [i for i, u in enumerate(unid) if u.get("criativo") == "t1"]
def criativo_semana(t0):
    imp = cl = 0
    fr = []
    for ln in D["linhas"]:
        if ln[1] in t1 and t0 <= ln[0] <= t0 + 6:
            imp += ln[C["impressoes"]]; cl += ln[C["cliques"]]; fr.append(ln[C["frequencia"]] / 100)
    return cl / imp * 100, sum(fr) / len(fr)
c0, f0 = criativo_semana(N - 37)
c1, f1 = criativo_semana(N - 7)
print("- TikTok \"Cartão sem anuidade (UGC)\": CTR %s%% → %s%%, frequência %s → %s (semana há 5 semanas → última semana)."
      % (br(c0, 2), br(c1, 2), br(f0), br(f1)))
# dias de salário (5 e 20): contas do dia contra o mesmo dia da semana nas 2 semanas antes e depois
tc = {t: tot[1 + SOMA.index("contas")] for t, tot in enumerate(D["totais_dia"])}
FER = {"2026-09-07": "Independência", "2026-10-12": "N. Sra. Aparecida", "2026-11-02": "Finados",
       "2026-11-15": "Proclamação da República", "2026-11-20": "Consciência Negra"}
def vs_vizinhas(t):
    viz = [tc[t + k] for k in (-14, -7, 7, 14) if 0 <= t + k < N - 3 and dias[t + k] not in FER]
    return (tc[t] / (sum(viz) / len(viz)) - 1) * 100
picos = [vs_vizinhas(t) for t in range(14, N - 3) if dt.date.fromisoformat(dias[t]).day in (5, 20) and dias[t] not in FER]
print("- Dias de salário (5 e 20): contas %s%% acima do mesmo dia da semana nas semanas vizinhas (média de %d dias; de %s%% a %s%%)."
      % (br(sum(picos) / len(picos)), len(picos), br(min(picos)), br(max(picos))))
for d, nome in FER.items():
    t = dias.index(d)
    print("- Feriado %s (%s, %s): contas %s%% contra o mesmo dia da semana nas semanas vizinhas."
          % (dt.date.fromisoformat(d).strftime("%d/%m"), nome,
             ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"][dt.date.fromisoformat(d).weekday()], br(vs_vizinhas(t))))
# tempo até o 1º depósito (safras de 60 a 31 dias atrás: todas já completaram 30 dias)
print("- Tempo até o 1º depósito (safras de %s a %s, %% das contas abertas):" % (dias[N - 60], dias[N - 31]))
for ch in D["canais"] + ["Total"]:
    s_ = soma(lambda u, c: ch == "Total" or c["canal"] == ch, N - 60, N - 31)
    print("    %s: %s" % (ch, " · ".join("%s %s%%" % (r, br(s_[m] / s_["contas"] * 100))
          for r, m in [("D0", "dep_d0"), ("D1", "dep_d1"), ("D3", "dep_d3"), ("D7", "dep_d7"), ("D14", "dep_d14"), ("D30", "depositos")])))
print("- Receita por data de calendário: %s%% da receita das safras da base (o resto ainda vai acontecer)." % br(rec_cal / rec_safra * 100))
# SKAN
ios = lambda u, c: c["sistema"] == "iOS"
base = soma(ios, U - 10, U - 4)
med = base["contas"] / 7
print("- iOS (SKAN): contas dos 3 últimos dias = %s da média da semana anterior."
      % ", ".join(br(soma(ios, t, t)["contas"] / med * 100, 0) + "%" for t in (U - 2, U - 1, U)))

# ---------------------------------------------------------------------------
# Tabela dos últimos 30 dias
# ---------------------------------------------------------------------------
T0 = N - 30
METAS = {  # ESCOPO.md
    "Google": {"inv": 450000, "cpi_a": (5, 7), "cpi_i": (12, 16), "conta": (.42, .47), "cac": 19},
    "Meta":   {"inv": 350000, "cpi_a": (6, 9), "cpi_i": (16, 21), "conta": (.38, .42), "cac": 27},
    "TikTok": {"inv": 200000, "cpi_a": (4, 6), "cpi_i": (11, 14), "conta": (.22, .28), "cac": 29},
}
print("\n## Últimos 30 dias (%s a %s), por canal\n" % (dias[T0], dias[U]))
cab = ["Canal", "Investimento", "CPI Android (app)", "CPI iOS (app)", "Inst→conta (app)", "CAC app",
       "Custo por 1º depósito", "pLTV/CAC"]
print("| " + " | ".join(cab) + " |")
print("|" + "---|" * len(cab))
total = soma(lambda u, c: True, T0, U)
for ch in D["canais"] + ["Total"]:
    tudo = total if ch == "Total" else soma(lambda u, c: c["canal"] == ch, T0, U)
    app = soma(lambda u, c: (ch == "Total" or c["canal"] == ch) and c["sistema"] != "Web", T0, U)
    a = soma(lambda u, c: (ch == "Total" or c["canal"] == ch) and c["sistema"] == "Android", T0, U)
    i = soma(lambda u, c: (ch == "Total" or c["canal"] == ch) and c["sistema"] == "iOS", T0, U)
    inv = tudo["investimento"] / 100
    cpi_a = a["investimento"] / 100 / a["instalacoes"]
    cpi_i = i["investimento"] / 100 / i["instalacoes"]
    r_conta = app["contas"] / app["instalacoes"]
    cac_app = app["investimento"] / 100 / app["contas"]
    cac = inv / tudo["contas"]
    cdep = inv / tudo["depositos"]
    pl = tudo["pltv"] / 100 / tudo["contas"] / cac
    if ch == "Total":
        cel = ["**Total**", "%s (%s)" % (reais(inv, 0), dist(inv, 1e6, lambda x: reais(x, 0))),
               reais(cpi_a), reais(cpi_i), "%s%% (meta ~40%%: %s p.p.)" % (br(r_conta * 100), br((r_conta - .40) * 100)),
               "%s; CAC geral %s (%s)" % (reais(cac_app), reais(cac), dist(cac, 25, lambda x: reais(x, 0))),
               "%s (%s)" % (reais(cdep), dist(cdep, 50, lambda x: reais(x, 0))),
               "%s (%s)" % (br(pl, 2), faixa_x(pl, 1.25, 1.5))]
    else:
        m = METAS[ch]
        cel = [ch, "%s (%s)" % (reais(inv, 0), dist(inv, m["inv"], lambda x: reais(x, 0))),
               "%s (%s)" % (reais(cpi_a), faixa(cpi_a, *m["cpi_a"], lambda x: reais(x, 0))),
               "%s (%s)" % (reais(cpi_i), faixa(cpi_i, *m["cpi_i"], lambda x: reais(x, 0))),
               "%s%% (%s)" % (br(r_conta * 100), faixa_pp(r_conta, *m["conta"])),
               "%s (%s)" % (reais(cac_app), dist(cac_app, m["cac"], lambda x: reais(x, 0))),
               "%s (%s)" % (reais(cdep), dist(cdep, 50, lambda x: reais(x, 0))),
               "%s (%s)" % (br(pl, 2), faixa_x(pl, 1.25, 1.5))]
    print("| " + " | ".join(cel) + " |")

print("\n## Web-to-app, últimos 30 dias\n")
print("| Campanha | Investimento | Visitas | Instalações | Inst→conta | CAC |")
print("|---|---|---|---|---|---|")
for nome, ch, ref in [("Search · Genérico", "Google", 35), ("PMax · Conta digital", "Google", 30), ("Site · Web-to-app", "Meta", 38)]:
    s = soma(lambda u, c: c["nome"] == nome and c["canal"] == ch, T0, U)
    cac = s["investimento"] / 100 / s["contas"]
    print("| %s %s | %s | %s | %s | %s%% | %s (%s) |" % (ch, nome, reais(s["investimento"] / 100, 0),
          br(s["visitas"], 0), br(s["instalacoes"], 0), br(s["contas"] / s["instalacoes"] * 100),
          reais(cac), dist(cac, ref, lambda x: reais(x, 0))))

print("\nGeral 30 dias: %s contas, %s 1º depósitos (conta→1º depósito %s%%), receita do período %s (%s), ROAS do período %sx."
      % (br(total["contas"], 0), br(total["depositos"], 0), br(total["depositos"] / total["contas"] * 100),
         reais(total["receita"] / 100, 0), dist(total["receita"] / 100, 400000, lambda x: reais(x, 0)),
         br(total["receita"] / total["investimento"], 2)))


# ---------------------------------------------------------------------------
# Criativos, últimos 30 dias
# ---------------------------------------------------------------------------
print("\n## Criativos, últimos 30 dias (%s a %s)\n" % (dias[T0], dias[U]))
print("| Canal | Criativo | Formato | Tema | Estreia | Investimento | CTR | Hook rate | Frequência |")
print("|---|---|---|---|---|---|---|---|---|")
cri = {c["id"]: c for c in D["criativos"]}
acc = defaultdict(lambda: defaultdict(float))
for ln in D["linhas"]:
    u = unid[ln[1]]
    if ln[0] >= T0 and u["tipo"] == "anuncio":
        a = acc[u["criativo"]]
        for m in ("investimento", "impressoes", "cliques", "video3s"):
            a[m] += ln[C[m]]
        a["freq_imp"] += ln[C["frequencia"]] / 100 * ln[C["impressoes"]]
for cid, c in cri.items():
    a = acc[cid]
    if not a["impressoes"]:
        continue   # pausado antes dos últimos 30 dias
    hook = "%s%%" % br(a["video3s"] / a["impressoes"] * 100) if c["video"] else "—"
    print("| %s | %s | %s | %s | %s | %s | %s%% | %s | %s |" % (
        c["canal"], c["nome"], c["formato"], c["tema"],
        dt.date.fromisoformat(c["estreia"]).strftime("%d/%m/%Y"), reais(a["investimento"] / 100, 0),
        br(a["cliques"] / a["impressoes"] * 100, 2), hook, br(a["freq_imp"] / a["impressoes"])))

# ---------------------------------------------------------------------------
# (14/12) Google Ads por recurso (App e PMax) e parcela de impressões do Search.
# Fonte: plataforma, não o MMP. Impressões, cliques e custo dos recursos somam a campanha no dia;
# as conversões ficam acima das do MMP (o Google conta conversões modeladas).
# ---------------------------------------------------------------------------
CR = {c: i for i, c in enumerate(D["campos_recursos"])}
rec = D["recursos_google"]
soma_rec = defaultdict(lambda: defaultdict(int))
for ln in D["linhas_recursos"]:
    r = rec[ln[CR["recurso"]]]
    if not ln[CR["cliques"]] <= ln[CR["impressoes"]]:
        erros.append("recurso com mais cliques que impressões: %s" % ln[:2])
    for m in ("investimento", "impressoes", "cliques", "conversoes"):
        soma_rec[(ln[0], r["campanha"])][m] += ln[CR[m]]
mmp = defaultdict(lambda: defaultdict(int))
for ln in D["linhas"]:
    c = grupo[unid[ln[1]]["grupo"]]["campanha"]
    for m in ("investimento", "impressoes", "cliques", "instalacoes", "contas"):
        mmp[(ln[0], c)][m] += ln[C[m]]
razao = defaultdict(lambda: [0, 0])
for (t, c), v in soma_rec.items():
    for m in ("investimento", "impressoes", "cliques"):
        if v[m] != mmp[(t, c)][m]:
            erros.append("recursos não somam a campanha: %s dia %d %s" % (c, t, m))
    conv_m = "instalacoes" if camp[c]["objetivo"] == "Instalação" else "contas"
    if camp[c]["sistema"] == "iOS" and t >= N - 3:
        continue   # SKAN: o MMP ainda não recebeu tudo
    chave = "%s %s" % (camp[c]["nome"], camp[c]["sistema"])
    razao[chave][0] += v["conversoes"]
    razao[chave][1] += mmp[(t, c)][conv_m]
CP = {c: i for i, c in enumerate(D["campos_parcela"])}
imp_s = defaultdict(float)
for ln in D["linhas"]:
    if unid[ln[1]]["tipo"] == "palavra":
        imp_s[(ln[0], ln[1])] = ln[C["impressoes"]]
rec_s = pos_s = 0
for ln in D["linhas_parcela"]:
    if unid[ln[CP["unidade"]]]["tipo"] != "palavra":
        erros.append("parcela perdida em unidade que não é palavra-chave")
    perda = (ln[CP["perdida_orcamento"]] + ln[CP["perdida_ranking"]]) / 1000
    if not 0 <= perda < .8:
        erros.append("parcela perdida fora de 0% a 80%: %s" % ln[:2])
    if ln[0] >= N - 30:
        rec_s += imp_s[(ln[0], ln[1])]
        pos_s += imp_s[(ln[0], ln[1])] / (1 - perda)
if len(D["linhas_parcela"]) != sum(1 for ln in D["linhas"] if unid[ln[1]]["tipo"] == "palavra"):
    erros.append("parcela perdida não cobre todas as linhas de palavra-chave")
forcas = {i["grupo"]: i["forca"] for i in D["inventario_google"]}
for i in D["inventario_google"]:
    fraca = i["titulos"] < 5 or i["videos"] == 0
    if fraca != (i["forca"] == "Fraca"):
        erros.append("força do anúncio incoerente no grupo %s" % i["grupo"])
if erros:
    raise SystemExit("ERRO nos recursos do Google:\n" + "\n".join(erros[:20]))
print("\nOK: recursos do Google (App e PMax) somam impressões, cliques e custo da campanha em todos os dias (%d linhas)."
      % len(D["linhas_recursos"]))
print("Conversões Google Ads ÷ MMP (180 dias, sem os 3 dias do SKAN): " + ", ".join("%s %s" % (s, br(a / b, 2)) for s, (a, b) in sorted(razao.items())))
print("Parcela de impressões do Search, últimos 30 dias (ponderada pelas impressões): %s%%" % br(rec_s / pos_s * 100))
print("Força do anúncio por grupo: " + ", ".join("%s %s" % (g, f) for g, f in forcas.items()))
