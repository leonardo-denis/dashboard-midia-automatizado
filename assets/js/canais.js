// Aba Canais ("mesa de trabalho"): calma, cor só para selo, alerta e distância da meta.
// Todo número vem de data/dados.js (via IPE) e toda meta/selo de assets/js/regras.js.
// Diagnóstico e Explicar: espaço reservado até a etapa 7 (lê window.IPE_TEXTOS, se existir).
window.IPE_CANAIS = (function () {
  var I = window.IPE;
  var D = I.D, R = I.R, M = R.metas, MC = R.metasCanal, N = I.N, C = I.COR;
  var br = I.br, brl = I.brl, brl2 = I.brl2, pct = I.pct, tag = I.tag, delta = I.delta;
  var SISTEMAS = ['Todos', 'iOS', 'Android', 'Web'];
  var estado = { canal: 'Todos', sistema: 'Todos', abertas: {} };
  var NEUTRO = '#7F93A8';

  function $(id) { return document.getElementById(id); }

  // ---------- agregação: uma passada nas linhas, por campanha, grupo e palavra-chave ----------
  var ci = {}; D.campos.forEach(function (c, i) { ci[c] = i; });
  var MET = ['investimento', 'impressoes', 'cliques', 'visitas', 'instalacoes', 'contas', 'depositos', 'pltv'];
  var DIN = { investimento: 1, pltv: 1 };
  var campPorId = {}; D.campanhas.forEach(function (c) { campPorId[c.id] = c; });
  var grupoPorId = {}; D.grupos.forEach(function (g) { grupoPorId[g.id] = g; });
  var agg = {};
  function pega(k) {
    if (!agg[k]) {
      agg[k] = {};
      MET.concat(['freqImp', 'impFreq']).forEach(function (m) { agg[k][m] = new Float64Array(N); });
    }
    return agg[k];
  }
  D.linhas.forEach(function (l) {
    var u = D.unidades[l[ci.unidade]], g = grupoPorId[u.grupo], d = l[ci.dia];
    var chaves = ['c:' + g.campanha, 'g:' + g.id];
    if (u.tipo === 'palavra') chaves.push('k:' + u.id);
    var f = l[ci.frequencia] / 100, imp = l[ci.impressoes];
    chaves.forEach(function (k) {
      var a = pega(k);
      MET.forEach(function (m) { a[m][d] += l[ci[m]] / (DIN[m] ? 100 : 1); });
      if (f > 0) { a.freqImp[d] += f * imp; a.impFreq[d] += imp; }
    });
  });

  function soma(chave, m, ini, fim) { var s = agg[chave][m], t = 0; for (var i = ini; i < fim; i++) t += s[i]; return t; }
  function somaLista(chaves, m, ini, fim) { return chaves.reduce(function (t, k) { return t + soma(k, m, ini, fim); }, 0); }
  function serieLista(chaves, m) {
    var r = new Float64Array(N);
    chaves.forEach(function (k) { var s = agg[k][m]; for (var i = 0; i < N; i++) r[i] += s[i]; });
    return r;
  }
  function totais(chaves, ini, fim) {
    var t = {};
    MET.forEach(function (m) { t[m] = somaLista(chaves, m, ini, fim); });
    t.cac = t.investimento / t.contas;
    t.custoDeposito = t.investimento / t.depositos;
    t.ativacao = t.depositos / t.contas;
    t.pltvCac = t.pltv / t.investimento;
    var fi = somaLista(chaves, 'freqImp', ini, fim), iw = somaLista(chaves, 'impFreq', ini, fim);
    t.freq = iw > 0 ? fi / iw : null;   // média ponderada pelas impressões; Google não tem (null)
    return t;
  }

  function campanhasSel() {
    return D.campanhas.filter(function (c) {
      return (estado.canal === 'Todos' || c.canal === estado.canal) && (estado.sistema === 'Todos' || c.sistema === estado.sistema);
    });
  }
  function chavesC(camps) { return camps.map(function (c) { return 'c:' + c.id; }); }

  // CAC de referência da seleção. Tudo (Todos x Todos): meta do sistema (R$ 25). Um canal inteiro: referência do canal.
  // Com sistema escolhido: média das referências de cada campanha, ponderada pelo investimento (verba ÷ contas esperadas).
  function refCac(camps, ini, fim) {
    if (estado.sistema === 'Todos') return estado.canal === 'Todos' ? M.cac : MC[estado.canal].cacReferencia;
    var inv = 0, esperadas = 0;
    camps.forEach(function (c) {
      var i = soma('c:' + c.id, 'investimento', ini, fim);
      inv += i; esperadas += i / R.cacReferenciaCampanha[c.id];
    });
    return inv / esperadas;
  }
  function refTxt(v) { return 'R$ ' + (Math.abs(v - Math.round(v)) < 0.005 ? br(Math.round(v)) : br(v, 2)); }
  function comoRef(texto, global) { return global ? texto : texto.replace('da meta de', 'da ref. de'); }

  // ---------- indicadores ----------
  function kpis(camps, ini, fim, antIni) {
    var ch = chavesC(camps), T = totais(ch, ini, fim), A = totais(ch, antIni, ini);
    var esc = (fim - ini) / R.diasMes;
    var global = estado.sistema === 'Todos' && estado.canal === 'Todos';
    var temMeta = estado.sistema === 'Todos';
    var mInv = temMeta ? (estado.canal === 'Todos' ? M.investimento : MC[estado.canal].investimento) * esc : null;
    var mCont = temMeta ? (estado.canal === 'Todos' ? M.contas : MC[estado.canal].contas) * esc : null;
    var ref = refCac(camps, ini, fim);
    var semMeta = { texto: 'sem meta por sistema', cls: 'neu', plano: true };

    var pl = T.pltvCac, plTag;
    if (pl >= M.pltvCacMin && pl <= M.pltvCacMax) plTag = { texto: 'dentro da faixa de ' + br(M.pltvCacMin, 2) + ' a ' + br(M.pltvCacMax, 2), cls: 'ok' };
    else if (pl > M.pltvCacMax) plTag = { texto: br(pl - M.pltvCacMax, 2) + ' acima do teto de ' + br(M.pltvCacMax, 2), cls: 'ok' };
    else plTag = { texto: br(M.pltvCacMin - pl, 2) + ' abaixo do piso de ' + br(M.pltvCacMin, 2), cls: M.pltvCacMin - pl < 0.1 ? 'warn' : 'bad' };

    var pp = T.ativacao - A.ativacao;
    var dAtiv = '<span class="dl ' + (pp >= 0 ? 'up' : 'dn') + '">' + (pp >= 0 ? '+' : '−') + br(Math.abs(pp) * 100, 1) + ' p.p. <small>vs. anterior</small></span>';
    var dCac = I.distancia(T.cac, ref, refTxt(ref), { menorMelhor: true });
    dCac.texto = comoRef(dCac.texto, global);
    var lista = [
      { lb: 'Investimento', v: brl(T.investimento), t: I.brlInt(T.investimento), tag: mInv ? I.distancia(T.investimento, mInv, 'R$ ' + I.milMeta(mInv), { neutro: true }) : semMeta, d: delta(T.investimento, A.investimento, false, true) },
      { lb: 'Contas abertas', v: br(T.contas), tag: mCont ? I.distancia(T.contas, mCont, I.milMeta(mCont)) : semMeta, d: delta(T.contas, A.contas) },
      { lb: 'CAC (custo por conta)', v: brl2(T.cac), tag: dCac, d: delta(T.cac, A.cac, true) },
      { lb: 'Custo por 1º depósito', v: brl2(T.custoDeposito), tag: I.distancia(T.custoDeposito, M.custoDeposito, 'R$ ' + I.milMeta(M.custoDeposito), { menorMelhor: true }), d: delta(T.custoDeposito, A.custoDeposito, true) },
      { lb: 'Ativação', v: pct(T.ativacao), tag: I.distancia(T.ativacao, M.ativacao, pct(M.ativacao, 0), { pp: true }), d: dAtiv },
      { lb: 'pLTV/CAC (180 dias)', v: br(pl, 2), tag: plTag, d: delta(pl, A.pltvCac) }
    ];
    $('cKpis').innerHTML = lista.map(function (k) {
      return '<article class="kpi"><span class="lb">' + k.lb + '</span><span class="v"' + (k.t ? ' title="' + k.t + '"' : '') + '>' + k.v + '</span>' +
        '<span class="m">' + (k.tag.plano ? '<span class="sem-meta">' + k.tag.texto + '</span>' : tag(k.tag)) + '</span>' + k.d + '</article>';
    }).join('');
    return { T: T, ref: ref, global: global };
  }

  // ---------- diagnóstico (reservado) ----------
  function diagnostico() {
    var tx = window.IPE_TEXTOS && window.IPE_TEXTOS.diagnostico && window.IPE_TEXTOS.diagnostico[estado.canal];
    if (tx && tx.length) {
      $('cDiag').innerHTML = '<div class="diag-lista">' + tx.map(function (t) {
        return '<div class="diag-item"><span class="ico">' + I.icone('barras') + '</span><span>' + t + '</span></div>';
      }).join('') + '</div>';
      return;
    }
    $('cDiag').innerHTML = '<div class="reservado"><span class="ico">' + I.icone('sobre') + '</span><div><b>Diagnóstico será gerado na etapa 7</b>' +
      '<p>Aqui entram as recomendações do canal escolhido, escritas pelo Claude e salvas na página. Os selos da tabela abaixo já seguem a regra fixa de pLTV/CAC.</p></div></div>';
  }

  // ---------- tabela de campanhas ----------
  var SELO_COR = { Escalar: 'escalar', Otimizar: 'otimizar', Pausar: 'pausar' };
  function celCac(t, ref, comDist) {
    var h = '<span class="n">' + brl2(t.cac) + '</span>';
    if (comDist) {
      var d = I.distancia(t.cac, ref, refTxt(ref), { menorMelhor: true });
      h += '<br>' + tag({ texto: d.texto.replace('da meta de', 'da ref. de'), cls: d.cls });
    }
    return h;
  }
  function tabela(camps, ini, fim) {
    var linhas = camps.map(function (c) {
      return { c: c, t: totais(['c:' + c.id], ini, fim), ch: ['c:' + c.id] };
    }).sort(function (a, b) { return b.t.investimento - a.t.investimento; });
    var maxInv = Math.max.apply(null, linhas.map(function (l) { return l.t.investimento; }));
    var tot = totais(chavesC(camps), ini, fim);
    function trend(chaves) {
      var s = serieLista(chaves, 'contas');
      return I.spark(Array.prototype.slice.call(s, ini, fim), NEUTRO, 84, 24);
    }
    function freqTxt(t) { return t.freq === null ? '—' : br(t.freq, 1); }
    function barra(v, mx) { return '<span class="cb"><i style="width:' + Math.max(2, v / mx * 100).toFixed(1) + '%"></i></span>'; }

    var h = '<table class="tabela"><thead><tr><th class="e">Campanha</th><th class="d">Investimento</th><th class="d">Contas</th><th class="d">CAC</th><th class="d">pLTV/CAC</th><th class="d">Freq.</th><th>Contas por dia</th><th>Selo</th><th></th></tr></thead><tbody>';
    linhas.forEach(function (l) {
      var c = l.c, t = l.t, ref = R.cacReferenciaCampanha[c.id], aberta = !!estado.abertas[c.id], selo = R.selo(t.pltvCac);
      h += '<tr class="camp" data-id="' + c.id + '"><td class="e"><button type="button" class="chev" aria-expanded="' + aberta + '" aria-label="' + (aberta ? 'Fechar' : 'Abrir') + ' grupos de ' + c.canal + ' ' + c.nome + ' ' + c.sistema + '"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1.5 7 5 3 8.5"/></svg></button>' +
        '<span class="nome"><b>' + c.nome + '</b><small>' + c.canal + ' · ' + c.sistema + '</small></span></td>' +
        '<td class="d"><span class="n">' + brl(t.investimento) + '</span>' + barra(t.investimento, maxInv) + '</td>' +
        '<td class="d n">' + br(t.contas) + '</td>' +
        '<td class="d">' + celCac(t, ref, true) + '</td>' +
        '<td class="d n">' + br(t.pltvCac, 2) + '</td>' +
        '<td class="d n">' + freqTxt(t) + '</td>' +
        '<td class="sp">' + trend(l.ch) + '</td>' +
        '<td><span class="selo ' + SELO_COR[selo] + '">' + selo + '</span></td>' +
        '<td class="d"><button type="button" class="explicar" disabled title="O botão Explicar chega na etapa 7">Explicar</button></td></tr>';
      if (aberta) {
        var grupos = D.grupos.filter(function (g) { return g.campanha === c.id; });
        var maxG = Math.max.apply(null, grupos.map(function (g) { return soma('g:' + g.id, 'investimento', ini, fim); }));
        grupos.forEach(function (g) {
          var tg = totais(['g:' + g.id], ini, fim);
          h += '<tr class="grupo"><td class="e"><span class="nome rec"><b>' + g.nome + '</b></span></td>' +
            '<td class="d"><span class="n">' + brl(tg.investimento) + '</span>' + barra(tg.investimento, maxG) + '</td>' +
            '<td class="d n">' + br(tg.contas) + '</td><td class="d">' + celCac(tg, ref, false) + '</td>' +
            '<td class="d n">' + br(tg.pltvCac, 2) + '</td><td class="d n">' + freqTxt(tg) + '</td>' +
            '<td class="sp">' + trend(['g:' + g.id]) + '</td><td></td><td></td></tr>';
        });
      }
    });
    h += '<tr class="total"><td class="e"><span class="nome"><b>Total da seleção</b></span></td><td class="d n">' + brl(tot.investimento) + '</td><td class="d n">' + br(tot.contas) + '</td>' +
      '<td class="d n">' + brl2(tot.cac) + '</td><td class="d n">' + br(tot.pltvCac, 2) + '</td><td class="d n">' + freqTxt(tot) + '</td><td></td><td></td><td></td></tr>';
    $('cTabela').innerHTML = h + '</tbody></table>';
    $('cNotaTabela').textContent = 'Selo pela regra fixa de pLTV/CAC: acima de 1,5 Escalar, de 1,0 a 1,5 Otimizar, abaixo de 1,0 Pausar · CAC contra a referência do mesmo canal e sistema · clique na campanha para ver os grupos';
  }

  // ---------- gráficos ----------
  function graficoCac(camps, ini, fim, ref) {
    var inv = serieLista(chavesC(camps), 'investimento'), con = serieLista(chavesC(camps), 'contas');
    var x = [], y = [];
    for (var i = ini; i < fim; i++) { x.push(I.dia(i)); y.push(con[i] > 0 ? +(inv[i] / con[i]).toFixed(2) : null); }
    var vals = y.filter(function (v) { return v !== null; });
    var mn = Math.floor(Math.min.apply(null, vals.concat([ref])) - 2), mx = Math.ceil(Math.max.apply(null, vals.concat([ref])) + 2);
    I.grafico('gCacDia', 'CAC diário no período, com referência de ' + brl2(ref)).setOption({
      grid: { left: 52, right: 14, top: 22, bottom: 24 },
      tooltip: Object.assign({ trigger: 'axis', formatter: function (p) { return p[0].axisValue + '<br>CAC ' + (p[0].value === null || p[0].value === undefined ? '—' : brl2(p[0].value)); } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'category', data: x }, I.EIXO, { splitLine: { show: false }, axisLabel: { color: C.mudo, fontFamily: 'IBM Plex Sans', hideOverlap: true } }),
      yAxis: Object.assign({ type: 'value', min: mn, max: mx, scale: true }, I.EIXO, { axisLabel: { color: C.mudo, fontFamily: 'IBM Plex Sans', formatter: function (v) { return 'R$ ' + br(v); } } }),
      series: [{
        name: 'CAC', type: 'line', data: y, showSymbol: false, smooth: false, lineStyle: { color: '#C9D3DE', width: 1.8 }, itemStyle: { color: '#C9D3DE' },
        markLine: { silent: true, symbol: 'none', lineStyle: { color: C.mudo, type: 'dashed' }, label: { color: C.mudo, fontFamily: 'IBM Plex Sans', position: 'insideEndTop', formatter: (estado.sistema === 'Todos' && estado.canal === 'Todos' ? 'meta ' : 'ref. ') + refTxt(ref) }, data: [{ yAxis: ref }] }
      }]
    }, true);
    $('cNotaCac').textContent = 'Investimento ÷ contas de cada dia · tracejado = ' + (estado.sistema === 'Todos' && estado.canal === 'Todos' ? 'meta' : 'referência') + ' de ' + refTxt(ref);
  }

  // 13 semanas completas (domingo a sábado), ignora o filtro de período
  function graficoMapa(camps) {
    var ch = chavesC(camps), con = serieLista(ch, 'contas');
    var ultSab = N - 1; while (I.diaSemana(ultSab) !== 6) ultSab--;
    var primDom = ultSab - 6 - 7 * 12, semanas = [], dados = [], mx = 0, mn = Infinity;
    for (var w = 0; w < 13; w++) {
      semanas.push(I.dia(primDom + 7 * w));
      for (var d = 0; d < 7; d++) {
        var v = con[primDom + 7 * w + d]; mx = Math.max(mx, v); mn = Math.min(mn, v);
        dados.push([w, d, v]);
      }
    }
    I.grafico('gMapa', 'Mapa de contas por dia da semana nas 13 últimas semanas completas, de ' + I.diaAno(primDom) + ' a ' + I.diaAno(ultSab)).setOption({
      grid: { left: 46, right: 10, top: 8, bottom: 34 },
      tooltip: Object.assign({ position: 'top', formatter: function (p) {
        var idx = primDom + 7 * p.value[0] + p.value[1];
        return I.diaAno(idx) + ' (' + I.NOME_DIA[p.value[1]] + ')<br><b>' + br(p.value[2]) + '</b> contas';
      } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'category', data: semanas, splitArea: { show: false }, name: 'semana começando em', nameLocation: 'middle', nameGap: 24, nameTextStyle: { color: C.mudo, fontFamily: 'IBM Plex Sans', fontSize: 11 } }, I.EIXO, { splitLine: { show: false }, axisLabel: { color: C.mudo, fontFamily: 'IBM Plex Sans', fontSize: 10, interval: 1 } }),
      yAxis: Object.assign({ type: 'category', data: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], inverse: true, splitArea: { show: false } }, I.EIXO, { splitLine: { show: false }, axisLabel: { color: C.mudo, fontFamily: 'IBM Plex Sans' } }),
      visualMap: { show: false, min: mn, max: mx, inRange: { color: ['#1E2A36', '#2C4258', '#41607F', '#5F86AB'] } },
      series: [{
        type: 'heatmap', data: dados,
        label: { show: true, color: '#E6EDF4', fontFamily: 'IBM Plex Sans', fontSize: 10, formatter: function (p) { return br(p.value[2]); } },
        itemStyle: { borderColor: '#1A2027', borderWidth: 2, borderRadius: 2 }, emphasis: { itemStyle: { borderColor: '#FFF8E1' } }
      }]
    }, true);
    $('cNotaMapa').textContent = 'Últimas 13 semanas completas (' + I.diaAno(primDom) + ' a ' + I.diaAno(ultSab) + '), sempre fixas · mais claro = mais contas';
  }

  // ---------- palavras-chave (Google Search) ----------
  function palavras(ini, fim) {
    var mostrar = (estado.canal === 'Todos' || estado.canal === 'Google') && (estado.sistema === 'Todos' || estado.sistema === 'Web');
    $('cSecPalavras').hidden = !mostrar;
    if (!mostrar) return;
    var ref = R.cacReferenciaCampanha.c05;
    var ls = D.unidades.filter(function (u) { return u.tipo === 'palavra'; }).map(function (u) {
      return { u: u, g: grupoPorId[u.grupo], t: totais(['k:' + u.id], ini, fim) };
    }).sort(function (a, b) { return b.t.investimento - a.t.investimento; }).slice(0, 10);
    var mx = Math.max.apply(null, ls.map(function (l) { return l.t.investimento; }));
    var h = '<table class="tabela"><thead><tr><th class="e">Palavra-chave</th><th class="e">Grupo</th><th class="d">Investimento</th><th class="d">Cliques</th><th class="d">CPC</th><th class="d">Contas</th><th class="d">CAC</th></tr></thead><tbody>';
    ls.forEach(function (l) {
      var t = l.t, d = I.distancia(t.cac, ref, refTxt(ref), { menorMelhor: true });
      h += '<tr><td class="e"><span class="nome"><b>' + l.u.palavra + '</b></span></td><td class="e muted">' + l.g.nome + '</td>' +
        '<td class="d"><span class="n">' + brl(t.investimento) + '</span><span class="cb"><i style="width:' + Math.max(2, t.investimento / mx * 100).toFixed(1) + '%"></i></span></td>' +
        '<td class="d n">' + br(t.cliques) + '</td><td class="d n">' + brl2(t.investimento / t.cliques) + '</td><td class="d n">' + br(t.contas) + '</td>' +
        '<td class="d"><span class="n">' + brl2(t.cac) + '</span><br>' + tag({ texto: d.texto.replace('da meta de', 'da ref. de'), cls: d.cls }) + '</td></tr>';
    });
    $('cPalavras').innerHTML = h + '</tbody></table>';
    $('cNotaPalavras').textContent = 'Search · Genérico, em web-to-app, ordenadas por investimento · CAC contra a referência da campanha (' + refTxt(ref) + ')';
  }

  // ---------- quadro SKAN (só no filtro iOS) ----------
  function skan(camps) {
    var mostrar = estado.sistema === 'iOS';
    $('cSecSkan').hidden = !mostrar;
    if (!mostrar) return;
    var con = serieLista(chavesC(camps), 'contas'), n = D.skan.dias_atrasados, comp = D.skan.completude;
    var ini7 = N - n - 7, media = 0;
    for (var i = ini7; i < N - n; i++) media += con[i] / 7;
    var h = '<table class="tabela"><thead><tr><th class="e">Dia</th><th class="d">Contas registradas</th><th class="d">Média dos 7 dias anteriores ao atraso</th><th class="d">% da média</th><th class="d">Atribuição esperada</th></tr></thead><tbody>';
    for (var k = 0; k < n; k++) {
      var idx = N - n + k;
      h += '<tr><td class="e"><span class="nome"><b>' + I.diaAno(idx) + '</b></span></td><td class="d n">' + br(con[idx]) + '</td><td class="d n">' + br(media) + '</td><td class="d n">' + pct(con[idx] / media, 0) + '</td><td class="d n">' + pct(comp[k], 0) + '</td></tr>';
    }
    $('cSkan').innerHTML = h + '</tbody></table>';
    $('cNotaSkan').textContent = D.skan.nota + ' O pLTV/CAC e o CAC das campanhas iOS ficam levemente distorcidos nesses dias.';
  }

  // ---------- render ----------
  function render() {
    var P = window.IPE_ESTADO.periodo, fim = N, ini = N - P, antIni = N - 2 * P;
    var camps = campanhasSel();
    var global = estado.canal === 'Todos' && estado.sistema === 'Todos';
    $('cSub').textContent = I.dia(ini) + ' a ' + I.diaAno(fim - 1) + ' · ' + (estado.canal === 'Todos' ? 'todos os canais' : estado.canal) + ' · ' + (estado.sistema === 'Todos' ? 'todos os sistemas' : estado.sistema) + ' · comparação com os ' + P + ' dias anteriores (' + I.dia(antIni) + ' a ' + I.dia(ini - 1) + ')';
    ['segCanal', 'segSistema'].forEach(function (id) {
      Array.prototype.forEach.call($(id).children, function (b) {
        var ativo = b.dataset.v === (id === 'segCanal' ? estado.canal : estado.sistema);
        b.setAttribute('aria-pressed', ativo ? 'true' : 'false');
      });
    });
    var k = kpis(camps, ini, fim, antIni);
    diagnostico();
    tabela(camps, ini, fim);
    graficoCac(camps, ini, fim, k.ref);
    graficoMapa(camps);
    palavras(ini, fim);
    skan(camps);
  }

  function iniciar() {
    function botoes(id, lista, chave) {
      $(id).innerHTML = lista.map(function (v) { return '<button type="button" data-v="' + v + '" aria-pressed="false">' + v + '</button>'; }).join('');
      $(id).addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        estado[chave] = b.dataset.v; estado.abertas = {}; render();
      });
    }
    botoes('segCanal', ['Todos'].concat(D.canais), 'canal');
    botoes('segSistema', SISTEMAS, 'sistema');
    $('cTabela').addEventListener('click', function (e) {
      var tr = e.target.closest('tr.camp'); if (!tr || e.target.closest('.explicar')) return;
      var id = tr.dataset.id; estado.abertas[id] = !estado.abertas[id];
      var P = window.IPE_ESTADO.periodo;
      tabela(campanhasSel(), N - P, N);
    });
  }

  return { iniciar: iniciar, render: render };
})();
