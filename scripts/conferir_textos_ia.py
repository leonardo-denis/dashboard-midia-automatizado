#!/usr/bin/env python3
"""Conferência dos textos da IA (etapa 7): data/textos-ia.js contra data/dados.js.

Como rodar:  python3 scripts/conferir_textos_ia.py

Para cada bloco de texto (achado do Diagnóstico, Explicar, Recomendação da Assets), o script
recalcula direto dos dados os números que o texto pode citar, formatados como a página mostra
(pt-BR, mesmas casas decimais). Depois lê todos os números escritos no texto e exige que cada
um esteja na lista daquele bloco. Um número digitado à mão, ou que mudou porque os dados foram
regerados, faz a conferência falhar. Também confere as afirmações em palavras ("a única acima
de 1,0", "o menor CPI", "a maior perda por orçamento" etc.) e o selo de cada Explicar.
As regras de criativos e do Google repetem as de assets/js/regras.js e assets/js/assets.js.
"""
import json
import os
import re
from collections import defaultdict
from decimal import Decimal, ROUND_HALF_UP

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ler_json_js(nome):
    txt = open(os.path.join(RAIZ, "data", nome), encoding="utf-8").read()
    return json.loads(txt[txt.index("{"): txt.rindex("}") + 1])


D = ler_json_js("dados.js")
T = ler_json_js("textos-ia.js")

C = {c: i for i, c in enumerate(D["campos"])}
N = len(D["periodo"]["dias"])
DIA = {d: i for i, d in enumerate(D["periodo"]["dias"])}
grupo = {g["id"]: g for g in D["grupos"]}
camp = {c["id"]: c for c in D["campanhas"]}
unid = D["unidades"]
cri = {c["id"]: c for c in D["criativos"]}
SKAN = D["skan"]["dias_atrasados"]
J = T["base"]["janela"]
assert T["base"]["ate"] == D["periodo"]["dias"][-1], "textos escritos para outra base de dados"

# Regras e referências (iguais a assets/js/regras.js)
REF_CAC = {"c01": 15.70, "c02": 37.70, "c03": 15.70, "c04": 37.70, "c05": 35, "c06": 30,
           "c07": 21.50, "c08": 51.60, "c09": 21.50, "c10": 51.60, "c11": 38,
           "c12": 23.60, "c13": 56.60, "c14": 23.60, "c15": 56.60}
REF_CANAL = {"Google": 19, "Meta": 27, "TikTok": 29}
ATIV_REF = {"Google": 0.52, "Meta": 0.50, "TikTok": 0.40}
PART = {"Google": 0.45, "Meta": 0.35, "TikTok": 0.20}
FAIXA_CPI_TK_IOS = (11, 14)
CANSADO = dict(freq=3.5, queda=0.30, janela=7, distancia=28)
FRACO = 0.35


def selo(pc):
    return "Escalar" if pc > 1.5 else "Otimizar" if pc >= 1.0 else "Pausar"


# ---------------------------------------------------------------------------
# Formatação igual à da página (comum.js)
# ---------------------------------------------------------------------------
def br(v, d=0):
    q = Decimal(repr(float(v))).quantize(Decimal(1).scaleb(-d), rounding=ROUND_HALF_UP)
    s = "{:,.{}f}".format(q, d)
    return s.replace(",", "X").replace(".", ",").replace("X", ".")


def pct(v, d=1):
    return br(v * 100, d)


def dist(v, ref):     # distância em % (só o número), como I.distancia
    return br(abs(v / ref - 1) * 100, 1)


var = dist            # variação contra o período anterior (só o número), como I.variacaoTxt


def mil(v):           # como I.mil (só a parte numérica)
    return br(v / 1e3, 1) if abs(v) >= 1e3 else br(v)


# ---------------------------------------------------------------------------
# Somas: por campanha, por criativo e por palavra-chave (dia a dia)
# ---------------------------------------------------------------------------
M = ["investimento", "impressoes", "cliques", "instalacoes", "contas", "depositos", "pltv", "video3s"]
por_camp = defaultdict(lambda: defaultdict(lambda: defaultdict(int)))   # [campanha][dia][métrica]
por_cri = defaultdict(lambda: defaultdict(lambda: defaultdict(int)))    # [criativo][dia][métrica]
por_cri_g = defaultdict(lambda: defaultdict(lambda: defaultdict(int)))  # [(criativo, grupo)][dia][métrica]
por_uni = defaultdict(lambda: defaultdict(lambda: defaultdict(int)))    # [unidade][dia][métrica]
for ln in D["linhas"]:
    u = unid[ln[1]]
    cid = grupo[u["grupo"]]["campanha"]
    for m in M:
        por_camp[cid][ln[0]][m] += ln[C[m]]
        por_uni[ln[1]][ln[0]][m] += ln[C[m]]
    if u["tipo"] == "anuncio":
        k = re.sub(r"^c\d+g\d+", "", u["id"])
        for alvo in (por_cri[k], por_cri_g[(k, u["grupo"])]):
            for m in M:
                alvo[ln[0]][m] += ln[C[m]]
            alvo[ln[0]]["fi"] += ln[C["frequencia"]] * ln[C["impressoes"]]


def tot(fonte, ids, a, b):
    s = defaultdict(int)
    for i in ids:
        for t in range(max(0, a), b):
            for m, v in fonte[i][t].items():
                s[m] += v
    r = dict(s)
    if not s["investimento"]:
        return r
    inv = s["investimento"] / 100
    r.update(inv=inv, cac=inv / s["contas"] if s["contas"] else None, cpi=inv / s["instalacoes"] if s["instalacoes"] else None,
             ic=s["contas"] / s["instalacoes"] if s["instalacoes"] else None, at=s["depositos"] / s["contas"] if s["contas"] else None,
             pc=s["pltv"] / s["investimento"], pltvc=s["pltv"] / 100 / s["contas"] if s["contas"] else None,
             cpc=inv / s["cliques"], ctr=s["cliques"] / s["impressoes"], hook=s["video3s"] / s["impressoes"],
             freq=s["fi"] / s["impressoes"] / 100 if s.get("fi") else None)
    return r


def camps(canal=None, sistema=None):
    return [c["id"] for c in D["campanhas"] if (canal is None or c["canal"] == canal) and (sistema is None or c["sistema"] == sistema)]


def V(canal=None, sistema=None, P=J, ant=False):     # visão da aba Canais: últimos P dias (ou os P anteriores)
    a = N - 2 * P if ant else N - P
    return tot(por_camp, camps(canal, sistema), a, a + P)


def Cm(cid, P=J, ant=False):
    a = N - 2 * P if ant else N - P
    return tot(por_camp, [cid], a, a + P)


def CR(k, P=J):
    return tot(por_cri, [k], N - P, N)


TODAS = camps()
TOT = V()
CRI_CANAL = {cn: [k for k in cri if cri[k]["canal"] == cn and CR(k).get("investimento")] for cn in ("Meta", "TikTok")}
CRI_ATIVOS = CRI_CANAL["Meta"] + CRI_CANAL["TikTok"]


def parte_canal(k):
    cn = cri[k]["canal"]
    return CR(k)["inv"] / sum(CR(x)["inv"] for x in CRI_CANAL[cn])


def media_canal(cn):          # base da regra "fraco": todos os criativos do canal; hook só dos vídeos
    t = tot(por_cri, CRI_CANAL[cn], N - J, N)
    v = tot(por_cri, [k for k in CRI_CANAL[cn] if cri[k]["video"]], N - J, N)
    return t["ctr"], v["hook"]


def fraco(k):
    ctr, hook = media_canal(cri[k]["canal"])
    t = CR(k)
    return t["ctr"] <= ctr * (1 - FRACO) or (cri[k]["video"] and t["hook"] <= hook * (1 - FRACO))


def janela_cri(k, fim, larg=7):
    return tot(por_cri, [k], fim - larg, fim)


def cansaco(k, fim=N):
    t1, t0 = janela_cri(k, fim), janela_cri(k, fim - CANSADO["distancia"])
    queda = 1 - t1["ctr"] / t0["ctr"]
    return t1["freq"], queda, t1["freq"] > CANSADO["freq"] and queda > CANSADO["queda"]


def dia_cansaco(k):
    c = cri[k]
    ini = DIA[c["estreia"]]
    fim = DIA[c["fim"]] + 1 if c.get("fim") else N
    for d in range(ini + CANSADO["distancia"] + CANSADO["janela"] - 1, fim):
        t1, t0 = janela_cri(k, d + 1), janela_cri(k, d + 1 - CANSADO["distancia"])
        if not t1.get("impressoes") or not t0.get("impressoes"):
            continue
        if t1["freq"] > CANSADO["freq"] and 1 - t1["ctr"] / t0["ctr"] > CANSADO["queda"]:
            return d
    return None


def vida_util(formato, canal=None):
    v = []
    for k, c in cri.items():
        if c["formato"] != formato or (canal and c["canal"] != canal) or DIA[c["estreia"]] == 0:
            continue
        d = dia_cansaco(k)
        if d is not None:
            v.append(d - DIA[c["estreia"]])
    return sum(v) / len(v)


def teste(k):                 # criativo novo contra a média dos outros criativos dos mesmos grupos, desde a estreia
    a = DIA[cri[k]["estreia"]]
    t = tot(por_cri, [k], a, N)
    esp = 0
    for (kk, g) in list(por_cri_g):
        if kk != k:
            continue
        inv = tot(por_cri_g, [(k, g)], a, N)["inv"]
        irm = tot(por_cri_g, [x for x in list(por_cri_g) if x[1] == g and x[0] != k], a, N)
        esp += inv / irm["cac"]
    return t, t["inv"] / esp


# Palavras-chave do Search
KW = {u["palavra"]: i for i, u in enumerate(unid) if u["tipo"] == "palavra"}
PAR = defaultdict(dict)
for ln in D["linhas_parcela"]:
    PAR[ln[1]][ln[0]] = (ln[2] / 1000, ln[3] / 1000)


def kw(p, a=N - J, b=N):
    return tot(por_uni, [KW[p]], a, b)


def kw_parcela(p, a=N - J, b=N):
    i = KW[p]
    pos = orc = rank = 0
    for d in range(a, b):
        im = por_uni[i][d]["impressoes"]
        if im <= 0 or d not in PAR[i]:
            continue
        o, r = PAR[i][d]
        q = im / (1 - o - r)
        pos += q; orc += q * o; rank += q * r
    return orc / pos, rank / pos


# Recursos do Google e conversões da plataforma
REC = D["recursos_google"]
CR_REC = {c: i for i, c in enumerate(D["campos_recursos"])}


def conv_plataforma(cid, a, b):
    ids = {i for i, r in enumerate(REC) if r["campanha"] == cid}
    return sum(ln[CR_REC["conversoes"]] for ln in D["linhas_recursos"] if ln[1] in ids and a <= ln[0] < b)


# ---------------------------------------------------------------------------
# Afirmações em palavras e números permitidos por bloco
# ---------------------------------------------------------------------------
erros = []


def checa(cond, msg):
    if not cond:
        erros.append("afirmação falsa: " + msg)


PERMITIDOS = {}


def B(chave, *vals):
    PERMITIDOS[chave] = [str(v) for v in vals]


cc = {c: Cm(c) for c in TODAS}
ccA = {c: Cm(c, ant=True) for c in TODAS}
G, ME, TK = V("Google"), V("Meta"), V("TikTok")
GA, MEA, TKA = V("Google", ant=True), V("Meta", ant=True), V("TikTok", ant=True)
SIS = {s: V(None, s) for s in ("iOS", "Android", "Web")}
SISA = {s: V(None, s, ant=True) for s in ("iOS", "Android", "Web")}
VS = {(cn, s): V(cn, s) for cn in ("Google", "Meta", "TikTok") for s in ("iOS", "Android", "Web") if camps(cn, s)}
VSA = {(cn, s): V(cn, s, ant=True) for cn, s in VS}
TOTA = V(ant=True)
peso = {k: PART[k] * 1e6 / REF_CANAL[k] for k in PART}
META_CONTAS = {k: 40000 * peso[k] / sum(peso.values()) * J / 30 for k in PART}
META_INV = {k: PART[k] * 1e6 * J / 30 for k in PART}
sel30 = {c: selo(cc[c]["pc"]) for c in TODAS}

# --- Todos os canais ---
B("diagnostico.Todos|Todos.0", br(TOT["pc"], 2), "1,25", "1,5", dist(TOT["cac"], 25), 25, 30,
  var(TOT["inv"], TOTA["inv"]), var(TOT["cac"], TOTA["cac"]), var(TOT["pc"], TOTA["pc"]))
checa(TOT["cac"] < 25 and TOT["cac"] > TOTA["cac"] and TOT["pc"] < TOTA["pc"] and 1.25 <= TOT["pc"] <= 1.5, "Todos: CAC abaixo da meta e subindo, pLTV/CAC na faixa e caindo")
B("diagnostico.Todos|Todos.1", br(G["pc"], 2), pct(G["inv"] / TOT["inv"]), br(TK["pc"], 2), pct(TK["inv"] / TOT["inv"]))
checa({c for c in TODAS if sel30[c] == "Pausar"} <= set(camps("TikTok")) and {c for c in TODAS if sel30[c] == "Escalar"} == {"c01", "c03"}, "Pausar só no TikTok; Escalar = c01 e c03")
B("diagnostico.Todos|Todos.2", dist(G["inv"], META_INV["Google"]), dist(ME["inv"], META_INV["Meta"]), dist(TK["inv"], META_INV["TikTok"]), "1,5")
checa(G["inv"] > META_INV["Google"] and ME["inv"] < META_INV["Meta"] and TK["inv"] > META_INV["TikTok"] and G["pc"] > 1.5 and TK["pc"] <= 1.5, "desvios de verba por canal")
B("diagnostico.Todos|iOS.0", pct(SIS["iOS"]["inv"] / TOT["inv"]), pct(SIS["iOS"]["contas"] / TOT["contas"]), br(SIS["iOS"]["pltvc"], 2),
  br(SIS["Android"]["pltvc"], 2), br(SIS["iOS"]["pc"], 2), br(SIS["Android"]["pc"], 2))
checa(all(sel30[c] == "Pausar" for c in camps("TikTok", "iOS")) and all(sel30[c] == "Otimizar" for c in camps("Google", "iOS") + camps("Meta", "iOS")), "selos do iOS")
B("diagnostico.Todos|iOS.1", var(SIS["iOS"]["cac"], SISA["iOS"]["cac"]), SKAN, 7, 30, 90)
checa(max(SIS, key=lambda s: SIS[s]["cac"] / SISA[s]["cac"]) == "iOS", "iOS com a maior alta de CAC entre os sistemas")
B("diagnostico.Todos|Android.0", pct(SIS["Android"]["inv"] / TOT["inv"]), pct(SIS["Android"]["contas"] / TOT["contas"]), br(SIS["Android"]["pc"], 2),
  br(VS[("Google", "Android")]["pc"], 2), br(VS[("TikTok", "Android")]["pc"], 2))
B("diagnostico.Todos|Android.1", br(SIS["Android"]["pltvc"], 2), br(SIS["Android"]["cac"], 2))
checa(min(SIS, key=lambda s: SIS[s]["pltvc"]) == "Android", "Android com o menor pLTV por conta")
B("diagnostico.Todos|Web.0", pct(SIS["Web"]["inv"] / TOT["inv"]), 20, br(SIS["Web"]["pc"], 2), "1,25")
checa(min(cc["c05"]["pc"], cc["c06"]["pc"]) > cc["c11"]["pc"] + 0.2 and cc["c11"]["pc"] < 1.1, "Search e PMax bem acima do site da Meta, perto de Pausar")
B("diagnostico.Todos|Web.1", br(SIS["Web"]["pltvc"], 2), br(SIS["Android"]["pltvc"], 2), pct(SIS["Web"]["at"]), br(SIS["Web"]["cac"], 2))

# --- Google ---
B("diagnostico.Google|Todos.0", pct(G["inv"] / TOT["inv"]), pct(G["contas"] / TOT["contas"]), br(G["pc"], 2), "1,5", br(REF_CAC["c01"], 2))
checa(G["pc"] > 1.5 and ME["pc"] <= 1.5 and TK["pc"] <= 1.5, "Google é o único canal acima de 1,5")
B("diagnostico.Google|Todos.1", dist(G["cac"], REF_CANAL["Google"]), REF_CANAL["Google"],
  var(VS[("Google", "iOS")]["cac"], VSA[("Google", "iOS")]["cac"]), 30)
checa(VS[("Google", "Android")]["cac"] < REF_CAC["c01"], "Google Android abaixo da referência")
B("diagnostico.Google|Todos.2", dist(G["inv"], META_INV["Google"]), 450, dist(G["contas"], META_CONTAS["Google"]), 30,
  var(G["inv"], GA["inv"]), var(G["cac"], GA["cac"]), 45, "1,5")
checa(G["contas"] > META_CONTAS["Google"], "Google acima da meta de contas")
B("diagnostico.Google|Android.0", br(cc["c03"]["pltvc"], 2), br(cc["c01"]["pltvc"], 2))
checa(sel30["c01"] == sel30["c03"] == "Escalar" and abs(cc["c03"]["cac"] / cc["c01"]["cac"] - 1) < 0.03, "Google Android: duas em Escalar com custo parecido")
B("diagnostico.Google|Android.1", 30, var(VS[("Google", "Android")]["inv"], VSA[("Google", "Android")]["inv"]),
  var(VS[("Google", "Android")]["cac"], VSA[("Google", "Android")]["cac"]), 90,
  var(Cm("c01", 90)["cac"], Cm("c01", 90, True)["cac"]), var(Cm("c03", 90)["cac"], Cm("c03", 90, True)["cac"]), 15, 20, "1,5")
B("diagnostico.Google|iOS.0", var(VS[("Google", "iOS")]["cac"], VSA[("Google", "iOS")]["cac"]), 30,
  var(VS[("Google", "iOS")]["pc"], VSA[("Google", "iOS")]["pc"]), SKAN)
checa(max(("iOS", "Android", "Web"), key=lambda s: VS[("Google", s)]["cac"] / VSA[("Google", s)]["cac"]) == "iOS", "Google iOS com a maior alta de CAC do canal")
ga_c04 = conv_plataforma("c04", N - J, N - SKAN)
mmp_c04 = tot(por_camp, ["c04"], N - J, N - SKAN)["contas"]
B("diagnostico.Google|iOS.1", pct(ga_c04 / mmp_c04 - 1), br(ga_c04 / mmp_c04, 2))
B("diagnostico.Google|Web.0", 14, dist(kw("cartão de crédito fácil")["cac"], 35), pct(kw_parcela("abrir conta pelo celular")[0]))
checa(sel30["c05"] == sel30["c06"] == "Otimizar" and br(cc["c05"]["pc"], 2) == br(cc["c06"]["pc"], 2), "Search e PMax empatados")
checa(kw("cartão para negativado", N - 14, N)["contas"] == 0, "cartão para negativado sem conta em 14 dias")
inv_pmax = [i for i in D["inventario_google"] if grupo[i["grupo"]]["campanha"] == "c06" and grupo[i["grupo"]]["nome"] == "Cartão sem anuidade"][0]
B("diagnostico.Google|Web.1", inv_pmax["titulos"], 2, 1)
checa(inv_pmax["forca"] == "Fraca" and inv_pmax["videos"] == 0, "PMax Cartão sem anuidade: Fraca, sem vídeo")

# --- Meta ---
B("diagnostico.Meta|Todos.0", br(ME["pc"], 2), "1,25", "1,5", br(ME["pltvc"], 2), var(ME["cac"], MEA["cac"]), 30)
checa(all(sel30[c] == "Otimizar" for c in camps("Meta")) and ME["pltvc"] > max(G["pltvc"], TK["pltvc"]), "Meta: 5 em Otimizar e maior pLTV por conta")
B("diagnostico.Meta|Todos.1", dist(ME["inv"], META_INV["Meta"]), 350, dist(ME["contas"], META_CONTAS["Meta"]), br(1.5 - cc["c09"]["pc"], 2), "1,5", 30)
checa(max(camps("Meta"), key=lambda c: cc[c]["pc"]) == "c09" and ME["contas"] < META_CONTAS["Meta"], "c09 é a mais perto de Escalar")
B("diagnostico.Meta|Todos.2", br(VS[("Meta", "Android")]["pc"], 2),
  pct((VS[("Meta", "iOS")]["inv"] + VS[("Meta", "Web")]["inv"]) / ME["inv"]))
B("diagnostico.Meta|Android.0", br(1.5 - cc["c09"]["pc"], 2), 30, "1,5", 7, br(cc["c09"]["pltvc"], 2), br(cc["c07"]["pltvc"], 2), 10, 15)
checa(selo(Cm("c09", 7)["pc"]) == "Escalar", "c09 em Escalar em 7 dias")
B("diagnostico.Meta|Android.1", 30)
checa(cc["c07"]["cac"] / ccA["c07"]["cac"] > 2 * (cc["c09"]["cac"] / ccA["c09"]["cac"] - 1) + 1 and cc["c07"]["ic"] < cc["c09"]["ic"], "Instalação Meta Android: CAC sobe bem mais e menos instalações viram conta")
B("diagnostico.Meta|iOS.0", br(VS[("Meta", "iOS")]["pltvc"], 2), br(VS[("Meta", "iOS")]["pc"], 2),
  br(cc["c08"]["pc"] - 1, 2), br(cc["c10"]["pc"] - 1, 2), "1,2")
checa(max(VS, key=lambda k: VS[k]["pltvc"]) == ("Meta", "iOS"), "Meta iOS com o maior pLTV por conta")
B("diagnostico.Meta|iOS.1", 7, SKAN, 30, 90)
checa(selo(Cm("c08", 7)["pc"]) == "Pausar" and selo(Cm("c08", 90)["pc"]) == "Otimizar" and sel30["c08"] == "Otimizar", "c08: Pausar em 7 dias, Otimizar em 30 e 90")
B("diagnostico.Meta|Web.0", br(cc["c11"]["pc"] - 1, 2), br(cc["c11"]["pltvc"], 2), br(VS[("Meta", "Android")]["pltvc"], 2),
  dist(cc["c11"]["cac"], VS[("Meta", "Android")]["cac"]))
checa(min(camps(None, "Web"), key=lambda c: cc[c]["at"]) == "c11", "site da Meta com a menor ativação da web")
B("diagnostico.Meta|Web.1", pct(cc["c11"]["inv"] / ME["inv"]), "1,1", 30)
checa(min(camps("Meta"), key=lambda c: cc[c]["pc"]) == "c11", "site com o pior retorno da Meta")

# --- TikTok ---
t1 = CR("t1")
t1_f, t1_q, t1_ok = cansaco("t1")
CRIADORES = sorted(k for k in CRI_CANAL["TikTok"] if CR(k)["pc"] >= 1.0)
B("diagnostico.TikTok|Todos.0", br(TK["cpi"], 2), pct(TK["ic"]), pct(G["ic"]), pct(TK["inv"] / TOT["inv"]),
  pct(TK["contas"] / TOT["contas"]), br(TK["pc"], 2), "1,0", 30)
checa(TK["cpi"] < min(G["cpi"], ME["cpi"]) and [c for c in camps("TikTok") if cc[c]["pc"] >= 1] == ["c14"]
      and sum(sel30[c] == "Pausar" for c in camps("TikTok")) == 3, "TikTok: menor CPI; c14 única acima de 1,0; três em Pausar")
B("diagnostico.TikTok|Todos.1", dist(TK["contas"], META_CONTAS["TikTok"]), REF_CANAL["TikTok"], br(TK["pltvc"], 2),
  br(G["pltvc"], 2), br(ME["pltvc"], 2), "1,0", "1,25")
checa(REF_CANAL["TikTok"] == max(REF_CANAL.values()), "TikTok com o CAC de referência mais alto")
B("diagnostico.TikTok|Todos.2", var(TK["cac"], TKA["cac"]), 30, pct(t1["inv"] / TK["inv"]), br(t1_f, 1), pct(t1_q), 4, br(t1["pc"], 2), "1,0", 3)
checa(t1_ok and CRIADORES == ["t2", "t4", "t5"] and all(cri[k]["formato"] == "Criador" for k in CRIADORES), "t1 cansado; criadores são os únicos acima de 1,0")
B("diagnostico.TikTok|Todos.3", var(TK["pc"], TKA["pc"]), 30, 90, var(V("TikTok", P=90)["pc"], V("TikTok", P=90, ant=True)["pc"]),
  pct(TK["inv"] / TOT["inv"]), 20, "1,0")
iosT, andT = VS[("TikTok", "iOS")], VS[("TikTok", "Android")]
B("diagnostico.TikTok|iOS.0", br(iosT["pltvc"], 2), var(iosT["pltvc"], andT["pltvc"]), br(iosT["cac"] / andT["cac"], 1), br(iosT["pc"], 2),
  mil(iosT["inv"]), 30, pct(iosT["inv"] / TK["inv"]))
B("diagnostico.TikTok|iOS.1", SKAN, 90, "1,0", dist(iosT["cpi"], FAIXA_CPI_TK_IOS[1]), var(iosT["cpi"], VSA[("TikTok", "iOS")]["cpi"]), 30)
checa(Cm("c13", 90)["pc"] < 1 and Cm("c15", 90)["pc"] < 1 and iosT["cpi"] > FAIXA_CPI_TK_IOS[1], "TikTok iOS abaixo de 1,0 em 90 dias; CPI acima do teto")
B("diagnostico.TikTok|Android.0", br(cc["c14"]["pltvc"], 2), br(cc["c12"]["pltvc"], 2))
checa(abs(cc["c14"]["cac"] / cc["c12"]["cac"] - 1) < 0.02, "CAC quase igual entre c12 e c14")
B("diagnostico.TikTok|Android.1", 30, br(cc["c14"]["pc"] - 1, 2), 20, "1,0")
checa(cc["c14"]["cac"] / ccA["c14"]["cac"] - 1 > 3 * (cc["c12"]["cac"] / ccA["c12"]["cac"] - 1), "CAC da c14 subiu bem mais que o da c12")

# --- Explicar: por campanha e período ---
EXTRA = {("c04", 30): [pct(ga_c04 / mmp_c04 - 1)], ("c05", 30): [dist(kw("cartão de crédito fácil")["cac"], 35)],
         ("c06", 90): [30], ("c07", 30): [br(cc["c09"]["pltvc"], 2)], ("c08", 30): [br(cc["c08"]["pc"] - 1, 2)], ("c09", 30): [br(1.5 - cc["c09"]["pc"], 2)],
         ("c09", 90): [br(Cm("c09", 90)["pc"], 2)], ("c10", 30): [br(cc["c10"]["pc"] - 1, 2)], ("c11", 30): [br(cc["c11"]["pc"] - 1, 2)],
         ("c13", 30): [br(cc["c13"]["cac"] / cc["c12"]["cac"], 1)], ("c14", 30): [br(cc["c14"]["pc"] - 1, 2)], ("c15", 30): [br(cc["c15"]["pc"] * 100)]}
for cid in TODAS:
    for P in (7, 30, 90):
        t = Cm(cid, P)
        B("explicar.%s.%d" % (cid, P), br(t["pltvc"], 2), "1,0", "1,5", SKAN, 7, 30, 90, *EXTRA.get((cid, P), []))
        txt = T["explicar"].get(cid, {}).get(str(P))
        if txt:
            checa(txt.startswith(selo(t["pc"])), "explicar %s %d dias começa com outro selo (o da regra é %s)" % (cid, P, selo(t["pc"])))
            ref = REF_CAC[cid]
            if re.search(r"CAC (da semana )?(ficou |fica )?acima da referência|levaram o CAC para acima", txt):
                checa(t["cac"] > ref, "explicar %s %d: CAC acima da referência" % (cid, P))
            if re.search(r"(CAC|custa)[^.;]*abaixo da referência|custa menos que a referência", txt):
                checa(t["cac"] < ref, "explicar %s %d: CAC abaixo da referência" % (cid, P))
            if re.search(r"(custo|CAC) (está |)na referência|encostou na referência", txt):
                checa(abs(t["cac"] / ref - 1) < 0.01, "explicar %s %d: CAC na referência" % (cid, P))
            if "nos três períodos" in txt and "Escalar" in txt.split(".")[1] if len(txt.split(".")) > 1 else False:
                checa(all(selo(Cm(cid, p)["pc"]) == selo(t["pc"]) for p in (7, 30, 90)), "explicar %s: mesmo selo nos três períodos" % cid)
checa(all(selo(Cm(c, p)["pc"]) == "Escalar" for c in ("c01", "c03") for p in (7, 30, 90)), "c01 e c03 em Escalar nos três períodos")
checa(all(selo(Cm("c12", p)["pc"]) == "Pausar" for p in (7, 30, 90)), "c12 em Pausar nos três períodos")
checa(Cm("c02")["cac"] > Cm("c02", 90)["cac"] and Cm("c04")["cac"] > Cm("c04", 90)["cac"] and Cm("c07")["cac"] > Cm("c07", 90)["cac"], "CAC dos 30 dias acima do trimestre (c02, c04, c07)")
checa(Cm("c03", 7)["cac"] < Cm("c03", 7, True)["cac"], "CAC da c03 caiu na semana")
checa(max(TODAS, key=lambda c: cc[c]["pc"]) == "c03" and max(TODAS, key=lambda c: cc[c]["pltvc"]) == "c10", "c03 com o maior pLTV/CAC; c10 com o maior pLTV por conta")
checa(max([c for c in TODAS if camp[c]["canal"] != "TikTok"], key=lambda c: cc[c]["cac"]) == "c10", "c10 com o CAC mais alto fora do TikTok")
checa(cc["c09"]["pltvc"] > cc["c07"]["pltvc"] and cc["c15"]["pltvc"] == max(cc[c]["pltvc"] for c in camps("TikTok")), "maiores pLTV por conta (Meta Android e TikTok)")
checa(cc["c11"]["at"] < 0.5 and all(Cm("c06", p)["cac"] < 30 for p in (7, 30, 90)), "ativação do site abaixo de 50%; PMax abaixo de R$ 30")

# --- Recomendações da Assets ---
neg14 = kw("cartão para negativado", N - 14, N)
orc_cel = kw_parcela("abrir conta pelo celular")[0]
m11_t, m11_g = teste("m11")
t8_t, t8_g = teste("t8")
fracos = [k for k in CRI_ATIVOS if fraco(k) and not cansaco(k)[2]]
inv_fracos = sum(CR(k)["inv"] for k in fracos)
m1_f12, m1_f0 = janela_cri("m1", N - 12 * 7)["freq"], janela_cri("m1", N)["freq"]
ugc = vida_util("Vídeo UGC")
checa(round(ugc) == min(round(vida_util(f)) for f in ("Vídeo UGC", "Criador", "Vídeo", "Estático", "Carrossel")), "Vídeo UGC cansa mais rápido")
B("recomendacoesAssets.Todos.0", mil(neg14["inv"]), 14, pct(orc_cel))
B("recomendacoesAssets.Todos.1", br(t1["pc"], 2), "1,0")
checa(max(CRI_ATIVOS, key=lambda k: CR(k)["inv"]) == "t1" and sorted(CRI_ATIVOS, key=lambda k: -CR(k)["inv"])[1] == "m1", "t1 e m1 são os dois criativos com mais verba")
B("recomendacoesAssets.Todos.2", pct(m11_t["cac"] / m11_g - 1))
checa(m11_t["cac"] / m11_g - 1 >= 0.10 and m11_t["contas"] >= 50 and t8_t["cac"] / t8_g - 1 <= -0.10 and t8_t["contas"] >= 50, "m11 Perdendo e t8 Vencendo")
B("recomendacoesAssets.Todos.3", br(round(ugc)), 2, 3, "3,5")
B("recomendacoesAssets.Todos.4", mil(inv_fracos), "1,25")
checa(sorted(fracos) == ["m8", "m9", "t7"], "fracos: m8, m9 e t7 (dois na Meta, um no TikTok)")

kws = list(KW)
kw30 = {p: kw(p) for p in kws}
B("recomendacoesAssets.Google.0", mil(neg14["inv"]), br(neg14["cliques"]), 14)
B("recomendacoesAssets.Google.1", br(kw30["abrir conta pelo celular"]["pc"], 2), pct(orc_cel), 35)
checa(max(kws, key=lambda p: kw_parcela(p)[0]) == "abrir conta pelo celular", "abrir conta pelo celular com a maior perda por orçamento")
B("recomendacoesAssets.Google.2", 20, "1,0", 30)
checa(max(kws, key=lambda p: kw30[p]["cpc"]) == "cartão de crédito fácil" and kw30["cartão de crédito fácil"]["pc"] < 1, "cartão de crédito fácil: maior CPC e abaixo de 1,0")
r_baixo = [r for r in REC if r["texto"] == "O banco que cabe no seu bolso"][0]
B("recomendacoesAssets.Google.3", (N - 1) - DIA[r_baixo["rotulo_desde"]])
checa(r_baixo["rotulo"] == "Baixo" and any(r["texto"] == "Conta digital grátis" and r["rotulo"] == "Melhor" for r in REC), "rótulos citados")
B("recomendacoesAssets.Google.4", inv_pmax["titulos"], 2, 1, 5)
checa(any(r["texto"] == "Abra sua conta em 5 minutos" and r["rotulo"] == "Melhor" for r in REC), "Abra sua conta em 5 minutos com rótulo Melhor")

B("recomendacoesAssets.Meta.0", pct(m11_t["cac"] / m11_g - 1))
B("recomendacoesAssets.Meta.1", pct(parte_canal("m1")), br(m1_f12, 1), br(m1_f0, 1), 12, br(round(vida_util("Vídeo UGC", "Meta"))), 2, 3)   # na Assets, a vida útil segue o filtro de canal
checa(not cansaco("m1")[2], "m1 ainda não cansou")
meta_pc = {k: CR(k) for k in CRI_CANAL["Meta"]}
m_testei = [k for k in meta_pc if cri[k]["nome"] == "Testei o cartão sem anuidade"][0]
B("recomendacoesAssets.Meta.2", br(meta_pc[m_testei]["pc"], 2), br(meta_pc[m_testei]["freq"], 1))
checa(max(meta_pc, key=lambda k: meta_pc[k]["pc"]) == m_testei and min(meta_pc, key=lambda k: meta_pc[k]["cac"]) == m_testei, "Testei o cartão sem anuidade: maior pLTV/CAC e menor CAC da Meta")
mctr, mhook = media_canal("Meta")
B("recomendacoesAssets.Meta.3", pct(1 - CR("m8")["hook"] / mhook), pct(1 - CR("m9")["ctr"] / mctr), mil(CR("m8")["inv"] + CR("m9")["inv"]), "1,25", 5)
checa(cri["m8"]["nome"].startswith("Seu banco cobra tarifa") and cri["m9"]["nome"] == "Abra sua conta em 5 minutos", "nomes dos fracos da Meta")
m_pix = [k for k in CRI_CANAL["Meta"] if cri[k]["nome"] == "Pix, cartão e rendimento num app só"][0]
B("recomendacoesAssets.Meta.4", br(CR(m_pix)["freq"], 1), "3,5")
checa(CR(m_pix)["freq"] > 3.5 and not cansaco(m_pix)[2] and cri[m_pix]["formato"] == "Estático", "Pix, cartão e rendimento: frequência acima de 3,5, sem cansaço")

amplo = [g for g in D["grupos"] if g["nome"] == "Amplo 18 a 34 anos"]
partes = [tot(por_cri_g, [("t1", g["id"])], N - J, N)["inv"] / tot(por_cri_g, [x for x in list(por_cri_g) if x[1] == g["id"]], N - J, N)["inv"] for g in amplo]
B("recomendacoesAssets.TikTok.0", br(t1_f, 1), pct(t1_q), 4, 45, 18, 34, 15)
checa(len(amplo) == 4 and all(0.44 <= p <= 0.46 for p in partes), "t1 com cerca de 45% da verba dos grupos Amplo 18 a 34 anos")
B("recomendacoesAssets.TikTok.1", "1,0", 2, N - DIA[cri["t4"]["estreia"]], br(round(vida_util("Criador", "TikTok"))))
checa(max(CRI_CANAL["TikTok"], key=lambda k: CR(k)["hook"]) == "t4", "Reagindo ao meu extrato com o maior hook do TikTok")
B("recomendacoesAssets.TikTok.2", pct(1 - t8_t["cac"] / t8_g), "1,0", 2)
checa(CR("t8")["pc"] < 1, "t8 abaixo de 1,0")
tctr, _ = media_canal("TikTok")
B("recomendacoesAssets.TikTok.3", pct(1 - CR("t7")["ctr"] / tctr), 5)
checa(min(CRI_CANAL["TikTok"], key=lambda k: CR(k)["pc"]) == "t7", "t7 com o pior pLTV/CAC do TikTok")
checaa = cri["m9"]["tema"] == cri["t7"]["tema"] == "Abrir conta em minutos" and fraco("m9") and fraco("t7")
checa(checaa, "mensagem de abrir conta rápido: fraca no feed da Meta (m9) e do TikTok (t7)")

# --- Pergunte ao analista (janela de 30 dias; o "100" vem da própria pergunta) ---
def dias_tot(ids, dias):      # soma por campanha numa lista de dias (para separar a Black Friday)
    s = defaultdict(int)
    for c in ids:
        for d in dias:
            for m, v in por_camp[c][d].items():
                s[m] += v
    inv = s["investimento"] / 100
    return dict(inv=inv, cac=inv / s["contas"], cpi=inv / s["instalacoes"], n=len(dias))


GA_ = VS[("Google", "Android")]
B("pergunte.p01", br(TOT["pc"], 2), "1,25", "1,5", dist(TOT["cac"], 25), 25, 30, var(TOT["cac"], TOTA["cac"]), var(TOT["pc"], TOTA["pc"]),
  br(G["pc"], 2), br(TK["pc"], 2))
B("pergunte.p02", 100, br(GA_["pc"], 2), mil(GA_["inv"]), 30, pct(1e5 / GA_["inv"]),
  var(Cm("c01", 90)["cac"], Cm("c01", 90, True)["cac"]), var(Cm("c03", 90)["cac"], Cm("c03", 90, True)["cac"]), pct(orc_cel), "1,5", 15, 20)
checa(sel30["c01"] == sel30["c03"] == "Escalar" and {c for c in TODAS if sel30[c] == "Escalar"} == {"c01", "c03"}, "p02: as duas em Escalar da conta são do Google Android")
checa(max(kws, key=lambda p: kw_parcela(p)[0]) == "abrir conta pelo celular" and sel30["c05"] != "Pausar", "p02: Search como 2º destino, sem selo Pausar")
PAUSA = [c for c in TODAS if sel30[c] == "Pausar"]
B("pergunte.p03", 100, mil(sum(cc[c]["inv"] for c in PAUSA)), 30, mil(iosT["inv"]), "1,0", 90, pct(1e5 / TK["inv"]))
checa(PAUSA == ["c12", "c13", "c15"] and all(camp[c]["canal"] == "TikTok" for c in PAUSA) and sum(cc[c]["inv"] for c in PAUSA) > 1e5,
      "p03: três em Pausar, todas do TikTok, somando mais de R$ 100 mil")
checa(all(Cm(c, 90)["pc"] < 1 for c in ("c13", "c15")) and sel30["c14"] == "Otimizar" and cc["c14"]["pc"] >= 1, "p03: iOS do TikTok abaixo de 1,0 em 90 dias; c14 fica (Otimizar)")
checa(1e5 / TK["inv"] > 0.30, "p03: corte acima de 30% da verba do TikTok")
B("pergunte.p04", 4, dist(G["inv"], META_INV["Google"]), br(G["pc"], 2), dist(TK["inv"], META_INV["TikTok"]), br(TK["pc"], 2),
  dist(ME["inv"], META_INV["Meta"]), br(ME["pc"], 2))
checa(all(abs(V(k)["inv"] / META_INV[k] - 1) < 0.04 for k in PART) and G["pc"] > 1.25 and TK["pc"] < 1, "p04: todos a menos de 4% da meta; só o desvio do Google se paga")
B("pergunte.p05", mil(neg14["inv"]), 14, mil(inv_fracos), br(t1["pc"], 2))
checa(neg14["contas"] == 0 and len(fracos) == 3 and t1_ok, "p05: negativado sem conta, três fracos, t1 cansado")
B("pergunte.p15", pct(TK["inv"] / TOT["inv"]), br(TK["pc"], 2), br(ga_c04 / mmp_c04, 2), pct(ga_c04 / mmp_c04 - 1), pct(parte_canal("m1")),
  br(round(vida_util("Vídeo UGC", "Meta"))))
checa(TK["inv"] > cc["c04"]["inv"] > CR("m1")["inv"], "p15: testes em ordem de verba em jogo (TikTok > Google iOS c04 > m1)")
checa(cri["m1"]["formato"] == "Vídeo UGC" and not cansaco("m1")[2], "p15/p13: m1 é Vídeo UGC e ainda não cansou")
B("pergunte.p06", br(TK["pc"], 2), br(TK["cpi"], 2), pct(TK["ic"]), pct(G["ic"]), br(TK["pltvc"], 2), "1,0", "1,25")
checa(TK["pltvc"] < min(G["pltvc"], ME["pltvc"]), "p06: TikTok com o menor pLTV por conta")
B("pergunte.p07", pct(G["ic"]), pct(ME["ic"]), pct(TK["ic"]), dist(GA_["cac"], REF_CAC["c01"]), br(GA_["pc"], 2), br(G["pltvc"], 2), br(ME["pltvc"], 2))
checa(G["ic"] > ME["ic"] > TK["ic"] and GA_["cac"] < REF_CAC["c01"] and ME["pltvc"] > G["pltvc"], "p07: Google com a maior passagem para conta, CAC Android abaixo da referência, Meta com cliente mais valioso")
B("pergunte.p08", br(1.5 - cc["c09"]["pc"], 2), br(cc["c08"]["pc"] - 1, 2), br(cc["c10"]["pc"] - 1, 2), br(cc["c11"]["pc"] - 1, 2),
  pct((VS[("Meta", "iOS")]["inv"] + VS[("Meta", "Web")]["inv"]) / ME["inv"]), br(ME["pc"], 2), "1,25", 10, 15, 30, "1,5")
checa(all(sel30[c] == "Otimizar" for c in camps("Meta")), "p08: Meta toda em Otimizar")
B("pergunte.p09", 20, br(SIS["Web"]["pltvc"], 2), br(SIS["Android"]["pltvc"], 2), br(SIS["Web"]["cac"], 2), br(SIS["Web"]["pc"], 2), "1,25", "1,1", 30)
ios27 = tot(por_camp, camps(None, "iOS"), N - J, N - SKAN)
B("pergunte.p10", 30, 90, 7, SKAN, br(SIS["iOS"]["pc"], 2), br(ios27["pc"], 2), pct(ga_c04 / mmp_c04 - 1))
checa(ios27["pc"] > SIS["iOS"]["pc"] and selo(Cm("c08", 7)["pc"]) == "Pausar" and sel30["c08"] == "Otimizar", "p10: sem o SKAN o iOS sobe; c08 em Pausar só em 7 dias")
B("pergunte.p11", pct(ga_c04 / mmp_c04 - 1), SKAN, br(ga_c04 / mmp_c04, 2))
B("pergunte.p12", 7, 180, SKAN)
B("pergunte.p13", pct(t1["inv"] / TK["inv"]), br(t1_f, 1), pct(t1_q), 4, br(t1["pc"], 2), pct(parte_canal("m1")),
  br(round(vida_util("Vídeo UGC", "Meta"))), "3,5")
BF_DIAS = [DIA[d] for d in ("2026-11-26", "2026-11-27", "2026-11-28", "2026-11-30")]   # quinta, sexta, sábado e Cyber Monday
JAN, JAN_A = list(range(N - J, N)), list(range(N - 2 * J, N - J))
sem_bf, com_bf, ant_ = dias_tot(TODAS, [d for d in JAN if d not in BF_DIAS]), dias_tot(TODAS, BF_DIAS), dias_tot(TODAS, JAN_A)
B("pergunte.p14", var(TOT["cac"], TOTA["cac"]), 30, len(BF_DIAS), 26, 28, 11, dist(com_bf["cac"], sem_bf["cac"]), var(sem_bf["cac"], ant_["cac"]),
  var(sem_bf["inv"] / sem_bf["n"], ant_["inv"] / ant_["n"]), var(sem_bf["cpi"], ant_["cpi"]))
alta, alta_sem = TOT["cac"] / TOTA["cac"] - 1, sem_bf["cac"] / ant_["cac"] - 1
checa(all(d in JAN for d in BF_DIAS) and 0.4 <= (alta - alta_sem) / alta <= 0.6, "p14: a Black Friday está na janela e explica cerca de metade da alta do CAC")
checa(sem_bf["inv"] / sem_bf["n"] > ant_["inv"] / ant_["n"] and sem_bf["cpi"] > ant_["cpi"], "p14: fora da Black Friday, verba por dia e CPI subiram (saturação)")

# ---------------------------------------------------------------------------
# Leitura dos textos: cada número escrito tem de estar na lista do bloco; limites de tamanho
# ---------------------------------------------------------------------------
NUM = re.compile(r"\d[\d.]*(?:,\d+)?")
FRASE = re.compile(r"[.!?](?:\s|$)(?![a-zà-ú])")
blocos = {}
for chave, itens in T["diagnostico"].items():
    for i, it in enumerate(itens):
        blocos["diagnostico.%s.%d" % (chave, i)] = it
for cid, ps in T["explicar"].items():
    for P, txt in ps.items():
        blocos["explicar.%s.%s" % (cid, P)] = {"fato": txt}
for canal, itens in T.get("recomendacoesAssets", {}).items():
    for i, it in enumerate(itens):
        blocos["recomendacoesAssets.%s.%d" % (canal, i)] = it


def frases(t):
    t = re.sub(r"\d,\d", "0", t).replace("R$", "R").replace("p.p.", "pp").replace("(", "").replace(")", "")
    return len([f for f in re.split(r"[.!?]\s+|[.!?]$", t) if f.strip()])


citados = 0
for chave, it in blocos.items():
    if chave not in PERMITIDOS:
        erros.append("%s: bloco sem conferência no script" % chave)
        continue
    txt = " ".join(it.get(k, "") for k in ("titulo", "fato", "acao")).replace("1º", "primeiro")
    ok = set(PERMITIDOS[chave])
    for n in NUM.findall(txt):
        n = n.rstrip(".")
        citados += 1
        if n not in ok:
            erros.append("%s: número %s não confere (permitidos: %s)" % (chave, n, ", ".join(sorted(ok))))
    if chave.startswith("explicar"):
        if not 2 <= frases(it["fato"]) <= 3:
            erros.append("%s: Explicar com %d frases (regra: 2 a 3)" % (chave, frases(it["fato"])))
    else:
        if frases(it["fato"]) > 2:
            erros.append("%s: fato com %d frases (regra: até 2)" % (chave, frases(it["fato"])))
        if len(it["fato"].split()) > 55:
            erros.append("%s: fato com %d palavras (regra: ~45)" % (chave, len(it["fato"].split())))
        if not 1 <= frases(it["acao"]) <= 2:
            erros.append("%s: ação com %d frases (regra: 1 a 2)" % (chave, frases(it["acao"])))

# quantidade de achados por visão: Todos 3 a 5; por sistema 2 a 3; Recomendações 4 a 6
for chave, itens in T["diagnostico"].items():
    lo, hi = (3, 5) if chave.endswith("|Todos") else (2, 3)
    if not lo <= len(itens) <= hi:
        erros.append("diagnóstico %s com %d achados (regra: %d a %d)" % (chave, len(itens), lo, hi))
for canal, itens in T["recomendacoesAssets"].items():
    if not 4 <= len(itens) <= 6:
        erros.append("recomendações %s com %d itens (regra: 4 a 6)" % (canal, len(itens)))
# Pergunte ao analista: números de pergunta, resposta, lista e teste; tamanhos; 15 itens; temas válidos; destino "ver"
PG = T.get("pergunte", {"temas": [], "itens": []})
for it in PG["itens"]:
    chave = "pergunte." + it["id"]
    blocos[chave] = it
    if chave not in PERMITIDOS:
        erros.append("%s: pergunta sem conferência no script" % chave)
        continue
    ok = set(PERMITIDOS[chave])
    txt = " ".join([it["pergunta"], it["resposta"], it.get("teste", "")] + it.get("lista", [])).replace("1º", "primeiro")
    for n in NUM.findall(txt):
        n = n.rstrip(".")
        citados += 1
        if n not in ok:
            erros.append("%s: número %s não confere (permitidos: %s)" % (chave, n, ", ".join(sorted(ok))))
    if not 1 <= frases(it["resposta"]) <= 3:
        erros.append("%s: resposta com %d frases (regra: 1 a 3)" % (chave, frases(it["resposta"])))
    if len(it["resposta"].split()) > 80:
        erros.append("%s: resposta com %d palavras (regra: até 80)" % (chave, len(it["resposta"].split())))
    if "teste" in it and (not 1 <= frases(it["teste"]) <= 2 or len(it["teste"].split()) > 45):
        erros.append("%s: hipótese a testar fora do tamanho (1 a 2 frases, até 45 palavras)" % chave)
    for li in it.get("lista", []):
        if frases(li) > 2 or len(li.split()) > 40:
            erros.append("%s: item de lista fora do tamanho (até 2 frases, até 40 palavras)" % chave)
    if it["tema"] not in PG["temas"]:
        erros.append("%s: tema desconhecido (%s)" % (chave, it["tema"]))
    v = it.get("ver", {})
    if v.get("aba") not in ("visao-geral", "canais", "assets", "sobre") or v.get("canal", "Todos") not in ("Todos", "Google", "Meta", "TikTok") \
            or v.get("sistema", "Todos") not in ("Todos", "iOS", "Android", "Web"):
        erros.append("%s: destino \"ver\" inválido" % chave)
    elif v["aba"] == "canais" and v.get("canal", "Todos") != "Todos" and v.get("sistema", "Todos") != "Todos" and not camps(v["canal"], v["sistema"]):
        erros.append("%s: destino \"ver\" sem campanhas" % chave)
if not 10 <= len(PG["itens"]) <= 15:
    erros.append("pergunte ao analista com %d perguntas (regra: 10 a 15)" % len(PG["itens"]))
if len({it["id"] for it in PG["itens"]}) != len(PG["itens"]):
    erros.append("pergunte ao analista: id repetido")

faltam = ["%s|%s" % (cn, s) for cn in ("Todos", "Google", "Meta", "TikTok") for s in ("Todos", "iOS", "Android", "Web")
          if (cn == "Todos" or camps(cn, None if s == "Todos" else s)) and "%s|%s" % (cn, s) not in T["diagnostico"]]
faltam += ["explicar %s %d" % (c, p) for c in TODAS for p in (7, 30, 90) if str(p) not in T["explicar"].get(c, {})]
faltam += ["recomendações %s" % cn for cn in ("Todos", "Google", "Meta", "TikTok") if cn not in T["recomendacoesAssets"]]
if faltam:
    erros.append("textos faltando: " + ", ".join(faltam))

if erros:
    print("\n".join(erros))
    raise SystemExit("CONFERÊNCIA DOS TEXTOS FALHOU: %d erros" % len(erros))
print("OK: %d blocos de texto, %d números citados, todos conferidos contra data/dados.js; selos, afirmações e tamanhos batem." % (len(blocos), citados))
