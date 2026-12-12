// Aba Assets ("mesa de trabalho"): quais criativos funcionam, quais cansaram e o que produzir a seguir.
// Todo número vem de data/dados.js e toda regra (cansado, fraco, concentração, novo) de assets/js/regras.js.
// Google: o Google não informa custo por recurso; aparecem as palavras-chave do Search e os rótulos dos recursos.
window.IPE_ASSETS = (function () {
  var I = window.IPE;
  var D = I.D, R = I.R, RC = R.criativos, N = I.N, C = I.COR;
  var br = I.br, brl = I.brl, brl2 = I.brl2, pct = I.pct, tag = I.tag, delta = I.delta;
  var TIPOS = ['Todos', 'Instalação', 'Conta aberta', 'Web-to-app'];
  var estado = { canal: 'Todos', tipo: 'Todos', campanha: 'Todas', formato: 'Todos', tema: 'Todos', vista: 'tabela', grupo: 'formato', sel: null, ret: null };
  var NEUTRO = '#7F93A8';

  function $(id) { return document.getElementById(id); }
  function doCanal(cn) { return (cn === 'Meta' ? 'da ' : 'do ') + cn; }
  function diasTxt(cr) { return cr.ini === 0 ? N + '+' : String(N - cr.ini); }   // no ar desde antes do início da base
  function curto(t, n) { t = t.replace(/"/g, ''); if (t.length <= n) return t; var c = t.slice(0, n); return c.slice(0, c.lastIndexOf(' ')) + '…'; }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- cadastro ----------
  var ci = {}; D.campos.forEach(function (c, i) { ci[c] = i; });
  var grupoPorId = {}; D.grupos.forEach(function (g) { grupoPorId[g.id] = g; });
  var campPorId = {}; D.campanhas.forEach(function (c) { campPorId[c.id] = c; });
  var criPorId = {}; D.criativos.forEach(function (c) { criPorId[c.id] = c; });
  var idxDia = {}; D.periodo.dias.forEach(function (d, i) { idxDia[d] = i; });
  D.criativos.forEach(function (c) { c.ini = idxDia[c.estreia]; });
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
      var dias = N - cr.ini, cans = cansaco(lista, N);
      var fCtr = t.ctr <= m.ctr * (1 - RC.fraco.abaixoDaMedia), fHook = cr.video && t.hook <= m.hook * (1 - RC.fraco.abaixoDaMedia);
      var status = cans && cans.ok ? 'Cansado' : (fCtr || fHook) ? 'Fraco' : dias <= RC.novoDias ? 'Novo' : 'Ativo';
      return { id: id, cr: cr, lista: lista, t: t, dias: dias, cans: cans, fCtr: fCtr, fHook: fHook, med: m, status: status };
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

  // ---------- matriz de decisão: CTR x CAC contra a referência ----------
  function matriz(L, sel, a, b) {
    var T = totais(sel, a, b), ctrM = T.ctr * 100;
    var dados = L.filter(function (l) { return l.t.contas > 0; }).map(function (l) {
      return { value: [+(l.t.ctr * 100).toFixed(3), +l.t.cacIdx.toFixed(1), l.t.investimento], l: l, itemStyle: { color: C[l.cr.canal], opacity: 0.78, borderColor: '#111519', borderWidth: 1 } };
    });
    var xs = dados.map(function (d) { return d.value[0]; }), ys = dados.map(function (d) { return d.value[1]; });
    var PX = 0.3, xMin = Math.max(0, Math.floor(Math.min.apply(null, xs) / PX - 0.3) * PX), xMax = Math.ceil(Math.max.apply(null, xs) / PX + 0.3) * PX;
    xMin = +xMin.toFixed(1); xMax = +xMax.toFixed(1);
    var yMin = Math.floor(Math.min.apply(null, ys.concat([100])) / 10 - 1) * 10, yMax = Math.ceil(Math.max.apply(null, ys.concat([100])) / 10 + 1) * 10;
    var maxInv = Math.max.apply(null, dados.map(function (d) { return d.value[2]; }));
    var fonte = { color: C.mudo, fontFamily: 'IBM Plex Sans' };
    var top = dados.slice().sort(function (p, q) { return q.value[2] - p.value[2]; }).slice(0, 6).map(function (d) { return d.l.id; });
    function area(x0, y0, x1, y1, nome, pos) {
      return [{ name: nome, xAxis: x0, yAxis: y0, label: { position: pos } }, { xAxis: x1, yAxis: y1 }];
    }
    var gm = I.grafico('gMatriz', 'Matriz de decisão: CTR contra CAC em relação à referência; bolha = verba');
    if (!gm.__clique) { gm.__clique = true; gm.on('click', function (p) { if (p.data && p.data.l) escolher(p.data.l.id); }); }
    gm.setOption({
      grid: { left: 64, right: 24, top: 20, bottom: 48 },
      tooltip: Object.assign({ formatter: function (p) {
        var l = p.data.l; if (!l) return '';
        return '<b>' + esc(l.cr.nome) + '</b><br>' + l.cr.canal + ' · ' + l.cr.formato + ' · ' + l.cr.tema + '<br>CTR ' + pct(l.t.ctr, 2) + ' · CAC ' + brl2(l.t.cac) + ' (ref. ' + brl2(l.t.cacRef) + ', ' + br(l.t.cacIdx, 0) + ')<br>Verba ' + brl(l.t.investimento) + ' (' + pct(l.parte) + ') · ' + l.status;
      } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'value', min: xMin, max: xMax, interval: PX, name: 'CTR (%)', nameLocation: 'middle', nameGap: 28, nameTextStyle: fonte }, I.EIXO, { axisLabel: Object.assign({ formatter: function (v) { return br(v, 1) + '%'; } }, fonte) }),
      yAxis: Object.assign({ type: 'value', min: yMin, max: yMax, inverse: true, name: 'CAC x referência (100 = na referência; menor é melhor)', nameLocation: 'middle', nameGap: 44, nameTextStyle: fonte }, I.EIXO, { axisLabel: Object.assign({}, fonte) }),
      series: [{
        type: 'scatter', data: dados,
        symbolSize: function (v) { return 10 + 38 * Math.sqrt(v[2] / maxInv); },
        label: { show: true, position: 'right', distance: 6, color: '#C9D2DC', fontFamily: 'IBM Plex Sans', fontSize: 10.5, formatter: function (p) { return top.indexOf(p.data.l.id) >= 0 ? curto(p.data.l.cr.nome, 24) : ''; } },
        labelLayout: { hideOverlap: true },
        markLine: { silent: true, symbol: 'none', lineStyle: { color: C.mudo, type: 'dashed' }, label: Object.assign({}, fonte, { fontSize: 10.5 }),
          data: [{ xAxis: +ctrM.toFixed(3), label: { formatter: 'CTR médio ' + br(ctrM, 2) + '%', position: 'insideStartTop' } }, { yAxis: 100, label: { formatter: 'na referência', position: 'insideEndBottom' } }] },
        markArea: { silent: true, itemStyle: { color: 'rgba(0,0,0,0)' }, label: Object.assign({ fontSize: 11.5, fontWeight: 700, color: '#8FA0B3', padding: 6 }, { fontFamily: 'IBM Plex Sans' }),
          data: [
            area(ctrM, yMin, xMax, 100, 'Escalar', 'insideTopRight'),
            area(xMin, yMin, ctrM, 100, 'Converte, mas atrai pouco: testar ganchos', 'insideTopLeft'),
            area(ctrM, 100, xMax, yMax, 'Atrai, mas não converte: revisar a promessa', 'insideBottomRight'),
            area(xMin, 100, ctrM, yMax, 'Pausar', 'insideBottomLeft')
          ] }
      }]
    }, true);
    $('aNotaMatriz').textContent = 'Eixo vertical: CAC do criativo ÷ referência das campanhas onde rodou (iOS com iOS, Android com Android), em 100 = na referência; para cima é mais barato · linha vertical: CTR médio da seleção · bolha = verba · cor = canal · nomes nos 6 maiores';
  }

  // ---------- criativos: tabela ou cartões ----------
  var ST = { Cansado: 'cansado', Fraco: 'fraco', Novo: 'novo', Ativo: 'ativo' };
  function statusHtml(s) { return '<span class="st st-' + ST[s] + '">' + s + '</span>'; }
  function sparkCtr(l, a, b) {
    var cl = serie(l.lista, 'cliques'), im = serie(l.lista, 'impressoes'), v = [];
    for (var d = Math.max(a, l.cr.ini); d < b; d++) v.push(im[d] > 0 ? cl[d] / im[d] : 0);
    return v.length > 1 ? I.spark(v, l.status === 'Cansado' ? '#FB7185' : NEUTRO, 84, 24) : '';
  }
  function celCac(t) {
    if (!(t.contas > 0)) return '<span class="n">—</span>';
    var d = I.distancia(t.cac, t.cacRef, brl2(t.cacRef), { menorMelhor: true });
    return '<span class="n">' + brl2(t.cac) + '</span><br>' + tag({ texto: d.texto.replace('da meta de', 'de'), cls: d.cls });
  }
  function lista(L, a, b) {
    var maxInv = L.length ? L[0].t.investimento : 1;
    Array.prototype.forEach.call($('segVista').children, function (x) { x.setAttribute('aria-pressed', x.dataset.m === estado.vista ? 'true' : 'false'); });
    if (estado.vista === 'cartoes') {
      $('aLista').innerHTML = '<div class="cartoes">' + L.map(function (l) {
        var t = l.t;
        return '<button type="button" class="cartao-cr' + (l.id === estado.sel ? ' ativo' : '') + '" data-id="' + l.id + '">' +
          '<span class="topo"><span class="dot ' + l.cr.canal + '"></span><b>' + esc(l.cr.nome) + '</b>' + statusHtml(l.status) + '</span>' +
          '<span class="meta">' + l.cr.canal + ' · ' + esc(l.cr.formato) + ' · ' + esc(l.cr.tema) + ' · ' + diasTxt(l.cr) + ' dias no ar</span>' +
          '<span class="nums"><span><small>Verba</small><b>' + brl(t.investimento) + '</b><i>' + pct(l.parte) + '</i></span><span><small>CTR</small><b>' + pct(t.ctr, 2) + '</b></span>' +
          '<span><small>Hook</small><b>' + (l.cr.video ? pct(t.hook) : '—') + '</b></span><span><small>CAC</small><b>' + (t.contas > 0 ? brl2(t.cac) : '—') + '</b><i>' + (t.cacIdx ? 'índice ' + br(t.cacIdx, 0) + ' (ref. = 100)' : '') + '</i></span>' +
          '<span><small>Freq.</small><b>' + br(t.freq, 1) + '</b></span><span><small>pLTV/CAC</small><b>' + br(t.pltvCac, 2) + '</b></span></span>' +
          '<span class="sp">' + sparkCtr(l, a, b) + '<small>CTR por dia</small></span></button>';
      }).join('') + '</div>';
    } else {
      var h = '<table class="tabela cri"><thead><tr><th class="e">Criativo</th><th class="d">Dias<br>no ar</th><th class="d">Verba</th><th class="d">CTR</th><th class="d">Hook</th><th class="d" title="Visualizações até o fim ÷ visualizações de 3 s">Ret.<br>100%</th><th class="d">Freq.</th><th class="d">CPI</th><th class="d">Inst.<br>› conta</th><th class="d">Contas</th><th class="d" title="CAC contra a referência das campanhas onde o criativo rodou">CAC</th><th class="d">pLTV/<br>CAC</th><th>CTR por dia</th><th>Status</th></tr></thead><tbody>';
      L.forEach(function (l) {
        var t = l.t, v = l.cr.video;
        h += '<tr class="camp' + (l.id === estado.sel ? ' sel' : '') + '" data-id="' + l.id + '"><td class="e"><span class="nome"><b>' + esc(l.cr.nome) + '</b><small><span class="dot ' + l.cr.canal + '"></span>' + l.cr.canal + ' · ' + esc(l.cr.formato) + ' · ' + esc(l.cr.tema) + '</small></span></td>' +
          '<td class="d n">' + diasTxt(l.cr) + '</td>' +
          '<td class="d"><span class="n">' + brl(t.investimento) + '</span> <small class="muted">' + pct(l.parte) + '</small><span class="cb"><i style="width:' + Math.max(2, t.investimento / maxInv * 100).toFixed(1) + '%"></i></span></td>' +
          '<td class="d n">' + pct(t.ctr, 2) + '</td><td class="d n">' + (v ? pct(t.hook) : '—') + '</td><td class="d n">' + (v ? pct(t.ret100) : '—') + '</td>' +
          '<td class="d n">' + br(t.freq, 1) + '</td><td class="d n">' + brl2(t.cpi) + '</td><td class="d n">' + pct(t.instConta) + '</td><td class="d n">' + br(t.contas) + '</td>' +
          '<td class="d">' + celCac(t) + '</td><td class="d n">' + br(t.pltvCac, 2) + '</td><td class="sp">' + sparkCtr(l, a, b) + '</td><td>' + statusHtml(l.status) + '</td></tr>';
      });
      $('aLista').innerHTML = h + '</tbody></table>';
    }
    $('aNotaLista').textContent = 'Ordenados por verba no período · ' + N + '+ dias = no ar desde antes de ' + I.diaAno(0) + ' · Novo = estreou há ' + RC.novoDias + ' dias ou menos · status por regra fixa (Cansado › Fraco › Novo › Ativo) · CAC contra a referência das campanhas onde rodou · clique para ver o ciclo de vida';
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
    for (var d = l.cr.ini + J - 1; d < N; d++) {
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
      return '<div class="rk' + (l.fHook ? ' fraco' : '') + '"><span class="pos">' + (i + 1) + '</span><span class="nm"><b>' + esc(l.cr.nome) + '</b><small><span class="dot ' + l.cr.canal + '"></span>' + l.cr.canal + ' · ' + esc(l.cr.formato) + '</small></span>' +
        '<span class="br"><i style="width:' + (l.t.hook / mx * 100).toFixed(1) + '%"></i><u style="left:' + (m / mx * 100).toFixed(1) + '%" title="média ' + doCanal(l.cr.canal) + ': ' + pct(m) + '"></u></span><span class="vl">' + pct(l.t.hook) + '</span></div>';
    }).join('');
    $('aNotaHook').textContent = 'Visualizações de 3 s ÷ impressões no período · traço = média do canal · em âmbar, abaixo da regra de "fraco"';
  }

  // ---------- Google: palavras-chave do Search e recursos de App/PMax ----------
  function google(a, b) {
    var mostrar = estado.canal === 'Todos' || estado.canal === 'Google';
    $('aSecGoogle').hidden = !mostrar;
    if (!mostrar) return;
    var campsG = D.campanhas.filter(function (c) { return c.canal === 'Google' && campOk(c); });
    var temSearch = campsG.some(function (c) { return c.nome.indexOf('Search') === 0; });
    $('aPainelPalavras').hidden = !temSearch;
    if (temSearch) {
      var ref = R.cacReferenciaCampanha.c05;
      var ls = UNI.filter(function (x) { return x.u.tipo === 'palavra' && porU[x.i]; }).map(function (x) {
        var inv = soma([x], 'investimento', a, b), cl = soma([x], 'cliques', a, b), co = soma([x], 'contas', a, b);
        return { x: x, inv: inv, cl: cl, co: co };
      }).sort(function (p, q) { return q.inv - p.inv; }).slice(0, 10);
      var mx = ls[0].inv;
      var h = '<table class="tabela"><thead><tr><th class="e">Palavra-chave</th><th class="e">Grupo</th><th class="d">Investimento</th><th class="d">Cliques</th><th class="d">CPC</th><th class="d">Contas</th><th class="d">CAC</th></tr></thead><tbody>';
      ls.forEach(function (l) {
        var cac = l.inv / l.co, d = I.distancia(cac, ref, 'R$ ' + br(ref), { menorMelhor: true });
        h += '<tr><td class="e"><span class="nome"><b>' + esc(l.x.u.palavra) + '</b></span></td><td class="e muted">' + esc(l.x.g.nome) + '</td>' +
          '<td class="d"><span class="n">' + brl(l.inv) + '</span><span class="cb"><i style="width:' + Math.max(2, l.inv / mx * 100).toFixed(1) + '%"></i></span></td>' +
          '<td class="d n">' + br(l.cl) + '</td><td class="d n">' + brl2(l.inv / l.cl) + '</td><td class="d n">' + br(l.co) + '</td>' +
          '<td class="d"><span class="n">' + brl2(cac) + '</span><br>' + tag({ texto: d.texto.replace('da meta de', 'da ref. de'), cls: d.cls }) + '</td></tr>';
      });
      $('aPalavras').innerHTML = h + '</tbody></table>';
      $('aNotaPalavras').textContent = 'Search · Genérico (web-to-app), as 10 maiores por investimento no período · CAC contra a referência da campanha (R$ ' + br(ref) + ')';
    }
    // recursos: rótulo do Google; impressões estimadas = impressões da campanha no período x participação do recurso
    var impC = impressoesCampanha(a, b);
    var rec = {};
    D.recursos_google.forEach(function (r) {
      var c = campPorId[r.campanha]; if (!campOk(c) || c.nome.indexOf('Search') === 0) return;
      var k = c.nome + '|' + r.tipo + '|' + r.texto;
      if (!rec[k]) rec[k] = { campanha: c.nome, tipo: r.tipo, texto: r.texto, rotulo: r.rotulo, imp: 0, sist: [] };
      rec[k].imp += impC[c.id] * r.impressoes_parte; rec[k].sist.push(c.sistema);
    });
    var ROT = { Melhor: 0, Bom: 1, Baixo: 2, Aprendendo: 3 };
    var rs = Object.keys(rec).map(function (k) { return rec[k]; }).sort(function (p, q) { return p.campanha.localeCompare(q.campanha) || ROT[p.rotulo] - ROT[q.rotulo] || q.imp - p.imp; });
    $('aPainelRecursos').hidden = !rs.length;
    var hr = '<table class="tabela rec"><thead><tr><th class="e">Recurso</th><th class="e">Campanha</th><th class="e">Tipo</th><th class="d" title="Impressões da campanha no período x participação do recurso">Impressões (est.)</th><th>Rótulo do Google</th></tr></thead><tbody>';
    rs.forEach(function (r) {
      hr += '<tr><td class="e txt"><b>' + esc(r.texto) + '</b></td><td class="e muted">' + esc(r.campanha) + ' · ' + uniq(r.sist).join(' e ') + '</td><td class="e muted">' + esc(r.tipo) + '</td><td class="d n">' + I.mil(r.imp) + '</td><td><span class="rot rot-' + r.rotulo.toLowerCase() + '">' + r.rotulo + '</span></td></tr>';
    });
    $('aRecursos').innerHTML = hr + '</tbody></table>';
    $('aNotaRecursos').textContent = 'O Google não informa custo nem CAC por recurso em App e PMax: só o rótulo de desempenho (Melhor, Bom, Baixo, Aprendendo) e a participação nas impressões · Android e iOS somados';
  }
  var _impCache = {};
  function impressoesCampanha(a, b) {
    var k = a + ':' + b; if (_impCache[k]) return _impCache[k];
    var r = {};
    D.linhas.forEach(function (l) {
      if (l[ci.dia] < a || l[ci.dia] >= b) return;
      var c = grupoPorId[D.unidades[l[ci.unidade]].grupo].campanha;
      r[c] = (r[c] || 0) + l[ci.impressoes];
    });
    return (_impCache[k] = r);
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
    ['aSecInd', 'aSecAlertas', 'aSecMatriz', 'aSecCriativos', 'aSecGrupos', 'aSecVida'].forEach(function (id) { $(id).hidden = vazio; });
    $('aVazio').innerHTML = vazio ? '<div class="reservado"><span class="ico">' + I.icone('sobre') + '</span><div><b>' + (soGoogle ? 'O Google não informa custo por criativo' : 'Nenhum criativo nesta combinação') + '</b><p>' +
      (soGoogle ? 'Em App e PMax o Google mostra só o rótulo de desempenho de cada recurso; no Search, o nível mais baixo com custo é a palavra-chave. Os dois estão logo abaixo.' : 'Escolha outro canal, campanha, tipo, formato ou tema. Criativos com custo existem só na Meta e no TikTok.') + '</p></div></div>' : '';
    ultimo = { L: L, sel: sel, a: a, b: b };
    if (!vazio) {
      kpis(L, sel, a, b, antA);
      alertas(L, sel, a, b);
      matriz(L, sel, a, b);
      lista(L, a, b);
      grupos(L, a, b);
      cicloVida(L);
      retencao(L);
    }
    google(a, b);
  }

  function escolher(id) {
    if (!id || !ultimo) return;
    estado.sel = id;
    cicloVida(ultimo.L);
    lista(ultimo.L, ultimo.a, ultimo.b);
    $('aPainelVida').scrollIntoView({ behavior: 'smooth', block: 'center' });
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
    $('aAlertas').addEventListener('click', function (e) {
      var el = e.target.closest('[data-id]'); if (el) escolher(el.dataset.id);
    });
    $('aSelVida').addEventListener('change', function () { estado.sel = $('aSelVida').value; cicloVida(ultimo.L); lista(ultimo.L, ultimo.a, ultimo.b); });
    $('aRetChips').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var id = b.dataset.m, i = estado.ret.indexOf(id);
      if (i >= 0) { if (estado.ret.length > 1) estado.ret.splice(i, 1); }
      else { estado.ret.push(id); if (estado.ret.length > 3) estado.ret.shift(); }
      retencao(ultimo.L);
    });
  }

  return { iniciar: iniciar, render: render };
})();
