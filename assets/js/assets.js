// Aba Assets ("mesa de trabalho"): quais criativos funcionam, quais cansaram e o que produzir a seguir.
// Todo número vem de data/dados.js e toda regra (cansado, fraco, concentração, novo) de assets/js/regras.js.
// Google: palavras-chave do Search (MMP) e recursos de App/PMax com os números do Google Ads (o MMP não abre o Google por recurso).
window.IPE_ASSETS = (function () {
  var I = window.IPE;
  var D = I.D, R = I.R, RC = R.criativos, N = I.N, C = I.COR;
  var br = I.br, brl = I.brl, brl2 = I.brl2, pct = I.pct, tag = I.tag, delta = I.delta;
  var TIPOS = ['Todos', 'Instalação', 'Conta aberta', 'Web-to-app'];
  var estado = { canal: 'Todos', tipo: 'Todos', campanha: 'Todas', formato: 'Todos', tema: 'Todos', vista: 'tabela', grupo: 'formato', sel: null, ret: null };
  var NEUTRO = '#7F93A8';

  function $(id) { return document.getElementById(id); }
  function doCanal(cn) { return (cn === 'Meta' ? 'da ' : 'do ') + cn; }
  function diasTxt(cr) {   // no ar desde antes do início da base = "180+"; pausado = dias até a pausa
    if (cr.fimIdx !== null) return String(cr.fimIdx - cr.ini + 1);
    return cr.ini === 0 ? N + '+' : String(N - cr.ini);
  }
  function curto(t, n) { t = t.replace(/"/g, ''); if (t.length <= n) return t; var c = t.slice(0, n); return c.slice(0, c.lastIndexOf(' ')) + '…'; }
  // ícones de canal e formato, com dica (data-dica) mostrada ao passar o mouse
  var INI = { Google: 'G', Meta: 'M', TikTok: 'T' };
  var FMT = {
    'Vídeo': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
    'Estático': '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/>',
    'Carrossel': '<rect x="7" y="5" width="10" height="14" rx="1.5"/><path d="M4 7v10M20 7v10"/>',
    'Vídeo UGC': '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><circle cx="12" cy="10" r="2.2"/><path d="M8.5 17a3.5 3.5 0 0 1 7 0"/>',
    'Criador': '<circle cx="10" cy="8" r="3.2"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0"/><path d="m18.5 3 .8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z"/>'
  };
  var DICA_FMT = { 'Vídeo': 'Vídeo', 'Estático': 'Estático (imagem)', 'Carrossel': 'Carrossel', 'Vídeo UGC': 'Vídeo UGC (gravado por cliente, estilo caseiro)', 'Criador': 'Criador de conteúdo (influenciador)' };
  function icoCanal(cn) { return '<span class="ic-canal ' + cn + '" data-dica="Canal: ' + cn + '" aria-label="Canal: ' + cn + '" role="img">' + INI[cn] + '</span>'; }
  function icoFormato(f) {
    return '<span class="ic-fmt" data-dica="Formato: ' + esc(DICA_FMT[f] || f) + '" aria-label="Formato: ' + esc(f) + '" role="img"><svg viewBox="0 0 24 24" aria-hidden="true">' + (FMT[f] || FMT['Estático']) + '</svg></span>';
  }
  // ---------- miniatura ilustrativa ("mini anúncio"): cores da marca, frase principal e ícone do formato ----------
  // Nada de imagem real: é um desenho em HTML/SVG. Vertical (9:16) para vídeo, UGC e criador; quadrado para
  // estático; cartas empilhadas para carrossel. Tamanho "p" (tabela, só formas) ou "m" (cartões, com a frase).
  var FLOR = '<svg viewBox="0 0 44 44" aria-hidden="true"><g fill="#F2B705"><circle cx="22" cy="13" r="6"/><circle cx="30.5" cy="19.5" r="6"/><circle cx="27.3" cy="29.5" r="6"/><circle cx="16.7" cy="29.5" r="6"/><circle cx="13.5" cy="19.5" r="6"/></g><circle cx="22" cy="22" r="3.5" fill="#1F2933"/></svg>';
  function forma(f) { return f === 'Estático' ? 'quad' : f === 'Carrossel' ? 'carr' : 'vert'; }
  function mini(cr, tam) {
    var f = cr.formato, extra = '';
    if (f === 'Vídeo') extra = '<span class="mn-play"></span>';
    if (f === 'Vídeo UGC') extra = '<span class="mn-avatar"></span><span class="mn-play"></span>';
    if (f === 'Criador') extra = '<span class="mn-avatar mn-criador">@</span><span class="mn-play"></span>';
    if (f === 'Carrossel') extra = '<span class="mn-pontos"><i></i><i></i><i></i></span>';
    var frase = tam === 'm' ? '<span class="mn-frase">' + esc(cr.nome.replace(/"/g, '')) + '</span>' : '<span class="mn-linhas"><i></i><i></i></span>';
    return '<span class="mini-ad mn-' + tam + ' mn-' + forma(f) + '" data-dica="' + esc('Miniatura ilustrativa · ' + cr.nome.replace(/"/g, '') + ' · ' + f) + '" aria-hidden="true">' +
      '<span class="mn-corpo"><span class="mn-flor">' + FLOR + '</span>' + frase + extra + '<span class="mn-cta">' + (tam === 'm' ? 'Abrir conta' : '') + '</span></span></span>';
  }
  // variação contra o período anterior, compacta (sem "vs. anterior"); menorMelhor para custos
  function dCel(v, vA, menorMelhor) {
    if (!(vA > 0) || !(v > 0)) return '<span class="muted" title="Sem dado no período anterior">novo</span>';
    var x = (v / vA - 1) * 100, bom = menorMelhor ? x <= 0 : x >= 0;
    return '<span class="dv ' + (Math.abs(x) < 0.05 ? 'neu' : bom ? 'up' : 'dn') + '">' + I.variacaoTxt(x) + '</span>';
  }
  function icones(cr) { return '<span class="icos">' + icoCanal(cr.canal) + icoFormato(cr.formato) + '</span>'; }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- cadastro ----------
  var ci = {}; D.campos.forEach(function (c, i) { ci[c] = i; });
  var grupoPorId = {}; D.grupos.forEach(function (g) { grupoPorId[g.id] = g; });
  var campPorId = {}; D.campanhas.forEach(function (c) { campPorId[c.id] = c; });
  var criPorId = {}; D.criativos.forEach(function (c) { criPorId[c.id] = c; });
  var idxDia = {}; D.periodo.dias.forEach(function (d, i) { idxDia[d] = i; });
  D.criativos.forEach(function (c) { c.ini = idxDia[c.estreia]; c.fimIdx = c.fim ? idxDia[c.fim] : null; });
  var FORMATOS = ['Todos'].concat(uniq(D.criativos.map(function (c) { return c.formato; })));
  var TEMAS = ['Todos'].concat(uniq(D.criativos.map(function (c) { return c.tema; })));
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }).sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); }); }

  // ---------- agregação por unidade (anúncio num grupo, ou palavra-chave), uma passada ----------
  var MET = ['investimento', 'impressoes', 'cliques', 'instalacoes', 'contas', 'depositos', 'pltv', 'video3s', 'video25', 'video50', 'video75', 'video100'];
  var DIN = { investimento: 1, pltv: 1 };
  var porU = {};   // índice da unidade -> métrica -> Float64Array(N)
  D.linhas.forEach(function (l) {
    var ui = l[ci.unidade], u = D.unidades[ui];
    if (u.tipo !== 'anuncio' && u.tipo !== 'palavra') return;
    var a = porU[ui];
    if (!a) { a = porU[ui] = {}; MET.concat(['fi']).forEach(function (m) { a[m] = new Float64Array(N); }); }
    var d = l[ci.dia];
    MET.forEach(function (m) { a[m][d] += l[ci[m]] / (DIN[m] ? 100 : 1); });
    a.fi[d] += l[ci.frequencia] / 100 * l[ci.impressoes];   // frequência ponderada pelas impressões
  });
  var UNI = D.unidades.map(function (u, i) {
    var g = grupoPorId[u.grupo]; return { i: i, u: u, g: g, c: campPorId[g.campanha] };
  });
  var ANUNCIOS = UNI.filter(function (x) { return x.u.tipo === 'anuncio' && porU[x.i]; });

  function soma(lista, m, a, b) {
    var t = 0;
    lista.forEach(function (x) { var s = porU[x.i][m]; for (var d = Math.max(0, a); d < b; d++) t += s[d]; });
    return t;
  }
  function serie(lista, m) {
    var r = new Float64Array(N);
    lista.forEach(function (x) { var s = porU[x.i][m]; for (var d = 0; d < N; d++) r[d] += s[d]; });
    return r;
  }
  function totais(lista, a, b) {
    var t = {};
    MET.concat(['fi']).forEach(function (m) { t[m] = soma(lista, m, a, b); });
    t.ctr = t.cliques / t.impressoes;
    t.hook = t.video3s / t.impressoes;
    t.ret100 = t.video100 / t.video3s;
    t.freq = t.fi / t.impressoes;
    t.cpi = t.investimento / t.instalacoes;
    t.instConta = t.contas / t.instalacoes;
    t.cac = t.investimento / t.contas;
    t.pltvCac = t.pltv / t.investimento;
    // referência de CAC: média das referências das campanhas onde rodou, ponderada pela verba (verba ÷ contas esperadas)
    var esp = 0;
    lista.forEach(function (x) { esp += soma([x], 'investimento', a, b) / R.cacReferenciaCampanha[x.c.id]; });
    t.cacRef = esp > 0 ? t.investimento / esp : null;
    t.cacIdx = t.cacRef ? t.cac / t.cacRef * 100 : null;
    return t;
  }

  // ---------- seleção ----------
  function campOk(c) {
    return (estado.canal === 'Todos' || c.canal === estado.canal) && (estado.tipo === 'Todos' || c.objetivo === estado.tipo) &&
      (estado.campanha === 'Todas' || c.id === estado.campanha);
  }
  function criOk(cr) {
    return (estado.formato === 'Todos' || cr.formato === estado.formato) && (estado.tema === 'Todos' || cr.tema === estado.tema);
  }
  function unidadesSel() { return ANUNCIOS.filter(function (x) { return campOk(x.c) && criOk(criPorId[x.u.criativo]); }); }

  // médias do canal no período (todos os criativos do canal, sem filtros): base da regra "fraco"
  function mediasCanal(a, b) {
    var m = {};
    ['Meta', 'TikTok'].forEach(function (cn) {
      var l = ANUNCIOS.filter(function (x) { return x.c.canal === cn; });
      var v = l.filter(function (x) { return criPorId[x.u.criativo].video; });
      m[cn] = { ctr: soma(l, 'cliques', a, b) / soma(l, 'impressoes', a, b), hook: soma(v, 'video3s', a, b) / soma(v, 'impressoes', a, b) };
    });
    return m;
  }

  // regra do cansado: últimos 7 dias contra os 7 dias de 4 semanas antes (fixo)
  function cansaco(lista, fimJ) {
    var J = RC.cansado.janela, fimA = fimJ - RC.cansado.distancia;
    if (fimA - J < 0) return null;
    var imp = soma(lista, 'impressoes', fimJ - J, fimJ), impA = soma(lista, 'impressoes', fimA - J, fimA);
    if (!(imp > 0) || !(impA > 0)) return null;
    var ctr = soma(lista, 'cliques', fimJ - J, fimJ) / imp, ctrA = soma(lista, 'cliques', fimA - J, fimA) / impA;
    var freq = soma(lista, 'fi', fimJ - J, fimJ) / imp, queda = 1 - ctr / ctrA;
    return { ctr: ctr, ctrA: ctrA, freq: freq, queda: queda, ok: freq > RC.cansado.freqAcima && queda > RC.cansado.quedaCtr };
  }

  // linhas por criativo (soma das unidades selecionadas do criativo)
  function porCriativo(sel, a, b) {
    var med = mediasCanal(a, b), mapa = {};
    sel.forEach(function (x) { (mapa[x.u.criativo] = mapa[x.u.criativo] || []).push(x); });
    var linhas = Object.keys(mapa).map(function (id) {
      var cr = criPorId[id], lista = mapa[id], t = totais(lista, a, b), m = med[cr.canal];
      var dias = (cr.fimIdx !== null ? cr.fimIdx + 1 : N) - cr.ini, cans = cr.fimIdx !== null ? null : cansaco(lista, N);
      var fCtr = t.ctr <= m.ctr * (1 - RC.fraco.abaixoDaMedia), fHook = cr.video && t.hook <= m.hook * (1 - RC.fraco.abaixoDaMedia);
      var status = cr.fimIdx !== null ? 'Pausado' : cans && cans.ok ? 'Cansado' : (fCtr || fHook) ? 'Fraco' : dias <= RC.novoDias ? 'Novo' : 'Ativo';
      var tA = totais(lista, a - (b - a), a);   // período anterior, de mesmo tamanho
      return { id: id, cr: cr, lista: lista, t: t, tA: tA, dias: dias, cans: cans, fCtr: fCtr, fHook: fHook, med: m, status: status };
    }).filter(function (l) { return l.t.investimento > 0; });
    var tot = linhas.reduce(function (s, l) { return s + l.t.investimento; }, 0);
    linhas.forEach(function (l) { l.parte = l.t.investimento / tot; });
    return linhas.sort(function (x, y) { return y.t.investimento - x.t.investimento; });
  }

  // ---------- filtros ----------
  function opcoes(id, lista, atual, rotulo) {
    $(id).innerHTML = lista.map(function (v) {
      var val = typeof v === 'string' ? v : v.v, txt = typeof v === 'string' ? v : v.t;
      return '<option value="' + esc(val) + '"' + (val === atual ? ' selected' : '') + '>' + esc(rotulo && val === lista[0] ? rotulo : txt) + '</option>';
    }).join('');
  }
  function listaCampanhas() {
    var cs = D.campanhas.filter(function (c) {
      return (estado.canal === 'Todos' || c.canal === estado.canal) && (estado.tipo === 'Todos' || c.objetivo === estado.tipo);
    });
    if (estado.campanha !== 'Todas' && !cs.some(function (c) { return c.id === estado.campanha; })) estado.campanha = 'Todas';
    opcoes('aCamp', ['Todas'].concat(cs.map(function (c) { return { v: c.id, t: c.canal + ' · ' + c.nome + ' · ' + c.sistema }; })), estado.campanha);
  }

  // ---------- indicadores ----------
  function cartao(k) {
    var m = k.tag ? tag(k.tag) : (k.nota ? '<span class="sem-meta">' + k.nota + '</span>' : '');
    return '<article class="kpi"><span class="lb">' + k.lb + '</span><span class="v">' + k.v + '</span><span class="m">' + m + '</span>' + (k.d || '<span class="dl"></span>') + '</article>';
  }
  function kpis(L, sel, a, b, antA) {
    var tot = L.reduce(function (s, l) { return s + l.t.investimento; }, 0);
    var top3 = L.slice(0, 3).reduce(function (s, l) { return s + l.t.investimento; }, 0);
    var novos = L.filter(function (l) { return l.dias <= RC.novoDias; });
    var vNovos = novos.reduce(function (s, l) { return s + l.t.investimento; }, 0);
    var cans = L.filter(function (l) { return l.status === 'Cansado'; });
    var T = totais(sel, a, b), A = totais(sel, antA, a);
    var vid = sel.filter(function (x) { return criPorId[x.u.criativo].video; });
    var hk = soma(vid, 'video3s', a, b) / soma(vid, 'impressoes', a, b), hkA = soma(vid, 'video3s', antA, a) / soma(vid, 'impressoes', antA, a);
    var ks = [
      { lb: 'Criativos ativos', v: br(L.length), nota: 'com verba no período' },
      { lb: '% da verba nos 3 maiores', v: pct(top3 / tot), nota: L.slice(0, 3).map(function (l) { return esc(l.cr.nome.replace(/"/g, '')); }).join(' · ') },
      { lb: 'Novos em 4 semanas', v: br(novos.length), nota: pct(vNovos / tot) + ' da verba em teste' },
      { lb: 'Cansados', v: br(cans.length), nota: cans.length ? cans.map(function (l) { return esc(l.cr.nome); }).join(' · ') : 'nenhum nos últimos 7 dias' },
      { lb: 'CTR médio', v: pct(T.ctr, 2), d: delta(T.ctr, A.ctr) },
      { lb: 'Hook rate médio', v: vid.length ? pct(hk) : '—', nota: 'visualizações de 3 s ÷ impressões, só vídeos', d: vid.length && hkA > 0 ? delta(hk, hkA) : null }
    ];
    $('aKpis').innerHTML = ks.map(cartao).join('');
  }

  // ---------- alertas por regra ----------
  function alertas(L, sel, a, b) {
    var itens = [];
    L.filter(function (l) { return l.status === 'Cansado'; }).forEach(function (l) {
      var c = l.cans;
      itens.push({ cls: 'bad', tipo: 'Cansado', id: l.id, txt: '<b>' + esc(l.cr.nome) + '</b> (' + l.cr.canal + ') · frequência ' + br(c.freq, 1) + ' nos últimos 7 dias (regra: acima de ' + br(RC.cansado.freqAcima, 1) + ') · CTR ' + pct(c.ctr, 2) + ' contra ' + pct(c.ctrA, 2) + ' 4 semanas antes, ' + br(c.queda * 100, 1) + '% de queda (regra: mais de ' + br(RC.cansado.quedaCtr * 100, 0) + '%)' });
    });
    L.filter(function (l) { return l.fCtr || l.fHook; }).forEach(function (l) {
      var p = [], m = l.med;
      if (l.fCtr) p.push('CTR ' + pct(l.t.ctr, 2) + ', ' + br((1 - l.t.ctr / m.ctr) * 100, 1) + '% abaixo da média ' + doCanal(l.cr.canal) + ' (' + pct(m.ctr, 2) + ')');
      if (l.fHook) p.push('hook ' + pct(l.t.hook) + ', ' + br((1 - l.t.hook / m.hook) * 100, 1) + '% abaixo da média (' + pct(m.hook) + ')');
      itens.push({ cls: 'warn', tipo: 'Fraco', id: l.id, txt: '<b>' + esc(l.cr.nome) + '</b> (' + l.cr.canal + ', ' + pct(l.parte) + ' da verba da seleção) · ' + p.join(' · ') });
    });
    // concentração: parte do criativo na verba do grupo (todos os anúncios do grupo, no período)
    var grupos = {};
    sel.forEach(function (x) { grupos[x.g.id] = true; });
    var conc = {};
    Object.keys(grupos).forEach(function (gid) {
      var todos = ANUNCIOS.filter(function (x) { return x.g.id === gid; }), totG = soma(todos, 'investimento', a, b);
      sel.filter(function (x) { return x.g.id === gid; }).forEach(function (x) {
        var p = soma([x], 'investimento', a, b) / totG;
        if (p > RC.concentracao.acimaDoGrupo) (conc[x.u.criativo] = conc[x.u.criativo] || []).push({ g: x.g, c: x.c, p: p });
      });
    });
    Object.keys(conc).forEach(function (id) {
      var l = conc[id], ps = l.map(function (z) { return z.p; }), mn = Math.min.apply(null, ps), mx = Math.max.apply(null, ps);
      var nomesG = uniq(l.map(function (z) { return z.g.nome; })).join(', ');
      itens.push({ cls: 'warn', tipo: 'Concentração', id: id, txt: '<b>' + esc(criPorId[id].nome) + '</b> (' + criPorId[id].canal + ') · ' +
        (l.length > 1 ? 'de ' + pct(mn) + ' a ' + pct(mx) : pct(mn)) + ' da verba do grupo "' + esc(nomesG) + '" em ' + l.length + (l.length > 1 ? ' campanhas' : ' campanha') + ' (regra: mais de ' + pct(RC.concentracao.acimaDoGrupo, 0) + ')' });
    });
    var ICO = { Cansado: 'alta', Fraco: 'barras', 'Concentração': 'painel' };
    $('aAlertas').innerHTML = itens.length ? itens.map(function (it) {
      return '<button type="button" class="alerta" data-id="' + it.id + '"><span class="st st-' + (it.tipo === 'Cansado' ? 'cansado' : it.tipo === 'Fraco' ? 'fraco' : 'conc') + '">' + it.tipo + '</span><span class="tx">' + it.txt + '</span></button>';
    }).join('') : '<p class="vazio-txt">Nenhum alerta na seleção.</p>';
    $('aNotaAlertas').textContent = 'Cansado: últimos 7 dias contra os 7 dias de 4 semanas antes (fixo, não segue o período) · fraco: CTR ou hook ' + pct(RC.fraco.abaixoDaMedia, 0) + ' ou mais abaixo da média do canal no período · concentração: mais de ' + pct(RC.concentracao.acimaDoGrupo, 0) + ' da verba do grupo no período · clique para ver o ciclo de vida';
  }

  // ---------- matriz de decisão: CTR x pLTV/CAC ----------
  // Linhas no CTR médio da seleção e no pLTV/CAC 1,0 (abaixo disso o criativo não se paga em 180 dias).
  // Os nomes dos quadrantes evitam Escalar/Otimizar/Pausar: os selos são das campanhas, por regra fixa.
  function matriz(L, sel, a, b) {
    var T = totais(sel, a, b), ctrM = T.ctr * 100, CORTE = 1;
    var dados = L.filter(function (l) { return l.t.investimento > 0 && isFinite(l.t.pltvCac); }).map(function (l) {
      return { value: [+(l.t.ctr * 100).toFixed(3), +l.t.pltvCac.toFixed(3), l.t.investimento], l: l, itemStyle: { color: C[l.cr.canal], opacity: 0.78, borderColor: '#111519', borderWidth: 1 } };
    });
    var xs = dados.map(function (d) { return d.value[0]; }), ys = dados.map(function (d) { return d.value[1]; });
    var PX = 0.3, xMin = Math.max(0, Math.floor(Math.min.apply(null, xs) / PX - 0.3) * PX), xMax = Math.ceil(Math.max.apply(null, xs) / PX + 0.3) * PX;
    xMin = +xMin.toFixed(1); xMax = +xMax.toFixed(1);
    var PY = 0.25, yMin = Math.max(0, Math.floor(Math.min.apply(null, ys.concat([CORTE])) / PY - 0.4) * PY), yMax = Math.ceil(Math.max.apply(null, ys.concat([CORTE])) / PY + 0.4) * PY;
    var maxInv = Math.max.apply(null, dados.map(function (d) { return d.value[2]; }));
    var fonte = { color: C.mudo, fontFamily: 'IBM Plex Sans' };
    var top = dados.slice().sort(function (p, q) { return q.value[2] - p.value[2]; }).slice(0, 6).map(function (d) { return d.l.id; });
    function area(x0, y0, x1, y1, nome, pos) {
      return [{ name: nome, xAxis: x0, yAxis: y0, label: { position: pos } }, { xAxis: x1, yAxis: y1 }];
    }
    var gm = I.grafico('gMatriz', 'Matriz de decisão: CTR contra pLTV/CAC; bolha = verba, cor = canal');
    if (!gm.__clique) { gm.__clique = true; gm.on('click', function (p) { if (p.data && p.data.l) escolher(p.data.l.id); }); }
    gm.setOption({
      grid: { left: 56, right: 24, top: 20, bottom: 48 },
      tooltip: Object.assign({ formatter: function (p) {
        var l = p.data.l; if (!l) return '';
        return '<b>' + esc(l.cr.nome) + '</b><br>' + l.cr.canal + ' · ' + l.cr.formato + ' · ' + l.cr.tema + '<br>CTR ' + pct(l.t.ctr, 2) + ' · pLTV/CAC ' + br(l.t.pltvCac, 2) +
          (l.t.contas > 0 ? ' · CAC ' + brl2(l.t.cac) : '') + '<br>Verba ' + brl(l.t.investimento) + ' (' + pct(l.parte) + ') · ' + l.status;
      } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'value', min: xMin, max: xMax, interval: PX, name: 'CTR (%)', nameLocation: 'middle', nameGap: 28, nameTextStyle: fonte }, I.EIXO, { axisLabel: Object.assign({ formatter: function (v) { return br(v, 1) + '%'; } }, fonte) }),
      yAxis: Object.assign({ type: 'value', min: yMin, max: yMax, interval: PY, name: 'pLTV/CAC (maior é melhor)', nameLocation: 'middle', nameGap: 38, nameTextStyle: fonte }, I.EIXO, { axisLabel: Object.assign({ formatter: function (v) { return br(v, 2); } }, fonte) }),
      series: [{
        type: 'scatter', data: dados,
        symbolSize: function (v) { return 10 + 38 * Math.sqrt(v[2] / maxInv); },
        label: { show: true, position: 'right', distance: 6, color: '#C9D2DC', fontFamily: 'IBM Plex Sans', fontSize: 10.5, formatter: function (p) { return top.indexOf(p.data.l.id) >= 0 ? curto(p.data.l.cr.nome, 24) : ''; } },
        labelLayout: { hideOverlap: true },
        markLine: { silent: true, symbol: 'none', lineStyle: { color: C.mudo, type: 'dashed' }, label: Object.assign({}, fonte, { fontSize: 10.5 }),
          data: [{ xAxis: +ctrM.toFixed(3), label: { formatter: 'CTR médio ' + br(ctrM, 2) + '%', position: 'insideStartTop' } }, { yAxis: CORTE, label: { formatter: 'pLTV/CAC 1,0', position: 'insideEndBottom' } }] },
        markArea: { silent: true, itemStyle: { color: 'rgba(0,0,0,0)' }, label: Object.assign({ fontSize: 11.5, fontWeight: 700, color: '#8FA0B3', padding: 6 }, { fontFamily: 'IBM Plex Sans' }),
          data: [
            area(ctrM, CORTE, xMax, yMax, 'Atrai e se paga', 'insideTopRight'),
            area(xMin, CORTE, ctrM, yMax, 'Se paga, mas atrai pouco: testar ganchos', 'insideTopLeft'),
            area(ctrM, yMin, xMax, CORTE, 'Atrai, mas não se paga: revisar a promessa', 'insideBottomRight'),
            area(xMin, yMin, ctrM, CORTE, 'Não atrai nem se paga', 'insideBottomLeft')
          ] }
      }]
    }, true);
    $('aNotaMatriz').textContent = 'Eixo vertical: pLTV/CAC do criativo (pLTV de 180 dias previsto ÷ investimento nas contas abertas); acima de 1,0 o criativo se paga · linha vertical: CTR médio da seleção · bolha = verba · cor = canal · nomes nos 6 maiores · os selos Escalar/Otimizar/Pausar são das campanhas (regra fixa) e não desta matriz';
  }

  // ---------- criativos: tabela ou cartões ----------
  var ST = { Cansado: 'cansado', Fraco: 'fraco', Novo: 'novo', Ativo: 'ativo', Pausado: 'pausado' };
  function statusHtml(s) { return '<span class="st st-' + ST[s] + '">' + s + '</span>'; }
  function sparkCtr(l, a, b) {
    var cl = serie(l.lista, 'cliques'), im = serie(l.lista, 'impressoes'), v = [];
    for (var d = Math.max(a, l.cr.ini); d < Math.min(b, l.cr.fimIdx !== null ? l.cr.fimIdx + 1 : b); d++) v.push(im[d] > 0 ? cl[d] / im[d] : 0);
    return v.length > 1 ? I.spark(v, l.status === 'Cansado' ? '#FB7185' : NEUTRO, 60, 22) : '';
  }
  function celCac(t, compacto) {
    if (!(t.contas > 0)) return '<span class="n">—</span>';
    var d = I.distancia(t.cac, t.cacRef, brl2(t.cacRef), { menorMelhor: true });
    if (compacto) {   // uma linha: "R$ X ▲ Y%"; a frase completa fica no tooltip
      var x = (t.cac / t.cacRef - 1) * 100, zero = Math.abs(x) < 0.05;
      var frase = zero ? 'Na referência de ' + brl2(t.cacRef) + ' (campanhas onde rodou)' : br(Math.abs(x), 1) + '% ' + (x > 0 ? 'acima' : 'abaixo') + ' da referência de ' + brl2(t.cacRef) + ' (campanhas onde rodou)';
      var forma = zero ? '<circle cx="5" cy="5" r="3"/>' : x > 0 ? '<path d="M5 1.5 9 8.5H1z"/>' : '<path d="M5 8.5 1 1.5h8z"/>';
      return '<span class="cac-1l" title="' + frase + '"><span class="n">' + brl2(t.cac) + '</span> <span class="tag t-' + d.cls + '"><svg viewBox="0 0 10 10" aria-hidden="true">' + forma + '</svg>' + (zero ? '0,0%' : br(Math.abs(x), 1) + '%') + '</span></span>';
    }
    return '<span class="n">' + brl2(t.cac) + '</span><br>' + tag({ texto: d.texto.replace('da meta de', 'de'), cls: d.cls });
  }
  function lista(L, a, b) {
    var maxInv = L.length ? L[0].t.investimento : 1;
    Array.prototype.forEach.call($('segVista').children, function (x) { x.setAttribute('aria-pressed', x.dataset.m === estado.vista ? 'true' : 'false'); });
    if (estado.vista === 'cartoes') {
      $('aLista').innerHTML = '<div class="cartoes">' + L.map(function (l) {
        var t = l.t;
        return '<button type="button" class="cartao-cr' + (l.id === estado.sel ? ' ativo' : '') + '" data-id="' + l.id + '">' +
          '<span class="cab-cr">' + mini(l.cr, 'm') + '<span class="cab-tx"><span class="topo">' + icones(l.cr) + '<b>' + esc(l.cr.nome) + '</b></span>' +
          '<span class="meta">' + esc(l.cr.tema) + ' · ' + diasTxt(l.cr) + ' dias no ar</span>' + statusHtml(l.status) +
          '<span class="meta">Δ CTR ' + dCel(t.ctr, l.tA.ctr) + ' · Δ CAC ' + dCel(t.cac, l.tA.cac, true) + '</span></span></span>' +
          '<span class="nums"><span><small>Verba</small><b>' + brl(t.investimento) + '</b><i>' + pct(l.parte) + '</i></span><span><small>CTR</small><b>' + pct(t.ctr, 2) + '</b></span>' +
          '<span><small>Hook</small><b>' + (l.cr.video ? pct(t.hook) : '—') + '</b></span><span><small>CAC</small><b>' + (t.contas > 0 ? brl2(t.cac) : '—') + '</b><i>' + (t.cacIdx ? 'índice ' + br(t.cacIdx, 0) + ' (ref. = 100)' : '') + '</i></span>' +
          '<span><small>Freq.</small><b>' + br(t.freq, 1) + '</b></span><span><small>pLTV/CAC</small><b>' + br(t.pltvCac, 2) + '</b></span></span>' +
          '<span class="sp">' + sparkCtr(l, a, b) + '<small>CTR por dia</small></span></button>';
      }).join('') + '</div>';
    } else {
      var h = '<table class="tabela cri"><thead><tr><th class="e">Criativo</th><th class="d">Dias<br>no ar</th><th class="d">Verba</th><th class="d">CTR</th><th class="d">Hook</th><th class="d" title="Visualizações até o fim ÷ visualizações de 3 s">Ret.<br>100%</th><th class="d">Freq.</th><th class="d">CPI</th><th class="d">Inst.<br>› conta</th><th class="d">Contas</th><th class="d" title="CAC contra a referência das campanhas onde o criativo rodou">CAC</th><th class="d">pLTV/<br>CAC</th><th class="d" title="Variação do CTR contra o período anterior de mesmo tamanho">Δ<br>CTR</th><th class="d" title="Variação do CAC contra o período anterior de mesmo tamanho (cair é bom)">Δ<br>CAC</th><th class="c-sp">CTR por dia</th><th>Status</th></tr></thead><tbody>';
      L.forEach(function (l) {
        var t = l.t, v = l.cr.video;
        h += '<tr class="camp' + (l.id === estado.sel ? ' marcado' : '') + '" data-id="' + l.id + '"><td class="e"><span class="nome-ico">' + mini(l.cr, 'p') + icones(l.cr) + '<span class="nome"><b>' + esc(l.cr.nome) + '</b><small>' + esc(l.cr.tema) + '</small></span></span></td>' +
          '<td class="d n">' + diasTxt(l.cr) + '</td>' +
          '<td class="d"><span class="n">' + brl(t.investimento) + '</span> <small class="muted">' + pct(l.parte) + '</small><span class="cb"><i style="width:' + Math.max(2, t.investimento / maxInv * 100).toFixed(1) + '%"></i></span></td>' +
          '<td class="d n">' + pct(t.ctr, 2) + '</td><td class="d n">' + (v ? pct(t.hook) : '—') + '</td><td class="d n">' + (v ? pct(t.ret100) : '—') + '</td>' +
          '<td class="d n">' + br(t.freq, 1) + '</td><td class="d n">' + brl2(t.cpi) + '</td><td class="d n">' + pct(t.instConta) + '</td><td class="d n">' + br(t.contas) + '</td>' +
          '<td class="d c-cac">' + celCac(t, true) + '</td><td class="d n">' + br(t.pltvCac, 2) + '</td><td class="d n">' + dCel(t.ctr, l.tA.ctr) + '</td><td class="d n">' + (t.contas > 0 ? dCel(t.cac, l.tA.cac, true) : '—') + '</td><td class="sp c-sp">' + sparkCtr(l, a, b) + '</td><td>' + statusHtml(l.status) + '</td></tr>';
      });
      $('aLista').innerHTML = h + '</tbody></table>';
    }
    $('aNotaLista').textContent = 'Ordenados por verba no período · ' + N + '+ dias = no ar desde antes de ' + I.diaAno(0) + ' · Novo = estreou há ' + RC.novoDias + ' dias ou menos · status por regra fixa (Pausado › Cansado › Fraco › Novo › Ativo) · CAC contra a referência das campanhas onde rodou · Δ = variação contra os ' + (b - a) + ' dias anteriores (verde = melhorou) · miniaturas ilustrativas, não são os anúncios reais · em telas menores, a miniatura e o CTR por dia ficam nos cartões · clique para ver o ciclo de vida';
  }

  // ---------- desempenho por formato ou tema ----------
  function grupos(L, a, b) {
    var k = estado.grupo, mapa = {}, tot = 0;
    L.forEach(function (l) { var c = l.cr[k]; (mapa[c] = mapa[c] || { n: 0, lista: [] }); mapa[c].n++; mapa[c].lista = mapa[c].lista.concat(l.lista); tot += l.t.investimento; });
    var linhas = Object.keys(mapa).map(function (c) { return { nome: c, n: mapa[c].n, t: totais(mapa[c].lista, a, b), vid: mapa[c].lista.some(function (x) { return criPorId[x.u.criativo].video; }) }; })
      .sort(function (x, y) { return y.t.investimento - x.t.investimento; });
    var mx = linhas.length ? linhas[0].t.investimento : 1;
    var h = '<table class="tabela"><thead><tr><th class="e">' + (k === 'formato' ? 'Formato' : 'Tema') + '</th><th class="d">Criativos</th><th class="d">Verba</th><th class="d">CTR</th><th class="d">Hook</th><th class="d">Contas</th><th class="d">CAC x referência</th><th class="d">pLTV/CAC</th></tr></thead><tbody>';
    linhas.forEach(function (l) {
      var vids = mapa[l.nome].lista.filter(function (x) { return criPorId[x.u.criativo].video; });
      var t = l.t, v = vids.length ? soma(vids, 'video3s', a, b) / soma(vids, 'impressoes', a, b) : null;
      h += '<tr><td class="e"><span class="nome"><b>' + esc(l.nome) + '</b></span></td><td class="d n">' + l.n + '</td>' +
        '<td class="d"><span class="n">' + brl(t.investimento) + '</span> <small class="muted">' + pct(t.investimento / tot) + '</small><span class="cb"><i style="width:' + Math.max(2, t.investimento / mx * 100).toFixed(1) + '%"></i></span></td>' +
        '<td class="d n">' + pct(t.ctr, 2) + '</td><td class="d n">' + (v !== null ? pct(v) : '—') + '</td><td class="d n">' + br(t.contas) + '</td><td class="d">' + celCac(t) + '</td><td class="d n">' + br(t.pltvCac, 2) + '</td></tr>';
    });
    $('aGrupos').innerHTML = h + '</tbody></table>';
    Array.prototype.forEach.call($('segGrupo').children, function (x) { x.setAttribute('aria-pressed', x.dataset.m === k ? 'true' : 'false'); });
    $('aNotaGrupos').textContent = 'Soma dos criativos da seleção · hook só dos vídeos · CAC contra a referência das campanhas onde rodaram';
  }

  // ---------- ciclo de vida do criativo selecionado (desde a estreia, ignora o período) ----------
  function cicloVida(L) {
    var ids = L.map(function (l) { return l.id; });
    if (ids.indexOf(estado.sel) < 0) {
      var cans = L.filter(function (l) { return l.status === 'Cansado'; });
      estado.sel = cans.length ? cans[0].id : (L[0] && L[0].id);
    }
    opcoes('aSelVida', L.map(function (l) { return { v: l.id, t: l.cr.canal + ' · ' + l.cr.nome }; }), estado.sel);
    var l = L.filter(function (x) { return x.id === estado.sel; })[0];
    if (!l) return;
    var cl = serie(l.lista, 'cliques'), im = serie(l.lista, 'impressoes'), fi = serie(l.lista, 'fi');
    var J = RC.cansado.janela, x = [], ctr = [], freq = [], inicio = null;
    function janela(s, fim) { var t = 0; for (var d = fim - J; d < fim; d++) t += s[d]; return t; }
    for (var d = l.cr.ini + J - 1; d < (l.cr.fimIdx !== null ? l.cr.fimIdx + 1 : N); d++) {
      var c = janela(cl, d + 1) / janela(im, d + 1), f = janela(fi, d + 1) / janela(im, d + 1);
      x.push(I.dia(d)); ctr.push(+(c * 100).toFixed(3)); freq.push(+f.toFixed(2));
      if (inicio === null && d + 1 - RC.cansado.distancia - J >= l.cr.ini) {
        var cA = janela(cl, d + 1 - RC.cansado.distancia) / janela(im, d + 1 - RC.cansado.distancia);
        if (f > RC.cansado.freqAcima && 1 - c / cA > RC.cansado.quedaCtr) inicio = d;
      }
    }
    var fonte = { color: C.mudo, fontFamily: 'IBM Plex Sans' };
    var ml = inicio !== null ? { silent: true, symbol: 'none', lineStyle: { color: '#FB7185', type: 'dashed', width: 1.5 },
      label: Object.assign({ formatter: 'início do cansaço ' + I.dia(inicio), position: 'insideEndTop' }, fonte, { color: '#FECDD3' }), data: [{ xAxis: I.dia(inicio) }] } : undefined;
    I.grafico('gVida', 'Ciclo de vida de ' + l.cr.nome + ': CTR e frequência em média de 7 dias').setOption({
      grid: { left: 54, right: 48, top: 34, bottom: 24 },
      legend: { top: 0, left: 0, itemWidth: 14, itemHeight: 8, textStyle: { color: C.mudo, fontFamily: 'IBM Plex Sans', fontSize: 11 } },
      tooltip: Object.assign({ trigger: 'axis', formatter: function (p) {
        return p[0].axisValue + p.map(function (q) { return '<br>' + q.marker + q.seriesName + ' <b>' + (q.seriesIndex ? br(q.value, 2) : br(q.value, 2) + '%') + '</b>'; }).join('');
      } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'category', data: x }, I.EIXO, { splitLine: { show: false }, axisLabel: Object.assign({ hideOverlap: true }, fonte) }),
      yAxis: [
        Object.assign({ type: 'value', scale: true }, I.EIXO, { axisLabel: Object.assign({ formatter: function (v) { return br(v, 2) + '%'; } }, fonte) }),
        Object.assign({ type: 'value', min: 0, position: 'right' }, I.EIXO, { splitLine: { show: false }, axisLabel: Object.assign({ formatter: function (v) { return br(v, 1); } }, fonte) })
      ],
      series: [
        { name: 'CTR (7 dias)', type: 'line', data: ctr, showSymbol: false, lineStyle: { color: '#E6EDF4', width: 1.8 }, itemStyle: { color: '#E6EDF4' }, markLine: ml },
        { name: 'Frequência (7 dias)', type: 'line', yAxisIndex: 1, data: freq, showSymbol: false, lineStyle: { color: '#6FA0CF', width: 1.6 }, itemStyle: { color: '#6FA0CF' },
          markLine: { silent: true, symbol: 'none', lineStyle: { color: C.mudo, type: 'dotted' }, label: Object.assign({ formatter: 'frequência ' + br(RC.cansado.freqAcima, 1), position: 'insideStartTop' }, fonte, { fontSize: 10.5 }), data: [{ yAxis: RC.cansado.freqAcima }] } }
      ]
    }, true);
    $('aNotaVida').textContent = l.cr.canal + ' · ' + l.cr.formato + ' · ' + l.cr.tema + ' · no ar desde ' + I.diaAno(l.cr.ini) + ' (ignora o filtro de período) · ' +
      (inicio !== null ? 'cansaço a partir de ' + I.diaAno(inicio) + ': 1º dia com frequência acima de ' + br(RC.cansado.freqAcima, 1) + ' e CTR mais de ' + pct(RC.cansado.quedaCtr, 0) + ' abaixo de 4 semanas antes' : 'a regra de cansaço não disparou');
  }

  // ---------- retenção (até 3 vídeos) e ranking de hook ----------
  function retencao(L) {
    var vids = L.filter(function (l) { return l.cr.video && l.t.video3s > 0; });
    if (!estado.ret) estado.ret = vids.slice(0, 3).map(function (l) { return l.id; });
    estado.ret = estado.ret.filter(function (id) { return vids.some(function (l) { return l.id === id; }); });
    if (!estado.ret.length) estado.ret = vids.slice(0, 3).map(function (l) { return l.id; });
    $('aRetChips').innerHTML = vids.map(function (l) {
      return '<button type="button" data-m="' + l.id + '" aria-pressed="' + (estado.ret.indexOf(l.id) >= 0) + '">' + esc(l.cr.nome.replace(/"/g, '')) + '</button>';
    }).join('');
    var CORES = ['#E6EDF4', '#6FA0CF', '#F2B705'], fonte = { color: C.mudo, fontFamily: 'IBM Plex Sans' };
    var series = estado.ret.map(function (id, n) {
      var l = vids.filter(function (v) { return v.id === id; })[0], t = l.t;
      return { name: l.cr.nome.replace(/"/g, ''), type: 'line', data: [100, t.video25 / t.video3s * 100, t.video50 / t.video3s * 100, t.video75 / t.video3s * 100, t.video100 / t.video3s * 100].map(function (v) { return +v.toFixed(1); }),
        symbolSize: 6, lineStyle: { color: CORES[n], width: 2 }, itemStyle: { color: CORES[n] } };
    });
    I.grafico('gRet', 'Curvas de retenção dos vídeos escolhidos').setOption({
      grid: { left: 46, right: 16, top: 40, bottom: 24 },
      legend: { top: 0, left: 0, itemWidth: 14, itemHeight: 8, textStyle: { color: C.mudo, fontFamily: 'IBM Plex Sans', fontSize: 11 } },
      tooltip: Object.assign({ trigger: 'axis', valueFormatter: function (v) { return br(v, 1) + '%'; } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'category', boundaryGap: false, data: ['3 s', '25%', '50%', '75%', '100%'] }, I.EIXO, { splitLine: { show: false }, axisLabel: fonte }),
      yAxis: Object.assign({ type: 'value', min: 0, max: 100, interval: 20 }, I.EIXO, { axisLabel: Object.assign({ formatter: function (v) { return v + '%'; } }, fonte) }),
      series: series
    }, true);
    $('aNotaRet').textContent = '% de quem passou dos 3 segundos que chegou a cada ponto do vídeo · escolha até 3 vídeos (o 4º substitui o mais antigo)';
    // ranking de hook (todos os vídeos da seleção)
    var rk = vids.slice().sort(function (p, q) { return q.t.hook - p.t.hook; }), mx = rk.length ? rk[0].t.hook : 1;
    var med = mediasCanal(N - window.IPE_ESTADO.periodo, N);
    $('aHook').innerHTML = rk.map(function (l, i) {
      var m = med[l.cr.canal].hook;
      return '<div class="rk' + (l.fHook ? ' fraco' : '') + '"><span class="pos">' + (i + 1) + '</span><span class="nm-ico">' + icones(l.cr) + '<span class="nm"><b>' + esc(l.cr.nome) + '</b><small>' + esc(l.cr.tema) + '</small></span></span>' +
        '<span class="br"><i style="width:' + (l.t.hook / mx * 100).toFixed(1) + '%"></i><u style="left:' + (m / mx * 100).toFixed(1) + '%" title="média ' + doCanal(l.cr.canal) + ': ' + pct(m) + '"></u></span><span class="vl">' + pct(l.t.hook) + '</span></div>';
    }).join('');
    $('aNotaHook').textContent = 'Visualizações de 3 s ÷ impressões no período · traço = média do canal · em âmbar, abaixo da regra de "fraco"';
  }

  // ---------- Google: indicadores, palavras-chave do Search e recursos de App/PMax ----------
  // Recursos: números da plataforma (Google Ads). O MMP não abre o Google por recurso.
  var CRx = {}; D.campos_recursos.forEach(function (c, i) { CRx[c] = i; });
  var MR = ['investimento', 'impressoes', 'cliques', 'conversoes'];
  var porRec = {};   // índice do recurso -> métrica -> Float64Array(N)
  D.linhas_recursos.forEach(function (l) {
    var r = porRec[l[CRx.recurso]];
    if (!r) { r = porRec[l[CRx.recurso]] = {}; MR.forEach(function (m) { r[m] = new Float64Array(N); }); }
    MR.forEach(function (m) { r[m][l[CRx.dia]] += l[CRx[m]] / (m === 'investimento' ? 100 : 1); });
  });
  function somaRec(i, m, a, b) { var s = porRec[i][m], t = 0; for (var d = Math.max(0, a); d < b; d++) t += s[d]; return t; }
  // métricas MMP das campanhas Google (todas as unidades, inclusive grupos de App/PMax), por campanha e dia
  var mmpG = {}, invGrupoG = {};
  D.linhas.forEach(function (l) {
    var c = campPorId[grupoPorId[D.unidades[l[ci.unidade]].grupo].campanha]; if (c.canal !== 'Google') return;
    var a = mmpG[c.id]; if (!a) { a = mmpG[c.id] = {}; ['investimento', 'impressoes', 'cliques', 'instalacoes', 'contas'].forEach(function (m) { a[m] = new Float64Array(N); }); }
    a.investimento[l[ci.dia]] += l[ci.investimento] / 100; a.impressoes[l[ci.dia]] += l[ci.impressoes]; a.cliques[l[ci.dia]] += l[ci.cliques];
    a.instalacoes[l[ci.dia]] += l[ci.instalacoes]; a.contas[l[ci.dia]] += l[ci.contas];
    var g = D.unidades[l[ci.unidade]].grupo;
    (invGrupoG[g] = invGrupoG[g] || new Float64Array(N))[l[ci.dia]] += l[ci.investimento];
  });
  function somaG(camps, m, a, b) {
    var t = 0; camps.forEach(function (c) { var s = mmpG[c.id][m]; for (var d = Math.max(0, a); d < b; d++) t += s[d]; }); return t;
  }
  // parcela de impressões perdida por palavra-chave e dia (Google Ads): por orçamento e por ranking
  var CPx = {}; D.campos_parcela.forEach(function (c, i) { CPx[c] = i; });
  var porPar = {};
  D.linhas_parcela.forEach(function (l) {
    var u = l[CPx.unidade], p = porPar[u];
    if (!p) { p = porPar[u] = { orc: new Float64Array(N), rank: new Float64Array(N) }; }
    p.orc[l[CPx.dia]] = l[CPx.perdida_orcamento] / 1000; p.rank[l[CPx.dia]] = l[CPx.perdida_ranking] / 1000;
  });
  // parcela de impressões de um conjunto de palavras = recebidas ÷ possíveis (recebidas ÷ parcela do dia);
  // as perdas são ponderadas pelas impressões possíveis
  function parcela(lista, a, b) {
    var rec = 0, pos = 0, orc = 0, rank = 0;
    lista.forEach(function (x) {
      var im = porU[x.i].impressoes, p = porPar[x.i]; if (!p) return;
      for (var d = Math.max(0, a); d < b; d++) {
        if (!(im[d] > 0)) continue;
        var q = im[d] / (1 - p.orc[d] - p.rank[d]);
        rec += im[d]; pos += q; orc += q * p.orc[d]; rank += q * p.rank[d];
      }
    });
    return pos > 0 ? { parcela: rec / pos, orc: orc / pos, rank: rank / pos } : null;
  }
  var INVENT = {}; D.inventario_google.forEach(function (i) { INVENT[i.grupo] = i; });
  var RG = R.google;
  var FORCA_CLS = { Excelente: 'rot-melhor', Boa: '', 'Média': 'rot-aprendendo', Fraca: 'rot-baixo' };

  // variação em pontos percentuais (para parcelas), no mesmo formato do delta
  function deltaPP(v, vA) {
    var d = (v - vA) * 100;
    if (Math.abs(d) < 0.05) return '<span class="dl neu">0,0 p.p. <small>vs. anterior</small></span>';
    return '<span class="dl ' + (d >= 0 ? 'up' : 'dn') + '">' + (d >= 0 ? '+' : '−') + br(Math.abs(d), 1) + ' p.p. <small>vs. anterior</small></span>';
  }
  function google(a, b, antA) {
    var mostrar = estado.canal === 'Todos' || estado.canal === 'Google';
    $('aSecGoogle').hidden = !mostrar;
    if (!mostrar) return 0;
    var campsG = D.campanhas.filter(function (c) { return c.canal === 'Google' && campOk(c); });
    var search = campsG.filter(function (c) { return c.nome.indexOf('Search') === 0; });
    var appPmax = campsG.filter(function (c) { return c.nome.indexOf('Search') !== 0; });
    var temSearch = search.length > 0;

    // recursos de App e PMax, agregados por campanha (Android e iOS somados), tipo e texto
    var rec = {};
    D.recursos_google.forEach(function (r, i) {
      var c = campPorId[r.campanha]; if (!campOk(c) || !porRec[i]) return;
      var k = c.nome + '|' + r.tipo + '|' + r.texto;
      if (!rec[k]) rec[k] = { campanha: c.nome, tipo: r.tipo, texto: r.texto, rotulo: r.rotulo, desde: r.rotulo_desde, campId: [], sist: [], imp: 0, cli: 0, inv: 0, conv: 0, conv_m: c.objetivo === 'Instalação' ? 'instalação' : 'conta aberta' };
      var x = rec[k];
      x.imp += somaRec(i, 'impressoes', a, b); x.cli += somaRec(i, 'cliques', a, b); x.inv += somaRec(i, 'investimento', a, b); x.conv += somaRec(i, 'conversoes', a, b);
      x.sist.push(c.sistema); x.campId.push(c.id);
    });
    var ROT = { Melhor: 0, Bom: 1, Baixo: 2, Aprendendo: 3 };
    var rs = Object.keys(rec).map(function (k) { return rec[k]; }).filter(function (r) { return r.imp > 0; })
      .sort(function (p, q) { return p.campanha.localeCompare(q.campanha) || ROT[p.rotulo] - ROT[q.rotulo] || q.imp - p.imp; });

    // ---- indicadores do Google ----
    var gruposAtivos = D.grupos.filter(function (g) {
      if (!appPmax.some(function (c) { return c.id === g.campanha; })) return false;
      var s = invGrupoG[g.id], t = 0; for (var d = Math.max(0, a); d < b; d++) t += s[d]; return t > 0;
    });
    var nApp = gruposAtivos.filter(function (g) { return campPorId[g.campanha].nome.indexOf('PMax') !== 0; }).length;
    // recursos ativos por tipo: inventário dos grupos ativos (todos os recursos, não só os principais da tabela)
    var inv = { titulos: 0, descricoes: 0, imagens: 0, videos: 0 };
    gruposAtivos.forEach(function (g) { var i = INVENT[g.id]; if (i) Object.keys(inv).forEach(function (k) { inv[k] += i[k]; }); });
    var nInv = inv.titulos + inv.descricoes + inv.imagens + inv.videos;
    var nMelhor = rs.filter(function (r) { return r.rotulo === 'Melhor'; }).length;
    var kwsSel = UNI.filter(function (x) { return x.u.tipo === 'palavra' && porU[x.i] && campOk(x.c); });
    var kws = kwsSel.filter(function (x) { return soma([x], 'investimento', a, b) > 0; });
    var ctr = somaG(campsG, 'cliques', a, b) / somaG(campsG, 'impressoes', a, b), ctrA = somaG(campsG, 'cliques', antA, a) / somaG(campsG, 'impressoes', antA, a);
    var cpc = somaG(campsG, 'investimento', a, b) / somaG(campsG, 'cliques', a, b), cpcA = somaG(campsG, 'investimento', antA, a) / somaG(campsG, 'cliques', antA, a);
    var pS = temSearch ? parcela(kwsSel, a, b) : null, pSA = temSearch ? parcela(kwsSel, antA, a) : null;
    var ps = pS ? pS.parcela : null, psA = pSA ? pSA.parcela : null;
    var ks = [
      { lb: 'Grupos de recursos ativos', v: appPmax.length ? br(gruposAtivos.length) : '—', nota: appPmax.length ? nApp + ' em App · ' + (gruposAtivos.length - nApp) + ' em PMax' : 'sem App ou PMax na seleção' },
      { lb: 'Recursos ativos por tipo', v: nInv ? br(nInv) : '—', nota: nInv ? inv.titulos + ' títulos · ' + inv.descricoes + ' descrições · ' + inv.imagens + ' imagens · ' + inv.videos + ' vídeos' : 'sem App ou PMax na seleção' },
      { lb: '% com rótulo "Melhor"', v: rs.length ? pct(nMelhor / rs.length) : '—', nota: rs.length ? nMelhor + ' de ' + rs.length + ' principais recursos' : '' },
      { lb: 'Palavras-chave ativas', v: temSearch ? br(kws.length) : '—', nota: temSearch ? 'com investimento no período' : 'sem Search na seleção' },
      { lb: 'CTR médio', v: pct(ctr, 2), d: delta(ctr, ctrA) },
      { lb: 'CPC médio', v: brl2(cpc), d: delta(cpc, cpcA, true) },
      { lb: 'Parcela de impr. do Search', v: ps !== null ? pct(ps) : '—', nota: ps !== null ? 'perde ' + pct(pS.orc) + ' por orçamento e ' + pct(pS.rank) + ' por ranking' : 'sem Search na seleção', d: ps !== null ? deltaPP(ps, psA) : null }
    ];
    $('aKpisGoogle').innerHTML = ks.map(cartao).join('');

    // ---- palavras-chave do Search (MMP + parcela de impressões do Google Ads) ----
    var refS = R.cacReferenciaCampanha.c05;
    var ls = kwsSel.map(function (x) {
      var inv = soma([x], 'investimento', a, b), cl = soma([x], 'cliques', a, b), co = soma([x], 'contas', a, b), pl = soma([x], 'pltv', a, b);
      return { x: x, inv: inv, cl: cl, co: co, pltvCac: inv > 0 ? pl / inv : null, par: parcela([x], a, b) };
    }).filter(function (l) { return l.inv > 0; }).sort(function (p, q) { return q.inv - p.inv; });
    $('aPainelPalavras').hidden = !ls.length;
    if (ls.length) {
      var mx = ls[0].inv;
      var h = '<table class="tabela pal"><thead><tr><th class="e">Palavra-chave</th><th class="e">Grupo</th><th class="d">Investimento</th><th class="d">Cliques</th><th class="d">CPC</th><th class="d">Contas</th><th class="d">CAC</th><th class="d">pLTV/<br>CAC</th>' +
        '<th class="d" title="Impressões recebidas ÷ impressões possíveis (Google Ads)">Parcela de<br>impressões</th><th class="d" title="Parte das impressões possíveis perdida por falta de orçamento (Google Ads)">Perdida por<br>orçamento</th><th class="d" title="Parte das impressões possíveis perdida por lance ou qualidade (Google Ads)">Perdida por<br>ranking</th></tr></thead><tbody>';
      ls.forEach(function (l) {
        var cac = l.co > 0 ? l.inv / l.co : null, d = cac ? I.distancia(cac, refS, 'R$ ' + br(refS), { menorMelhor: true }) : null;
        h += '<tr><td class="e"><span class="nome"><b>' + esc(l.x.u.palavra) + '</b></span></td><td class="e muted">' + esc(l.x.g.nome) + '</td>' +
          '<td class="d"><span class="n">' + brl(l.inv) + '</span><span class="cb"><i style="width:' + Math.max(2, l.inv / mx * 100).toFixed(1) + '%"></i></span></td>' +
          '<td class="d n">' + br(l.cl) + '</td><td class="d n">' + brl2(l.inv / l.cl) + '</td><td class="d n">' + br(l.co) + '</td>' +
          '<td class="d">' + (cac ? '<span class="n">' + brl2(cac) + '</span><br>' + tag({ texto: d.texto.replace('da meta de', 'da ref. de'), cls: d.cls }) : '<span class="n">—</span><br><small class="muted">sem contas</small>') + '</td>' +
          '<td class="d n">' + br(l.pltvCac, 2) + '</td><td class="d n">' + (l.par ? pct(l.par.parcela) : '—') + '</td><td class="d n">' + (l.par ? pct(l.par.orc) : '—') + '</td><td class="d n">' + (l.par ? pct(l.par.rank) : '—') + '</td></tr>';
      });
      $('aPalavras').innerHTML = h + '</tbody></table>';
      $('aNotaPalavras').textContent = 'Search · Genérico (web-to-app), por investimento no período · investimento, contas, CAC e pLTV/CAC do MMP; parcela de impressões e perdas do Google Ads · CAC contra a referência da campanha (R$ ' + br(refS) + ')';
    }

    // ---- recursos de App e PMax (Google Ads) ----
    $('aPainelRecursos').hidden = !rs.length;
    var mxI = rs.length ? Math.max.apply(null, rs.map(function (r) { return r.inv; })) : 1;
    var hr = '<table class="tabela rec"><thead><tr><th class="e">Recurso</th><th class="e">Campanha</th><th class="d">Impressões</th><th class="d">Cliques</th><th class="d">CTR</th><th class="d">Custo</th>' +
      '<th class="d" title="Ação otimizada da campanha (instalação ou conta aberta), contada pelo Google">Conversões</th><th class="d">Custo por<br>conversão</th><th class="d" title="O Google não informa frequência por recurso em App e PMax">Freq.</th><th>Rótulo do Google</th></tr></thead><tbody>';
    rs.forEach(function (r) {
      hr += '<tr><td class="e txt"><span class="nome"><b>' + esc(r.texto) + '</b><small>' + esc(r.tipo) + '</small></span></td><td class="e muted">' + esc(r.campanha) + '<br><small>' + uniq(r.sist).join(' e ') + ' · conversão: ' + r.conv_m + '</small></td>' +
        '<td class="d n">' + I.mil(r.imp) + '</td><td class="d n">' + br(r.cli) + '</td><td class="d n">' + pct(r.cli / r.imp, 2) + '</td>' +
        '<td class="d"><span class="n">' + brl(r.inv) + '</span><span class="cb"><i style="width:' + Math.max(2, r.inv / mxI * 100).toFixed(1) + '%"></i></span></td>' +
        '<td class="d n">' + br(r.conv) + '</td><td class="d n">' + (r.conv > 0 ? brl2(r.inv / r.conv) : '—') + '</td><td class="d n muted">—</td>' +
        '<td><span class="rot rot-' + r.rotulo.toLowerCase() + '">' + r.rotulo + '</span></td></tr>';
    });
    $('aRecursos').innerHTML = hr + '</tbody></table>';
    $('aNotaRecursos').textContent = 'Números do Google Ads, não do MMP: o MMP não abre o Google por recurso, então não há CAC nem pLTV por recurso · conversões contadas pelo Google (inclui conversões modeladas; ficam acima das do MMP) · frequência "—": o Google não informa frequência por recurso em App e PMax · Android e iOS somados';

    // ---- força do anúncio por grupo (Google Ads) ----
    var grF = gruposAtivos.filter(function (g) { return INVENT[g.id]; });
    $('aPainelForca').hidden = !grF.length;
    var hf = '<table class="tabela forca"><thead><tr><th class="e">Grupo</th><th class="e">Campanha</th><th class="d">Títulos</th><th class="d">Descrições</th><th class="d">Imagens</th><th class="d">Vídeos<br>próprios</th><th>Força do anúncio</th></tr></thead><tbody>';
    grF.forEach(function (g) {
      var i = INVENT[g.id], c = campPorId[g.campanha];
      var cel = function (v, ruim) { return '<td class="d n' + (ruim ? ' abaixo' : '') + '">' + v + '</td>'; };
      hf += '<tr><td class="e"><b>' + esc(g.nome) + '</b></td><td class="e muted">' + esc(c.nome) + ' · ' + c.sistema + '</td>' +
        cel(i.titulos, i.titulos < RG.forcaFraca.titulosMin) + cel(i.descricoes) + cel(i.imagens) + cel(i.videos, i.videos < RG.forcaFraca.videosMin) +
        '<td><span class="rot ' + FORCA_CLS[i.forca] + '">' + i.forca + '</span></td></tr>';
    });
    $('aForca').innerHTML = hf + '</tbody></table>';
    $('aNotaForca').textContent = 'Inventário atual de cada grupo (App: grupo de anúncios; PMax: grupo de recursos) e a força do anúncio informada pelo Google · em âmbar, abaixo da regra (pelo menos ' + RG.forcaFraca.titulosMin + ' títulos e 1 vídeo próprio; sem vídeo próprio, o Google gera um automático)';

    // ---- alertas do Google (regras fixas de regras.js) ----
    var itens = [], fimBase = N - 1;
    rs.forEach(function (r) {   // rótulo Baixo há 14 dias ou mais (fixo)
      var dias = fimBase - idxDia[r.desde];
      if (r.rotulo !== 'Baixo' || dias < RG.rotuloBaixo.dias) return;
      var irmaos = rs.filter(function (z) { return z.campanha === r.campanha; });
      var ctrC = irmaos.reduce(function (t, z) { return t + z.cli; }, 0) / irmaos.reduce(function (t, z) { return t + z.imp; }, 0);
      itens.push({ cls: 'fraco', tipo: 'Rótulo Baixo', alvo: 'aPainelRecursos', txt: '<b>' + esc(r.texto) + '</b> (' + r.tipo.toLowerCase() + ', ' + esc(r.campanha) + ') · rótulo "Baixo" desde ' + I.diaAno(idxDia[r.desde]) + ', há ' + dias + ' dias (regra: ' + RG.rotuloBaixo.dias + ' dias ou mais) · CTR ' + pct(r.cli / r.imp, 2) + ' contra ' + pct(ctrC, 2) + ' dos principais recursos da campanha' });
    });
    grF.forEach(function (g) {   // força do anúncio fraca
      var i = INVENT[g.id], p = [];
      if (i.titulos < RG.forcaFraca.titulosMin) p.push(i.titulos + ' títulos (regra: pelo menos ' + RG.forcaFraca.titulosMin + ')');
      if (i.videos < RG.forcaFraca.videosMin) p.push('nenhum vídeo próprio (regra: pelo menos 1)');
      if (p.length) itens.push({ cls: 'fraco', tipo: 'Força fraca', alvo: 'aPainelForca', txt: '<b>' + esc(g.nome) + '</b> (' + esc(campPorId[g.campanha].nome) + ' · ' + campPorId[g.campanha].sistema + ') · força do anúncio "' + i.forca + '" · ' + p.join(' · ') });
    });
    var invS = ls.reduce(function (t, l) { return t + l.inv; }, 0);
    // palavra sem conta nos últimos 14 dias (fixo); um alerta por palavra: "Sem conta" prevalece sobre "CAC alto"
    var semConta = {};
    kwsSel.forEach(function (x) {
      var J = RG.palavraSemConta.dias;
      if (soma([x], 'investimento', N - J, N) > RG.palavraSemConta.custoAcima && soma([x], 'contas', N - J, N) === 0) semConta[x.i] = true;
    });
    ls.forEach(function (l) {   // palavra cara (período)
      if (!(l.co > 0) || semConta[l.x.i]) return;
      var cac = l.inv / l.co, acima = cac / refS - 1, parte = l.inv / invS;
      if (acima > RG.palavraCara.acimaDaRef && parte >= RG.palavraCara.parteMinDaVerba)
        itens.push({ cls: 'cansado', tipo: 'CAC alto', alvo: 'aPainelPalavras', txt: '<b>' + esc(l.x.u.palavra) + '</b> · CAC ' + brl2(cac) + ', ' + br(acima * 100, 1) + '% acima da referência de R$ ' + br(refS) + ' (regra: mais de ' + pct(RG.palavraCara.acimaDaRef, 0) + ') · ' + pct(parte) + ' da verba do Search (regra: ' + pct(RG.palavraCara.parteMinDaVerba, 0) + ' ou mais)' });
    });
    kwsSel.forEach(function (x) {   // palavra com custo e nenhuma conta nos últimos 14 dias (fixo)
      var J = RG.palavraSemConta.dias, c = soma([x], 'investimento', N - J, N);
      if (semConta[x.i])
        itens.push({ cls: 'cansado', tipo: 'Sem conta', alvo: 'aPainelPalavras', txt: '<b>' + esc(x.u.palavra) + '</b> · ' + brl(c) + ' de custo, ' + br(soma([x], 'cliques', N - J, N)) + ' cliques e nenhuma conta nos últimos ' + J + ' dias (regra: custo acima de R$ ' + br(RG.palavraSemConta.custoAcima) + ' e nenhuma conta)' });
    });
    ls.forEach(function (l) {   // oportunidade (período)
      if (l.par && l.pltvCac > RG.oportunidade.pltvCacAcima && l.par.orc > RG.oportunidade.perdaOrcamentoAcima)
        itens.push({ cls: 'oport', tipo: 'Oportunidade', alvo: 'aPainelPalavras', txt: '<b>' + esc(l.x.u.palavra) + '</b> · pLTV/CAC ' + br(l.pltvCac, 2) + ' (regra: acima de ' + br(RG.oportunidade.pltvCacAcima, 1) + ') · perde ' + pct(l.par.orc) + ' das impressões possíveis por orçamento (regra: mais de ' + pct(RG.oportunidade.perdaOrcamentoAcima, 0) + ')' });
    });
    appPmax.forEach(function (c) {   // conversões plataforma x MMP (período, sem os dias do SKAN no iOS)
      var bb = c.sistema === 'iOS' ? Math.min(b, N - D.skan.dias_atrasados) : b, m = c.objetivo === 'Instalação' ? 'instalacoes' : 'contas', ga = 0;
      D.recursos_google.forEach(function (r, i) { if (r.campanha === c.id && porRec[i]) ga += somaRec(i, 'conversoes', a, bb); });
      var mmp = 0; for (var d = a; d < bb; d++) mmp += mmpG[c.id][m][d];
      if (!(mmp > 0)) return;
      var dif = ga / mmp - 1;
      if (Math.abs(dif) > RG.plataformaMmp.diferencaAcima)
        itens.push({ cls: 'conc', tipo: 'Plataforma x MMP', alvo: 'aPainelRecursos', txt: '<b>' + esc(c.nome) + ' · ' + c.sistema + '</b> · Google Ads ' + br(ga) + (m === 'contas' ? ' contas' : ' instalações') + ' contra ' + br(mmp) + ' no MMP, ' + br(Math.abs(dif) * 100, 1) + '% ' + (dif > 0 ? 'acima' : 'abaixo') + ' (regra: mais de ' + pct(RG.plataformaMmp.diferencaAcima, 0) + ')' + (bb < b ? ' · sem os ' + D.skan.dias_atrasados + ' últimos dias (SKAN)' : '') });
    });
    $('aPainelAlertasG').hidden = false;
    $('aAlertasG').innerHTML = itens.length ? itens.map(function (it) {
      return '<button type="button" class="alerta" data-alvo="' + it.alvo + '"><span class="st st-' + it.cls + '">' + it.tipo + '</span><span class="tx">' + it.txt + '</span></button>';
    }).join('') : '<p class="vazio-txt">Nenhum alerta do Google na seleção.</p>';
    $('aNotaAlertasG').textContent = 'Rótulo "Baixo" há ' + RG.rotuloBaixo.dias + ' dias ou mais e sem conta nos últimos ' + RG.palavraSemConta.dias + ' dias: fixos, não seguem o período · os demais usam o período · um alerta por palavra ("sem conta" prevalece sobre "CAC alto") · fontes: Google Ads (rótulo, força, parcela, conversões da plataforma) e MMP (CAC, contas, pLTV) · clique para ir à tabela';
    return itens.length;
  }


  // ---------- testes de criativos (novos, até 28 dias): contra a média do grupo, desde a estreia ----------
  // Média do grupo = outros criativos dos mesmos grupos de anúncios, nos mesmos dias. Para o criativo que roda em
  // vários grupos (Android e iOS, por exemplo), o esperado é somado grupo a grupo (como a referência de CAC).
  function testes(L) {
    var T = RC.teste, novos = L.filter(function (l) { return l.status !== 'Pausado' && l.dias <= RC.novoDias; });
    var linhas = novos.map(function (l) {
      var a = l.cr.ini, t = totais(l.lista, a, N), espContas = 0, espCli = 0, espV3 = 0, impV = 0;
      l.lista.forEach(function (x) {
        var irm = ANUNCIOS.filter(function (y) { return y.g.id === x.g.id && y.u.criativo !== x.u.criativo; });
        var vids = irm.filter(function (y) { return criPorId[y.u.criativo].video; });
        var inv = soma([x], 'investimento', a, N), imp = soma([x], 'impressoes', a, N);
        var cacG = soma(irm, 'investimento', a, N) / soma(irm, 'contas', a, N), ctrG = soma(irm, 'cliques', a, N) / soma(irm, 'impressoes', a, N);
        espContas += inv / cacG; espCli += imp * ctrG;
        if (l.cr.video && vids.length) { espV3 += imp * soma(vids, 'video3s', a, N) / soma(vids, 'impressoes', a, N); impV += imp; }
      });
      var g = { cac: t.investimento / espContas, ctr: espCli / t.impressoes, hook: impV ? espV3 / impV : null };
      var dif = t.contas > 0 ? t.cac / g.cac - 1 : null;
      var st = t.contas < T.aprendendoContas ? 'Aprendendo' : dif <= -T.margemCac ? 'Vencendo' : dif >= T.margemCac ? 'Perdendo' : 'Empatado';
      return { l: l, t: t, g: g, dif: dif, st: st };
    });
    function dist(v, m, d, menorMelhor) {
      var x = (v / m - 1) * 100, bom = menorMelhor ? x <= 0 : x >= 0;
      if (Math.abs(x) < 0.05) return '<span class="te-dist"><span class="dv neu">0,0%</span> de diferença da média do grupo (' + d(m) + ')</span>';
      return '<span class="te-dist"><span class="dv ' + (Math.abs(x) < 0.05 ? 'neu' : bom ? 'up' : 'dn') + '">' + br(Math.abs(x), 1) + '% ' + (x >= 0 ? 'acima' : 'abaixo') + '</span> da média do grupo (' + d(m) + ')</span>';
    }
    var REGRA = {
      Aprendendo: 'menos de ' + T.aprendendoContas + ' contas desde a estreia',
      Vencendo: 'CAC ' + pct(T.margemCac, 0) + ' ou mais abaixo da média do grupo',
      Perdendo: 'CAC ' + pct(T.margemCac, 0) + ' ou mais acima da média do grupo',
      Empatado: 'CAC a menos de ' + pct(T.margemCac, 0) + ' da média do grupo'
    };
    $('aTestes').innerHTML = linhas.length ? '<div class="testes">' + linhas.map(function (z) {
      var l = z.l, t = z.t, prog = Math.min(1, t.contas / T.aprendendoContas);
      return '<button type="button" class="teste" data-id="' + l.id + '">' + mini(l.cr, 'm') +
        '<span class="te-corpo"><span class="topo">' + icones(l.cr) + '<b>' + esc(l.cr.nome) + '</b><span class="st st-t-' + z.st.toLowerCase() + '">' + z.st + '</span></span>' +
        '<span class="meta">' + esc(l.cr.tema) + ' · ' + l.dias + ' dias no ar (desde ' + I.diaAno(l.cr.ini) + ') · regra: ' + REGRA[z.st] + '</span>' +
        '<span class="te-linhas">' +
        '<span><small>CAC</small><b>' + (t.contas > 0 ? brl2(t.cac) : '—') + '</b>' + (t.contas > 0 ? dist(t.cac, z.g.cac, brl2, true) : '') + '</span>' +
        '<span><small>CTR</small><b>' + pct(t.ctr, 2) + '</b>' + dist(t.ctr, z.g.ctr, function (v) { return pct(v, 2); }) + '</span>' +
        '<span><small>Hook</small><b>' + (l.cr.video ? pct(t.hook) : '—') + '</b>' + (l.cr.video && z.g.hook ? dist(t.hook, z.g.hook, function (v) { return pct(v); }) : '<span class="muted">não é vídeo</span>') + '</span>' +
        '</span>' +
        '<span class="te-vol"><span>Verba <b>' + brl(t.investimento) + '</b> · <b>' + br(t.contas) + '</b> contas acumuladas</span>' +
        '<span class="te-barra" title="Contas acumuladas até sair do aprendizado (' + T.aprendendoContas + ')"><i style="width:' + (prog * 100).toFixed(0) + '%"></i></span>' +
        '<small>' + (t.contas >= T.aprendendoContas ? 'saiu do aprendizado (' + T.aprendendoContas + ' contas)' : 'faltam ' + br(T.aprendendoContas - t.contas) + ' contas para sair do aprendizado') + '</small></span>' +
        '</span></button>';
    }).join('') + '</div>' : '<p class="vazio-txt">Nenhum criativo novo (até ' + RC.novoDias + ' dias) na seleção.</p>';
    $('aNotaTestes').textContent = 'Criativos com até ' + RC.novoDias + ' dias, desde a estreia (ignora o filtro de período).';
    $('aRegraTestes').title = 'Status por regra fixa (assets/js/regras.js). Média do grupo = outros criativos dos mesmos grupos de anúncios, nos mesmos dias. Aprendendo: menos de ' + T.aprendendoContas + ' contas (inspirado nos 50 eventos semanais por conjunto de anúncios da Meta). Depois: Vencendo (CAC ' + pct(T.margemCac, 0) + ' ou mais abaixo da média), Perdendo (' + pct(T.margemCac, 0) + ' ou mais acima) ou Empatado (entre os dois). CTR e hook são contexto. Clique num cartão para ver o ciclo de vida.';
    return linhas.length;
  }

  // ---------- vida útil por formato: dias da estreia até a regra do cansado disparar (180 dias da base) ----------
  function diaCansaco(cr) {
    var lst = ANUNCIOS.filter(function (x) { return x.u.criativo === cr.id; }), J = RC.cansado.janela, Dd = RC.cansado.distancia;
    var cl = serie(lst, 'cliques'), im = serie(lst, 'impressoes'), fi = serie(lst, 'fi'), fim = cr.fimIdx !== null ? cr.fimIdx + 1 : N;
    function jan(s, f) { var t = 0; for (var d = f - J; d < f; d++) t += s[d]; return t; }
    for (var d = cr.ini + Dd + J - 1; d < fim; d++) {
      var i1 = jan(im, d + 1), i0 = jan(im, d + 1 - Dd);
      if (!(i1 > 0) || !(i0 > 0)) continue;
      var c = jan(cl, d + 1) / i1, cA = jan(cl, d + 1 - Dd) / i0, f = jan(fi, d + 1) / i1;
      if (f > RC.cansado.freqAcima && 1 - c / cA > RC.cansado.quedaCtr) return d;
    }
    return null;
  }
  var CANSACO = {}; D.criativos.forEach(function (c) { CANSACO[c.id] = diaCansaco(c); });
  function vidaUtil() {
    var crs = D.criativos.filter(function (c) { return estado.canal === 'Todos' || c.canal === estado.canal; });
    var por = {}, fora = [];
    crs.forEach(function (c) {
      var d = CANSACO[c.id]; if (d === null) return;
      if (c.ini === 0) { fora.push(c); return; }   // no ar desde antes da base: não dá para saber a idade
      (por[c.formato] = por[c.formato] || []).push({ c: c, dias: d - c.ini });
    });
    var fs = Object.keys(por).map(function (f) {
      var v = por[f].map(function (z) { return z.dias; });
      return { f: f, n: v.length, med: v.reduce(function (s, x) { return s + x; }, 0) / v.length, min: Math.min.apply(null, v), max: Math.max.apply(null, v), lista: por[f] };
    }).sort(function (p, q) { return p.med - q.med; });
    if (!fs.length) { $('aVidaUtil').innerHTML = '<p class="vazio-txt">Nenhum criativo do canal cansou dentro da base.</p>'; $('aNotaVidaUtil').textContent = ''; return; }
    var mx = Math.max.apply(null, fs.map(function (z) { return z.max; }));
    var frase = fs.map(function (z, i) { return '<b>' + esc(z.f) + '</b> ' + (i ? 'em' : 'cansa em') + ' ~' + Math.round(z.med) + ' dias'; });
    var txt = frase.length > 1 ? frase.slice(0, -1).join(', ') + ' e ' + frase[frase.length - 1] : frase[0];
    $('aVidaUtil').innerHTML = '<p class="vu-frase">' + txt + '.</p><div class="vu">' + fs.map(function (z) {
      return '<div class="vu-linha"><span class="vu-nome">' + icoFormato(z.f) + '<b>' + esc(z.f) + '</b></span>' +
        '<span class="vu-trilho"><span class="vu-faixa" style="left:' + (z.min / mx * 100).toFixed(1) + '%;width:' + Math.max(0.8, (z.max - z.min) / mx * 100).toFixed(1) + '%"></span><i style="left:' + (z.med / mx * 100).toFixed(1) + '%"></i></span>' +
        '<span class="vu-val"><b>~' + Math.round(z.med) + ' dias</b><small>' + z.n + (z.n > 1 ? ' criativos' : ' criativo') + ' · de ' + z.min + ' a ' + z.max + '</small></span>' +
        '<span class="vu-quem">' + z.lista.map(function (q) { return esc(q.c.nome.replace(/"/g, '')) + ' (' + q.dias + ')'; }).join(' · ') + '</span></div>';
    }).join('') + '</div>';
    $('aNotaVidaUtil').textContent = 'Dias entre a estreia e o 1º dia em que a regra do cansado dispara, nos 180 dias da base (ignora o filtro de período; segue o canal) · traço = média · faixa = do menor ao maior · a regra compara com 4 semanas antes, então o 1º dia possível é o ' + RC.vidaUtil.minimoDias + 'º · só criativos que estrearam dentro da base' +
      (fora.length ? ' (fica fora: ' + fora.map(function (c) { return c.nome.replace(/"/g, ''); }).join(', ') + ', no ar desde antes de ' + I.diaAno(0) + ')' : '');
  }

  // ---------- submenu fixo com âncoras (só as seções visíveis), com a seção atual destacada ----------
  var SECOES = [['aSecInd', 'Indicadores'], ['aSecAlertas', 'Alertas'], ['aSecRecom', 'Recomendações'], ['aSecMatriz', 'Matriz'], ['aSecTestes', 'Testes'],
    ['aSecCriativos', 'Criativos'], ['aSecGrupos', 'Formato e tema'], ['aSecVidaUtil', 'Vida útil'], ['aSecVida', 'Ciclo de vida'], ['aSecGoogle', 'Google']];
  function submenu() {
    $('aSubnav').innerHTML = SECOES.filter(function (x) { return !$(x[0]).hidden; }).map(function (x) {
      return '<a href="#' + x[0] + '" data-sec="' + x[0] + '">' + x[1] + '</a>';
    }).join('');
    marcarSecao();
  }
  function marcarSecao() {
    if ($('vAssets').hidden) return;
    var lim = $('aSubnav').getBoundingClientRect().bottom + 24, atual = null;
    Array.prototype.forEach.call($('aSubnav').children, function (a) { if ($(a.dataset.sec).getBoundingClientRect().top <= lim) atual = a.dataset.sec; });
    Array.prototype.forEach.call($('aSubnav').children, function (a) { a.classList.toggle('atual', a.dataset.sec === atual); if (a.dataset.sec === atual) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }

  // ---------- recomendações (IA): espaço reservado até a etapa 7 (lê window.IPE_TEXTOS, se existir) ----------
  function recomendacoes() {
    var TX = window.IPE_TEXTOS || {};
    var tx = TX.recomendacoesAssets && TX.recomendacoesAssets[estado.canal];
    if (tx && tx.length) {
      var J = (TX.base && TX.base.janela) || 30, P = window.IPE_ESTADO.periodo, avisos = [];
      if (P !== J) avisos.push('O texto analisa os últimos ' + J + ' dias; o filtro está em ' + P + ' dias. Mude para ' + J + ' dias para conferir os números.');
      if (estado.tipo !== 'Todos' || estado.campanha !== 'Todas' || estado.formato !== 'Todos' || estado.tema !== 'Todos')
        avisos.push('Os filtros de tipo, campanha, formato e tema não mudam este texto: ele vale para o canal escolhido.');
      $('aRecom').innerHTML = '<p class="diag-cab"><span class="marca-ia">IA</span> Ações priorizadas · análise de ' + I.dia(N - J) + ' a ' + I.diaAno(N - 1) + ' (' + J + ' dias) · escrita pelo Claude na montagem, a partir destes dados</p>' +
        (avisos.length ? '<p class="diag-aviso">' + avisos.join(' ') + '</p>' : '') +
        '<div class="diag-lista">' + tx.slice().sort(function (p, q) { return p.prioridade - q.prioridade; }).map(function (t) {
          return '<div class="diag-item"><span class="prio">' + t.prioridade + '</span><div><b>' + t.titulo + '</b> ' + t.fato +
            '<p class="diag-acao"><span>Ação:</span> ' + t.acao + '</p></div></div>';
        }).join('') + '</div>';
      return;
    }
    $('aRecom').innerHTML = '<div class="reservado"><span class="ico">' + I.icone('sobre') + '</span><div><b>Recomendações serão geradas na etapa 7</b>' +
      '<p>Aqui o Claude escreve o que fazer (o que produzir, pausar, testar ou reforçar) a partir dos alertas, da matriz e da seção Google. Os alertas acima não dependem da IA: são regras fixas, sempre com o número e a regra.</p></div></div>';
  }

  // ---------- render ----------
  var ultimo = null;
  function render() {
    var P = window.IPE_ESTADO.periodo, b = N, a = N - P, antA = N - 2 * P;
    listaCampanhas();
    opcoes('aFormato', FORMATOS, estado.formato, 'Todos os formatos');
    opcoes('aTema', TEMAS, estado.tema, 'Todos os temas');
    [['aSegCanal', 'canal'], ['aSegTipo', 'tipo']].forEach(function (p) {
      Array.prototype.forEach.call($(p[0]).children, function (x) { x.setAttribute('aria-pressed', x.dataset.v === estado[p[1]] ? 'true' : 'false'); });
    });
    var campTxt = estado.campanha === 'Todas' ? 'todas as campanhas' : campPorId[estado.campanha].nome + ' · ' + campPorId[estado.campanha].sistema;
    $('aSub').textContent = I.dia(a) + ' a ' + I.diaAno(b - 1) + ' · ' + (estado.canal === 'Todos' ? 'todos os canais' : estado.canal) + ' · ' + campTxt + ' · ' +
      (estado.tipo === 'Todos' ? 'todos os tipos' : estado.tipo) + (estado.formato !== 'Todos' ? ' · ' + estado.formato : '') + (estado.tema !== 'Todos' ? ' · ' + estado.tema : '') +
      ' · comparação com os ' + P + ' dias anteriores';
    var soGoogle = estado.canal === 'Google' || (estado.campanha !== 'Todas' && campPorId[estado.campanha].canal === 'Google');
    var sel = soGoogle ? [] : unidadesSel();
    var L = sel.length ? porCriativo(sel, a, b) : [];
    var vazio = !L.length;
    ['aSecInd', 'aSecAlertas', 'aSecMatriz', 'aSecTestes', 'aSecCriativos', 'aSecGrupos', 'aSecVidaUtil', 'aSecVida'].forEach(function (id) { $(id).hidden = vazio; });
    $('aVazio').innerHTML = vazio ? '<div class="reservado"><span class="ico">' + I.icone('sobre') + '</span><div><b>' + (soGoogle ? 'No Google, o criativo é o recurso' : 'Nenhum criativo nesta combinação') + '</b><p>' +
      (soGoogle ? 'O MMP não abre o Google por recurso: em App e PMax os números de cada recurso vêm do próprio Google Ads (sem CAC nem pLTV); no Search, o nível mais baixo é a palavra-chave. Os dois estão logo abaixo.' : 'Escolha outro canal, campanha, tipo, formato ou tema. Criativos com custo existem só na Meta e no TikTok.') + '</p></div></div>' : '';
    ultimo = { L: L, sel: sel, a: a, b: b };
    if (!vazio) {
      kpis(L, sel, a, b, antA);
      alertas(L, sel, a, b);
      matriz(L, sel, a, b);
      lista(L, a, b);
      grupos(L, a, b);
      cicloVida(L);
      retencao(L);
      testes(L);
      vidaUtil();
    }
    var nG = google(a, b, antA);
    recomendacoes();
    $('aAlertasGoogleLink').innerHTML = !vazio && estado.canal === 'Todos' && nG ?
      '<button type="button" class="alerta-link" data-alvo="aPainelAlertasG">+ ' + nG + (nG > 1 ? ' alertas' : ' alerta') + ' do Google, na seção Google ›</button>' : '';
    submenu();
  }

  function escolher(id) {
    if (!id || !ultimo) return;
    estado.sel = id;
    cicloVida(ultimo.L);
    lista(ultimo.L, ultimo.a, ultimo.b);
    $('aPainelVida').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function iniciar() {
    function botoes(id, lista, chave) {
      $(id).innerHTML = lista.map(function (v) { return '<button type="button" data-v="' + v + '" aria-pressed="false">' + v + '</button>'; }).join('');
      $(id).addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        estado[chave] = b.dataset.v; render();
      });
    }
    botoes('aSegCanal', ['Todos'].concat(D.canais), 'canal');
    botoes('aSegTipo', TIPOS, 'tipo');
    [['aCamp', 'campanha'], ['aFormato', 'formato'], ['aTema', 'tema']].forEach(function (p) {
      $(p[0]).addEventListener('change', function () { estado[p[1]] = $(p[0]).value; render(); });
    });
    $('segVista').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      estado.vista = b.dataset.m; lista(ultimo.L, ultimo.a, ultimo.b);
    });
    $('segGrupo').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      estado.grupo = b.dataset.m; grupos(ultimo.L, ultimo.a, ultimo.b);
    });
    $('aLista').addEventListener('click', function (e) {
      var el = e.target.closest('[data-id]'); if (el) escolher(el.dataset.id);
    });
    ['aAlertasG', 'aAlertasGoogleLink'].forEach(function (id) {
      $(id).addEventListener('click', function (e) {
        var el = e.target.closest('[data-alvo]'); if (el) $(el.dataset.alvo).scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    $('aTestes').addEventListener('click', function (e) {
      var el = e.target.closest('[data-id]'); if (el) escolher(el.dataset.id);
    });
    $('aSubnav').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-sec]'); if (!a) return;
      e.preventDefault(); $(a.dataset.sec).scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    window.addEventListener('scroll', marcarSecao, { passive: true });
    $('aAlertas').addEventListener('click', function (e) {
      var el = e.target.closest('[data-id]'); if (el) escolher(el.dataset.id);
    });
    $('aSelVida').addEventListener('change', function () { estado.sel = $('aSelVida').value; cicloVida(ultimo.L); lista(ultimo.L, ultimo.a, ultimo.b); });
    var dica = document.createElement('div'); dica.className = 'dica-flut'; dica.setAttribute('role', 'tooltip'); dica.hidden = true; document.body.appendChild(dica);
    $('vAssets').addEventListener('mouseover', function (e) {
      var el = e.target.closest('[data-dica]'); if (!el) { dica.hidden = true; return; }
      dica.textContent = el.dataset.dica; dica.hidden = false;
      var r = el.getBoundingClientRect(), w = dica.offsetWidth;
      dica.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      dica.style.top = (r.top - dica.offsetHeight - 6 < 4 ? r.bottom + 6 : r.top - dica.offsetHeight - 6) + 'px';
    });
    $('vAssets').addEventListener('mouseleave', function () { dica.hidden = true; });
    window.addEventListener('scroll', function () { dica.hidden = true; }, true);
    $('aRetChips').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var id = b.dataset.m, i = estado.ret.indexOf(id);
      if (i >= 0) { if (estado.ret.length > 1) estado.ret.splice(i, 1); }
      else { estado.ret.push(id); if (estado.ret.length > 3) estado.ret.shift(); }
      retencao(ultimo.L);
    });
  }

  // Usado pelo "Pergunte ao analista": abre a aba com o canal escolhido e os outros filtros limpos.
  function ir(f) {
    estado.canal = f.canal || 'Todos'; estado.tipo = 'Todos'; estado.campanha = 'Todas'; estado.formato = 'Todos'; estado.tema = 'Todos';
  }

  return { iniciar: iniciar, render: render, ir: ir };
})();
