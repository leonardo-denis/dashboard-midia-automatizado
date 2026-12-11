// Aba Visão geral: só fatos, sem recomendações.
// Todo número vem de data/dados.js (via IPE) e toda meta de assets/js/regras.js.
window.IPE_VISAO = (function () {
  var I = window.IPE;
  var br = I.br, mil = I.mil, brl = I.brl, brl2 = I.brl2, pct = I.pct;
  var M = I.R.metas, DIAS_MES = I.R.diasMes, N = I.N, C = I.COR;
  var CANAIS = I.D.canais;

  var periodo = 30, acumulado = 'contas';

  function $(id) { return document.getElementById(id); }
  function soma(ch, m, a, b) { return I.soma(ch, m, a, b); }

  // Totais de uma janela [ini, fim) para o conjunto de métricas.
  function totais(ch, ini, fim) {
    var t = {};
    ['investimento', 'cliques', 'visitas', 'instalacoes', 'contas', 'depositos', 'receita30', 'pltv'].forEach(function (m) {
      t[m] = soma(ch, m, ini, fim);
    });
    t.cac = t.investimento / t.contas;
    t.custoDeposito = t.investimento / t.depositos;
    t.ativacao = t.depositos / t.contas;
    t.roas = t.receita30 / t.investimento;
    t.pltvCac = t.pltv / t.investimento;
    return t;
  }
  function diaria(ch, m, ini, fim) { return Array.prototype.slice.call(I.serie(ch, m), ini, fim); }
  function rotulos(ini, fim) { var r = []; for (var i = ini; i < fim; i++) r.push(I.dia(i)); return r; }

  function delta(atual, anterior, menorMelhor, neutro) {
    var v = I.variacao(atual, anterior);
    var cls = neutro ? 'neu' : ((menorMelhor ? v <= 0 : v >= 0) ? 'up' : 'dn');
    return '<span class="dl ' + cls + '">' + I.variacaoTxt(v) + ' <small>vs. anterior</small></span>';
  }
  function tag(d) { return '<span class="tag t-' + d.cls + '">' + d.texto + '</span>'; }

  // ---------- render ----------
  function render() {
    var P = periodo, fim = N, ini = N - P, antIni = N - 2 * P;
    var T = totais('total', ini, fim), A = totais('total', antIni, ini);
    var esc = P / DIAS_MES;
    var meta = {
      contas: M.contas * esc, depositos: M.depositos * esc,
      receita: M.receita * esc, investimento: M.investimento * esc
    };

    // título e subtítulo
    var distTit = br(Math.abs((T.contas / meta.contas - 1) * 100), 1) + '% ' + (T.contas >= meta.contas ? 'acima' : 'abaixo') + ' da meta';
    $('titulo').textContent = 'Contas ' + distTit + ', com CAC de ' + brl2(T.cac);
    $('subtitulo').innerHTML = I.dia(ini) + ' a ' + I.diaAno(fim - 1) + ' · comparação com os ' + P + ' dias anteriores (' + I.dia(antIni) + ' a ' + I.dia(ini - 1) + ')' +
      '<br><span class="nota-skan">iOS: os ' + I.D.skan.dias_atrasados + ' últimos dias chegam incompletos (SKAN), o que puxa para baixo as contas e o pLTV/CAC do período.</span>';

    // 4 cartões grandes
    var herois = [
      { k: 'contas', lb: 'Contas abertas', v: br(T.contas), t: br(T.contas), real: T.contas, meta: meta.contas, mTxt: I.milMeta(meta.contas), a: A.contas, main: true },
      { k: 'depositos', lb: '1º depósitos (ativação)', v: br(T.depositos), t: br(T.depositos), real: T.depositos, meta: meta.depositos, mTxt: I.milMeta(meta.depositos), a: A.depositos },
      { k: 'receita30', lb: 'Receita gerada (30 dias)', v: brl(T.receita30), t: I.brlInt(T.receita30), real: T.receita30, meta: meta.receita, mTxt: 'R$ ' + I.milMeta(meta.receita), a: A.receita30 },
      { k: 'investimento', lb: 'Investimento', v: brl(T.investimento), t: I.brlInt(T.investimento), real: T.investimento, meta: meta.investimento, mTxt: 'R$ ' + I.milMeta(meta.investimento), a: A.investimento, neutro: true }
    ];
    $('herois').innerHTML = herois.map(function (h, i) {
      var d = I.distancia(h.real, h.meta, h.mTxt, { neutro: h.neutro });
      return '<article class="k' + (h.main ? ' main' : '') + '">' +
        '<span class="lb">' + h.lb + '</span>' +
        '<span class="v" title="' + h.t + '">' + h.v + '</span>' +
        '<div class="row"><span class="mt">' + d.texto + '</span>' + delta(h.real, h.a, false, h.neutro) + '</div>' +
        '<div class="pg" aria-hidden="true"><i style="width:' + Math.min(100, h.real / h.meta * 100).toFixed(1) + '%"></i></div>' +
        '<div class="spark" id="sp' + i + '"></div></article>';
    }).join('');
    herois.forEach(function (h, i) {
      var col = h.main ? '#1F2933' : '#C9CED4';
      I.grafico('sp' + i, 'Evolução diária de ' + h.lb.toLowerCase()).setOption({
        animation: false,
        grid: { left: 8, right: 8, top: 6, bottom: 4 },
        xAxis: { type: 'category', show: false, data: rotulos(ini, fim) },
        yAxis: { type: 'value', show: false, scale: true },
        series: [{ type: 'line', data: diaria('total', h.k, ini, fim), smooth: true, symbol: 'none',
          lineStyle: { width: 2, color: col }, areaStyle: { color: col, opacity: 0.12 } }]
      }, true);
    });

    // 5 cartões menores
    var pl = T.pltvCac, plTag;
    if (pl >= M.pltvCacMin && pl <= M.pltvCacMax) plTag = { texto: 'dentro da faixa de ' + br(M.pltvCacMin, 2) + ' a ' + br(M.pltvCacMax, 2), cls: 'ok' };
    else if (pl > M.pltvCacMax) plTag = { texto: br(pl - M.pltvCacMax, 2) + ' acima do teto de ' + br(M.pltvCacMax, 2), cls: 'ok' };
    else plTag = { texto: br(M.pltvCacMin - pl, 2) + ' abaixo do piso de ' + br(M.pltvCacMin, 2), cls: M.pltvCacMin - pl < 0.1 ? 'warn' : 'bad' };

    var pp = T.ativacao - A.ativacao;
    var dAtiv = '<span class="dl ' + (pp >= 0 ? 'up' : 'dn') + '">' + (pp >= 0 ? '+' : '−') + br(Math.abs(pp) * 100, 1) + ' p.p. <small>vs. anterior</small></span>';
    var menores = [
      { lb: 'CAC (custo por conta)', v: brl2(T.cac), tag: I.distancia(T.cac, M.cac, brl2(M.cac), { menorMelhor: true }), d: delta(T.cac, A.cac, true) },
      { lb: 'Custo por 1º depósito', v: brl2(T.custoDeposito), tag: I.distancia(T.custoDeposito, M.custoDeposito, brl2(M.custoDeposito), { menorMelhor: true }), d: delta(T.custoDeposito, A.custoDeposito, true) },
      { lb: 'Ativação (conta → 1º depósito)', v: pct(T.ativacao), tag: I.distancia(T.ativacao, M.ativacao, pct(M.ativacao, 0), { pp: true }), d: dAtiv },
      { lb: 'ROAS em 30 dias', v: br(T.roas, 2) + 'x', legenda: 'A receita dos 30 primeiros dias paga parte do investimento; o retorno completo aparece no pLTV/CAC.', d: delta(T.roas, A.roas) },
      { lb: 'pLTV/CAC (180 dias)', v: br(pl, 2), tag: plTag, d: delta(pl, A.pltvCac) }
    ];
    $('menores').innerHTML = menores.map(function (s) {
      return '<article class="s"><span class="lb">' + s.lb + '</span><span class="v">' + s.v + '</span>' +
        (s.tag ? '<div class="m">' + tag(s.tag) + '</div>' : '<div class="m legenda">' + s.legenda + '</div>') +
        '<div class="m">' + s.d + '</div></article>';
    }).join('');

    // destaques (fatos)
    var porCanal = CANAIS.map(function (c) {
      var ch = 'canal:' + c;
      return { c: c, t: totais(ch, ini, fim), a: totais(ch, antIni, ini) };
    });
    var melhor = porCanal.slice().sort(function (x, y) { return x.t.cac - y.t.cac; })[0];
    var maiorAlta = porCanal.slice().sort(function (x, y) { return I.variacao(y.t.cac, y.a.cac) - I.variacao(x.t.cac, x.a.cac); })[0];
    var somaDia = [0, 0, 0, 0, 0, 0, 0], nDia = [0, 0, 0, 0, 0, 0, 0], contasDia = I.serie('total', 'contas');
    for (var i = ini; i < fim; i++) { var w = I.diaSemana(i); somaDia[w] += contasDia[i]; nDia[w]++; }
    var mediaDia = somaDia.map(function (s, w) { return nDia[w] ? s / nDia[w] : 0; });
    var melhorDia = 0; mediaDia.forEach(function (v, w) { if (v > mediaDia[melhorDia]) melhorDia = w; });
    var fds = (somaDia[0] + somaDia[6]) / (nDia[0] + nDia[6]);
    var util = (somaDia[1] + somaDia[2] + somaDia[3] + somaDia[4] + somaDia[5]) / (nDia[1] + nDia[2] + nDia[3] + nDia[4] + nDia[5]);
    var difFds = (fds / util - 1) * 100;
    var destaques = [
      'Canal com menor CAC: <b>' + melhor.c + '</b> (' + brl2(melhor.t.cac) + ')',
      (I.variacao(maiorAlta.t.cac, maiorAlta.a.cac) >= 0 ? 'Maior alta de CAC: ' : 'Menor queda de CAC: ') + '<b>' + maiorAlta.c + '</b> (' + I.variacaoTxt(I.variacao(maiorAlta.t.cac, maiorAlta.a.cac)) + ' vs. período anterior)',
      'Dia da semana com mais contas: <b>' + I.NOME_DIA[melhorDia] + '</b> (' + br(mediaDia[melhorDia]) + ' por dia)',
      'Fins de semana: <b>' + br(Math.abs(difFds), 1) + '% ' + (difFds < 0 ? 'menos' : 'mais') + ' contas por dia</b> que nos dias úteis'
    ];
    $('destaques').innerHTML = destaques.map(function (t) { return '<li class="chip">' + t + '</li>'; }).join('');

    graficoAcumulado(ini, fim, meta);
    graficoDiario(ini, fim);
    graficoReceita(ini, fim);
    graficoEficiencia(porCanal);
    graficoParticipacao(ini, fim, T);
    funil(ini, fim);
  }

  // ---------- gráficos ----------
  function graficoAcumulado(ini, fim, meta) {
    var cfg = {
      contas: { m: 'contas', metaDia: M.contas / DIAS_MES, f: br, nome: 'contas abertas' },
      depositos: { m: 'depositos', metaDia: M.depositos / DIAS_MES, f: br, nome: '1º depósitos' },
      receita: { m: 'receita30', metaDia: M.receita / DIAS_MES, f: brl, nome: 'receita gerada' }
    }[acumulado];
    var s = 0, real = diaria('total', cfg.m, ini, fim).map(function (v) { return Math.round(s += v); });
    var objetivo = real.map(function (_, i) { return Math.round(cfg.metaDia * (i + 1)); });
    I.grafico('gAcumulado', 'Acumulado de ' + cfg.nome + ' no período: realizado ' + cfg.f(real[real.length - 1]) + ' e ritmo da meta ' + cfg.f(objetivo[objetivo.length - 1])).setOption({
      grid: { left: 60, right: 16, top: 30, bottom: 28 },
      tooltip: Object.assign({ trigger: 'axis', valueFormatter: function (v) { return cfg.f(v); } }, I.TOOLTIP),
      legend: { top: 0, right: 8, itemGap: 18, textStyle: { color: C.mudo, fontFamily: 'Manrope' }, itemWidth: 18, data: ['Realizado', 'Ritmo da meta'] },
      xAxis: Object.assign({ type: 'category', data: rotulos(ini, fim) }, I.EIXO, { splitLine: { show: false } }),
      yAxis: Object.assign({ type: 'value' }, I.EIXO, { axisLabel: { color: C.mudo, fontFamily: 'Manrope', formatter: function (v) { return cfg.f(v); } } }),
      series: [
        { name: 'Realizado', type: 'line', data: real, symbol: 'none', itemStyle: { color: C.amarelo }, lineStyle: { width: 3, color: C.amarelo }, areaStyle: { color: C.amarelo, opacity: 0.08 } },
        { name: 'Ritmo da meta', type: 'line', data: objetivo, symbol: 'none', itemStyle: { color: C.mudo }, lineStyle: { width: 2, type: 'dashed', color: C.mudo } }
      ]
    }, true);
  }

  function graficoDiario(ini, fim) {
    var contas = diaria('total', 'contas', ini, fim).map(Math.round);
    var dep = diaria('total', 'depositos', ini, fim).map(Math.round);
    var metaDia = Math.round(M.contas / DIAS_MES);
    I.grafico('gDiario', 'Contas abertas e 1º depósitos por dia, com meta diária de contas de ' + br(metaDia)).setOption({
      grid: { left: 52, right: 16, top: 30, bottom: 28 },
      tooltip: Object.assign({ trigger: 'axis', valueFormatter: function (v) { return br(v); } }, I.TOOLTIP),
      legend: { top: 0, right: 8, itemGap: 18, textStyle: { color: C.mudo, fontFamily: 'Manrope' }, data: ['Contas abertas', '1º depósitos'] },
      xAxis: Object.assign({ type: 'category', data: rotulos(ini, fim) }, I.EIXO, { splitLine: { show: false } }),
      yAxis: Object.assign({ type: 'value' }, I.EIXO),
      series: [
        { name: 'Contas abertas', type: 'bar', data: contas, itemStyle: { color: C.barra, borderRadius: [3, 3, 0, 0] }, emphasis: { itemStyle: { color: C.amarelo } },
          markLine: { symbol: 'none', silent: true, label: { color: C.amarelo, position: 'insideEndTop', fontFamily: 'Manrope', formatter: 'Meta ' + br(metaDia) + '/dia' },
            lineStyle: { color: C.amarelo, type: 'dashed' }, data: [{ yAxis: metaDia }] } },
        { name: '1º depósitos', type: 'line', data: dep, symbol: 'none', smooth: true, itemStyle: { color: C.verde }, lineStyle: { width: 2.5, color: C.verde } }
      ]
    }, true);
  }

  // Semanas fechadas no último dia; os dias que sobram no começo viram uma 1ª barra parcial.
  // No filtro de 7 dias o gráfico é diário.
  function graficoReceita(ini, fim) {
    var blocos = [], passo = periodo === 7 ? 1 : 7;
    for (var b = fim; b > ini; b -= passo) blocos.unshift([Math.max(ini, b - passo), b]);
    var diario = passo === 1;
    $('tRec').textContent = 'Investimento x receita gerada por ' + (diario ? 'dia' : 'semana');
    var rot = blocos.map(function (x) {
      var n = x[1] - x[0];
      return diario ? I.dia(x[0]) : (n < 7 ? I.dia(x[0]) + ' (' + n + ' d)' : 'sem. ' + I.dia(x[0]));
    });
    var sp = blocos.map(function (x) { return Math.round(soma('total', 'investimento', x[0], x[1])); });
    var rc = blocos.map(function (x) { return Math.round(soma('total', 'receita30', x[0], x[1])); });
    var roas = sp.map(function (v, i) { return +(rc[i] / v).toFixed(2); });
    I.grafico('gReceita', 'Investimento, receita gerada e ROAS por ' + (diario ? 'dia' : 'semana') + ' no período').setOption({
      grid: { left: 70, right: 50, top: 30, bottom: 28 },
      tooltip: Object.assign({ trigger: 'axis' }, I.TOOLTIP),
      legend: { top: 0, right: 8, itemGap: 18, textStyle: { color: C.mudo, fontFamily: 'Manrope' }, data: ['Investimento', 'Receita', 'ROAS'] },
      xAxis: Object.assign({ type: 'category', data: rot }, I.EIXO, { splitLine: { show: false } }),
      yAxis: [
        Object.assign({ type: 'value' }, I.EIXO, { axisLabel: { color: C.mudo, fontFamily: 'Manrope', formatter: function (v) { return brl(v); } } }),
        Object.assign({ type: 'value', min: 0 }, I.EIXO, { splitLine: { show: false }, axisLabel: { color: C.mudo, fontFamily: 'Manrope', formatter: function (v) { return br(v, 2) + 'x'; } } })
      ],
      series: [
        { name: 'Investimento', type: 'bar', data: sp, itemStyle: { color: C.barra, borderRadius: [3, 3, 0, 0] }, tooltip: { valueFormatter: brl } },
        { name: 'Receita', type: 'bar', data: rc, itemStyle: { color: C.amarelo, borderRadius: [3, 3, 0, 0] }, tooltip: { valueFormatter: brl } },
        { name: 'ROAS', type: 'line', yAxisIndex: 1, data: roas, symbol: 'circle', symbolSize: 6, lineStyle: { color: C.verde, width: 2 }, itemStyle: { color: C.verde }, tooltip: { valueFormatter: function (v) { return br(v, 2) + 'x'; } } }
      ]
    }, true);
  }

  function graficoEficiencia(porCanal) {
    var maxSp = Math.max.apply(null, porCanal.map(function (p) { return p.t.investimento; }));
    var xs = porCanal.map(function (p) { return p.t.cac; }).concat([M.cac]);
    var ys = porCanal.map(function (p) { return p.t.pltvCac; }).concat([M.pltvCacMin, M.pltvCacMax]);
    var xMin = Math.floor(Math.min.apply(null, xs) - 3), xMax = Math.ceil(Math.max.apply(null, xs) + 3);
    var yMin = Math.floor((Math.min.apply(null, ys) - 0.25) * 10) / 10, yMax = Math.ceil((Math.max.apply(null, ys) + 0.25) * 10) / 10;
    I.grafico('gEficiencia', 'Eficiência por canal: ' + porCanal.map(function (p) { return p.c + ' CAC ' + brl2(p.t.cac) + ' e pLTV/CAC ' + br(p.t.pltvCac, 2); }).join('; ')).setOption({
      grid: { left: 56, right: 56, top: 36, bottom: 48 },
      tooltip: Object.assign({ trigger: 'item', formatter: function (p) {
        return '<b>' + p.data.value[3] + '</b><br>CAC ' + brl2(p.data.value[0]) + '<br>pLTV/CAC ' + br(p.data.value[1], 2) + '<br>Investimento ' + brl(p.data.value[2]);
      } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'value', name: 'CAC (R$)', nameLocation: 'middle', nameGap: 30, nameTextStyle: { color: C.mudo, fontFamily: 'Manrope' }, min: xMin, max: xMax }, I.EIXO),
      yAxis: Object.assign({ type: 'value', name: 'pLTV/CAC', nameTextStyle: { color: C.mudo, fontFamily: 'Manrope' }, min: yMin, max: yMax }, I.EIXO),
      series: [{
        type: 'scatter',
        data: porCanal.map(function (p) {
          return { value: [p.t.cac, p.t.pltvCac, p.t.investimento, p.c], itemStyle: { color: C[p.c], opacity: 0.85 } };
        }),
        symbolSize: function (v) { return 76 * Math.sqrt(v[2] / maxSp); },
        label: { show: true, formatter: function (p) { return p.data.value[3]; }, position: 'right', color: C.texto, fontWeight: 700, fontFamily: 'Manrope' },
        markArea: { silent: true, itemStyle: { color: 'rgba(242,183,5,.08)' }, data: [[{ coord: [xMin, M.pltvCacMin] }, { coord: [M.cac, yMax] }]] },
        markLine: { silent: true, symbol: 'none', lineStyle: { color: C.amarelo, type: 'dashed' }, label: { color: C.amarelo, fontFamily: 'Manrope' },
          data: [{ xAxis: M.cac, label: { formatter: 'CAC ' + brl2(M.cac) } }, { yAxis: M.pltvCacMin, label: { formatter: br(M.pltvCacMin, 2), position: 'insideEndTop' } }] }
      }]
    }, true);
  }

  function graficoParticipacao(ini, fim, T) {
    var linhas = [['Investimento', 'investimento'], ['Contas', 'contas'], ['Receita', 'receita30']];
    var part = {};
    CANAIS.forEach(function (c) {
      part[c] = {};
      linhas.forEach(function (l) { part[c][l[1]] = soma('canal:' + c, l[1], ini, fim) / T[l[1]]; });
    });
    var lider = CANAIS.slice().sort(function (a, b) { return part[b].investimento - part[a].investimento; })[0];
    $('nParticipacao').textContent = lider + ' concentra ' + pct(part[lider].investimento) + ' do investimento e ' + pct(part[lider].contas) + ' das contas.';
    I.grafico('gParticipacao', 'Participação de cada canal no investimento, nas contas e na receita: ' + CANAIS.map(function (c) {
      return c + ' ' + pct(part[c].investimento, 0) + ' do investimento, ' + pct(part[c].contas, 0) + ' das contas';
    }).join('; ')).setOption({
      grid: { left: 92, right: 20, top: 30, bottom: 8 },
      legend: { top: 0, left: 0, textStyle: { color: C.mudo, fontFamily: 'Manrope' } },
      tooltip: Object.assign({ trigger: 'item', formatter: function (p) { return p.seriesName + ' · ' + p.name + ': ' + br(p.value, 1) + '%'; } }, I.TOOLTIP),
      xAxis: { type: 'value', max: 100, show: false },
      yAxis: Object.assign({ type: 'category', data: linhas.map(function (l) { return l[0]; }), inverse: true }, I.EIXO, { axisLine: { show: false } }),
      series: CANAIS.map(function (c) {
        return { name: c, type: 'bar', stack: 's', barWidth: 26, itemStyle: { color: C[c] },
          label: { show: true, color: '#111519', fontWeight: 700, fontFamily: 'Manrope', formatter: function (p) { return br(p.value, 0) + '%'; } },
          data: linhas.map(function (l) { return +(part[c][l[1]] * 100).toFixed(2); }) };
      })
    }, true);
    // distância da meta de participação do investimento, por canal
    $('metaParticipacao').innerHTML = CANAIS.map(function (c) {
      var d = I.distancia(part[c].investimento, M.participacao[c], pct(M.participacao[c], 0), { pp: true, neutro: true });
      return '<li><i style="background:' + C[c] + '"></i><b>' + c + '</b> ' + pct(part[c].investimento) + ' da verba, ' + d.texto + '</li>';
    }).join('');
  }

  function funil(ini, fim) {
    var def = {
      app: { nome: 'App', cor: C.amarelo, etapas: [['Cliques', 'cliques'], ['Instalações', 'instalacoes'], ['Contas', 'contas'], ['1º depósito', 'depositos']] },
      web: { nome: 'Web (web-to-app)', cor: C.Google, etapas: [['Cliques', 'cliques'], ['Visitas', 'visitas'], ['Instalações', 'instalacoes'], ['Contas', 'contas'], ['1º depósito', 'depositos']] }
    };
    $('funil').innerHTML = ['app', 'web'].map(function (k) {
      var f = def[k], v = f.etapas.map(function (e) { return soma('tipo:' + k, e[1], ini, fim); });
      return '<div class="fn"><h4>' + f.nome + '</h4>' + f.etapas.map(function (e, i) {
        return '<div class="fr"><span>' + e[0] + '</span><div class="tr"><i style="width:' + Math.max(2, v[i] / v[0] * 100).toFixed(1) + '%;background:' + f.cor + '"></i></div><span class="n">' + br(v[i]) + '</span>' +
          (i ? '<span class="r">' + pct(v[i] / v[i - 1]) + ' da etapa anterior</span>' : '') + '</div>';
      }).join('') + '</div>';
    }).join('');
  }

  // ---------- controles ----------
  function iniciar() {
    var botoes = document.querySelectorAll('#segPeriodo button');
    Array.prototype.forEach.call(botoes, function (b) {
      b.addEventListener('click', function () {
        periodo = +b.dataset.d;
        Array.prototype.forEach.call(botoes, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        render();
      });
    });
    var acc = document.querySelectorAll('#segAcumulado button');
    Array.prototype.forEach.call(acc, function (b) {
      b.addEventListener('click', function () {
        acumulado = b.dataset.k;
        Array.prototype.forEach.call(acc, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var ini = N - periodo;
        graficoAcumulado(ini, N, null);
      });
    });
  }

  return { iniciar: iniciar, render: render };
})();
