#!/usr/bin/env python3
"""Conferência dos textos da IA (etapa 7): data/textos-ia.js contra data/dados.js.

Como rodar:  python3 scripts/conferir_textos_ia.py

Para cada bloco de texto (cada achado do Diagnóstico, cada Explicar), o script recalcula
direto dos dados os números que o texto pode citar, formatados como a página mostra
(pt-BR, mesmas casas decimais). Depois lê todos os números escritos no texto e exige
que cada um esteja nessa lista. Um número digitado à mão, ou que mudou porque os dados
foram regerados, faz a conferência falhar. Também confere as afirmações lógicas
(selo de cada campanha, "a única acima de 1,0", "o menor CPI" etc.).
"""
import json
import os
import re
from collections import defaultdict

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ler_json_js(nome):
    txt = open(os.path.join(RAIZ, "data", nome), encoding="utf-8").read()
    return json.loads(txt[txt.index("{"): txt.rindex("}") + 1])


D = ler_json_js("dados.js")
T = ler_json_js("textos-ia.js")

C = {c: i for i, c in enumerate(D["campos"])}
N = len(D["periodo"]["dias"])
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
FAIXA_CPI = {"TikTok": {"Android": (4, 6), "iOS": (11, 14)}}


def selo(pc):
    return "Escalar" if pc > 1.5 else "Otimizar" if pc >= 1.0 else "Pausar"


# ---------------------------------------------------------------------------
# Somas (uma passada; por dia e por campanha, e por criativo)
# ---------------------------------------------------------------------------
M = ["investimento", "impressoes", "cliques", "instalacoes", "contas", "depositos", "pltv"]
por_camp = defaultdict(lambda: defaultdict(lambda: defaultdict(int)))   # [campanha][dia][métrica]
por_cri = defaultdict(lambda: defaultdict(lambda: defaultdict(int)))    # [criativo][dia][métrica]
for ln in D["linhas"]:
    u = unid[ln[1]]
    cid = grupo[u["grupo"]]["campanha"]
    for m in M:
        por_camp[cid][ln[0]][m] += ln[C[m]]
    if u["tipo"] == "anuncio":
        k = re.sub(r"^c\d+g\d+", "", u["id"])
        for m in M:
            por_cri[k][ln[0]][m] += ln[C[m]]
        por_cri[k][ln[0]]["freqImp"] += ln[C["frequencia"]] * ln[C["impressoes"]]


def tot(fonte, ids, a, b):
    s = defaultdict(int)
    for i in ids:
        for t in range(a, b):
            for m, v in fonte[i][t].items():
                s[m] += v
    inv = s["investimento"] / 100
    r = dict(s)
    if not s["investimento"]:
        return r                      # sem gasto na janela (ex.: criativo já pausado)
    r.update(inv=inv, cac=inv / s["contas"] if s["contas"] else None, cpi=inv / s["instalacoes"],
             ic=s["contas"] / s["instalacoes"], at=s["depositos"] / s["contas"] if s["contas"] else None,
             pc=s["pltv"] / s["investimento"], pltvc=s["pltv"] / 100 / s["contas"] if s["contas"] else None,
             cd=inv / s["depositos"] if s["depositos"] else None, ctr=s["cliques"] / s["impressoes"],
             freq=s["freqImp"] / s["impressoes"] / 100 if s.get("freqImp") else None)
    return r


def camps(canal=None, sistema=None, objetivo=None):
    return [c["id"] for c in D["campanhas"] if (canal is None or c["canal"] == canal)
            and (sistema is None or c["sistema"] == sistema) and (objetivo is None or c["objetivo"] == objetivo)]


def per(P):           # janela da página: os últimos P dias, e o período anterior de mesmo tamanho
    return (N - P, N), (N - 2 * P, N - P)


def T_(ids, P, ant=False):
    a, b = per(P)[1 if ant else 0]
    return tot(por_camp, ids, a, b)


# ---------------------------------------------------------------------------
# Formatação igual à da página (comum.js)
# ---------------------------------------------------------------------------
def br(v, d=0):
    # toLocaleString do navegador arredonda "meio para cima"; aqui também
    from decimal import Decimal, ROUND_HALF_UP
    q = Decimal(repr(v)).quantize(Decimal(1) / (Decimal(10) ** d) if d else Decimal(1), rounding=ROUND_HALF_UP)
    s = "{:,.{}f}".format(q, d)
    return s.replace(",", "X").replace(".", ",").replace("X", ".")


def pct(v, d=1):
    return br(v * 100, d)


def dist(v, ref):     # distância em % (só o número, sem sinal), como I.distancia
    return br(abs(v / ref - 1) * 100, 1)


def var(v, ant):      # variação contra o período anterior, como I.variacaoTxt
    return br(abs(v / ant - 1) * 100, 1)


def mil(v):           # como I.mil (só a parte numérica)
    return br(v / 1e3, 1) if abs(v) >= 1e3 else br(v)


# ---------------------------------------------------------------------------
# Números permitidos por bloco + afirmações lógicas
# ---------------------------------------------------------------------------
erros = []


def checa(cond, msg):
    if not cond:
        erros.append(msg)


tk = camps("TikTok")
TK, TKa = T_(tk, J), T_(tk, J, True)
TOT = T_([c["id"] for c in D["campanhas"]], J)
G, ME = T_(camps("Google"), J), T_(camps("Meta"), J)
cc = {cid: T_([cid], J) for cid in camp}
ccA = {cid: T_([cid], J, True) for cid in camp}
meta_contas_tk = 40000 * (PART["TikTok"] * 1e6 / REF_CANAL["TikTok"]) / sum(PART[k] * 1e6 / REF_CANAL[k] for k in PART)

# criativos do TikTok no período (para a frase do criativo cansado e dos criadores)
a30, b30 = per(J)[0]
cri_tk = {k: tot(por_cri, [k], a30, b30) for k in cri if cri[k]["canal"] == "TikTok" and k in por_cri}
cri_tk = {k: v for k, v in cri_tk.items() if v.get("investimento")}
t1 = cri_tk["t1"]
t1_7 = tot(por_cri, ["t1"], N - 7, N)                 # regra do cansado: últimos 7 dias da base
t1_7a = tot(por_cri, ["t1"], N - 7 - 28, N - 28)      # contra os 7 dias de 4 semanas antes

# --- afirmações lógicas (o que o texto diz em palavras) ---
checa(TK["cpi"] < G["cpi"] and TK["cpi"] < ME["cpi"], "TikTok não tem o menor CPI")
for cid, s in (("c12", "Pausar"), ("c13", "Pausar"), ("c14", "Otimizar"), ("c15", "Pausar"), ("c01", "Escalar"), ("c03", "Escalar")):
    checa(selo(cc[cid]["pc"]) == s, "selo de %s em 30 dias não é %s" % (cid, s))
checa([c for c in tk if cc[c]["pc"] >= 1.0] == ["c14"], "c14 não é a única campanha do TikTok acima de 1,0")
checa(TK["pc"] < 1.0, "TikTok não está abaixo de 1,0")
checa(TK["pltvc"] < G["pltvc"] and TK["pltvc"] < ME["pltvc"], "pLTV por conta do TikTok não é o menor")
checa(TK["inv"] / TOT["inv"] > PART["TikTok"], "TikTok não está acima dos 20% do plano")
checa(sorted(k for k, v in cri_tk.items() if v["pc"] >= 1.0) == ["t2", "t4", "t5"], "criadores não são os únicos criativos do TikTok acima de 1,0")
checa(all(cri[k]["formato"] == "Criador" for k in ("t2", "t4", "t5")), "t2, t4 e t5 não são todos de criador")
checa(t1_7["freq"] > 3.5 and t1_7["ctr"] < 0.7 * t1_7a["ctr"], "t1 não está cansado pela regra")
checa(T_(["c13"], 90)["pc"] < 1 and T_(["c15"], 90)["pc"] < 1, "campanhas iOS do TikTok não estão abaixo de 1,0 em 90 dias")
checa(cc["c15"]["pltvc"] == max(cc[c]["pltvc"] for c in tk), "c15 não tem o maior pLTV por conta do TikTok")
checa(cc["c14"]["cac"] > ccA["c14"]["cac"], "CAC da c14 não subiu")

ios, andr = T_(camps("TikTok", "iOS"), J), T_(camps("TikTok", "Android"), J)
iosA = T_(camps("TikTok", "iOS"), J, True)
checa(TK["cd"] < REF_CANAL["TikTok"] / ATIV_REF["TikTok"], "custo por 1º depósito do TikTok não está abaixo da referência")

# --- números permitidos por bloco ---
PERMITIDOS = {
    "diagnostico.TikTok|Todos.0": [
        br(TK["cpi"], 2), br(G["cpi"], 2), br(ME["cpi"], 2), pct(TK["ic"]), pct(G["ic"]), pct(ME["ic"]),
        pct(TK["inv"] / TOT["inv"]), pct(TK["contas"] / TOT["contas"]), br(TK["pc"], 2), br(1 - TK["pc"], 2),
        br(1.25 - TK["pc"], 2), br(cc["c14"]["pc"], 2), "1,0", "1,25", "30"],
    "diagnostico.TikTok|Todos.1": [
        br(TK["contas"]), dist(TK["contas"], meta_contas_tk * J / 30), mil(meta_contas_tk * J / 30), br(TK["cd"], 2),
        dist(TK["cd"], REF_CANAL["TikTok"] / ATIV_REF["TikTok"]), br(REF_CANAL["TikTok"] / ATIV_REF["TikTok"], 2),
        br(REF_CANAL["TikTok"]), br(TK["pltvc"], 2), br(G["pltvc"], 2), br(ME["pltvc"], 2), pct(TK["at"]), pct(G["at"]),
        "1", "1,0"],
    "diagnostico.TikTok|Todos.2": [
        br(TK["cac"], 2), var(TK["cac"], TKa["cac"]), "30", mil(t1["inv"]), pct(t1["inv"] / TK["inv"]),
        br(t1_7["freq"], 1), pct(t1_7["ctr"], 2), pct(t1_7a["ctr"], 2), "4", br(t1["cac"], 2), br(t1["pc"], 2),
        br(cri_tk["t4"]["pc"], 2), br(cri_tk["t2"]["pc"], 2), br(cri_tk["t5"]["pc"], 2), "3"],
    "diagnostico.TikTok|Todos.3": [
        var(TK["pc"], TKa["pc"]), "30", "90", br(T_(tk, 90)["pc"], 2), var(T_(tk, 90)["pc"], T_(tk, 90, True)["pc"]),
        pct(TK["inv"] / TOT["inv"]), "20", "1,0"],
    "diagnostico.TikTok|iOS.0": [
        br(ios["pltvc"], 2), var(ios["pltvc"], andr["pltvc"]), br(andr["pltvc"], 2), br(ios["cac"], 2),
        br(ios["cac"] / andr["cac"], 1), br(andr["cac"], 2), br(ios["pc"], 2), br(cc["c13"]["pc"], 2), br(cc["c15"]["pc"], 2),
        mil(ios["inv"]), "30", pct(ios["inv"] / TK["inv"]), br(cc["c02"]["pc"], 2), br(cc["c04"]["pc"], 2)],
    "diagnostico.TikTok|iOS.1": [
        str(SKAN), "90", br(T_(["c13"], 90)["pc"], 2), br(T_(["c15"], 90)["pc"], 2), "1,0", br(ios["cpi"], 2),
        br(abs(ios["cpi"] / FAIXA_CPI["TikTok"]["iOS"][1] - 1) * 100, 1), br(FAIXA_CPI["TikTok"]["iOS"][1]),
        var(ios["cpi"], iosA["cpi"]), "30"],
    "diagnostico.TikTok|Android.0": [
        br(cc["c12"]["cac"], 2), br(cc["c14"]["cac"], 2), br(cc["c12"]["pc"], 2), br(cc["c14"]["pc"], 2),
        pct(cc["c14"]["ic"]), pct(cc["c12"]["ic"]), br(cc["c14"]["pltvc"], 2), br(cc["c12"]["pltvc"], 2), mil(cc["c12"]["inv"]), "30"],
    "diagnostico.TikTok|Android.1": [
        var(cc["c14"]["cac"], ccA["c14"]["cac"]), "30", br(ccA["c14"]["cac"], 2), br(cc["c14"]["cac"], 2),
        br(cc["c14"]["pc"], 2), br(cc["c14"]["pc"] - 1, 2), "20", "1,0"],
}

# Explicar: por campanha e período
for cid in tk:
    for P in (7, 30, 90):
        t = T_([cid], P)
        ok = [br(t["pc"], 2), "1,0", "1,5", br(t["cac"], 2), dist(t["cac"], REF_CAC[cid]), br(REF_CAC[cid], 2),
              br(t["pltvc"], 2), pct(t["ic"]), br(P), "30", "90", str(SKAN)]
        if P == 7:   # os textos de 7 dias citam os resultados de 30 e 90 dias
            ok += [br(T_([cid], 30)["pc"], 2), br(T_([cid], 90)["pc"], 2)]
        if P == 90:
            ok += [br(T_([cid], 30)["pc"], 2)]
        if cid == "c13" and P == 30:
            ok += [br(cc["c13"]["cac"] / cc["c12"]["cac"], 1), br(cc["c12"]["cac"], 2)]
        if cid == "c14" and P == 30:
            ok += [br(t["pc"] - 1, 2)]
        if cid == "c15" and P == 30:
            ok += [br(t["pc"] * 100)]
        PERMITIDOS["explicar.%s.%d" % (cid, P)] = ok
        txt = T["explicar"].get(cid, {}).get(str(P))
        if txt:
            checa(txt.startswith(selo(t["pc"])), "explicar %s %d dias: começa com outro selo (o da regra é %s)" % (cid, P, selo(t["pc"])))

# ---------------------------------------------------------------------------
# Leitura dos textos: cada número escrito tem de estar na lista do bloco
# ---------------------------------------------------------------------------
NUM = re.compile(r"\d[\d.]*(?:,\d+)?")
blocos = {}
for chave, itens in T["diagnostico"].items():
    for i, it in enumerate(itens):
        blocos["diagnostico.%s.%d" % (chave, i)] = it["titulo"] + " " + it["fato"] + " " + it["acao"]
for cid, ps in T["explicar"].items():
    for P, txt in ps.items():
        blocos["explicar.%s.%s" % (cid, P)] = txt
for canal, itens in T.get("recomendacoesAssets", {}).items():
    for i, it in enumerate(itens):
        blocos["recomendacoesAssets.%s.%d" % (canal, i)] = it["titulo"] + " " + it["fato"] + " " + it["acao"]

citados = 0
for chave, txt in blocos.items():
    if chave not in PERMITIDOS:
        erros.append("%s: bloco sem conferência no script" % chave)
        continue
    ok = set(PERMITIDOS[chave])
    for n in NUM.findall(txt):
        n = n.rstrip(".")
        citados += 1
        if n not in ok:
            erros.append("%s: número %s não confere (permitidos: %s)" % (chave, n, ", ".join(sorted(ok))))

erros = [e for e in erros if e]
if erros:
    print("\n".join(erros))
    raise SystemExit("CONFERÊNCIA DOS TEXTOS FALHOU: %d erros" % len(erros))
print("OK: %d blocos de texto, %d números citados, todos conferidos contra data/dados.js; selos e afirmações batem." % (len(blocos), citados))
