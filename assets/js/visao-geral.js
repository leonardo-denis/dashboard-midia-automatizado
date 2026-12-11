// Aba Visão geral ("sala de controle"): só fatos, sem recomendações.
// Todo número vem de data/dados.js (via IPE) e toda meta de assets/js/regras.js.
window.IPE_VISAO = (function () {
  var I = window.IPE;
  var br = I.br, mil = I.mil, brl = I.brl, brl2 = I.brl2, pct = I.pct;
  var M = I.R.metas, MC = I.R.metasCanal, DIAS_MES = I.R.diasMes, N = I.N, C = I.COR;
  var CANAIS = I.D.canais;
  var acumulado = 'contas';

  function $(id) { return document.getElementById(id); }
  function soma(ch, m, a, b) { return I.soma(ch, m, a, b); }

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
  // Distância da meta: texto simples com uma seta pequena colorida (▲ acima, ▼ abaixo, ● na meta/dentro da faixa)
  function tag(d) {
    var forma = /acima/.test(d.texto) ? '<path d="M5 1.5 9 8.5H1z"/>' : /abaixo/.test(d.texto) ? '<path d="M5 8.5 1 1.5h8z"/>' : '<circle cx="5" cy="5" r="3"/>';
    return '<span class="tag t-' + d.cls + '"><svg viewBox="0 0 10 10" aria-hidden="true">' + forma + '</svg>' + d.texto + '</span>';
  }
  var COR_STATUS = { ok: 'var(--ok)', warn: 'var(--alerta)', bad: 'var(--ruim)', neu: 'var(--creme)' };

  // Medidor em semicírculo: o arco vai de 0 a 150% da meta; a marca fica nos 100% (e em outras, se houver).
  function medidor(frac, cls, marcas) {
    var cx = 50, cy = 52, r = 40, escala = 1.5;
    function pt(t, raio) { var a = Math.PI * (1 - t); return [cx + raio * Math.cos(a), cy - raio * Math.sin(a)]; }
    var t = Math.max(0.001, Math.min(frac, escala) / escala);
    var fim = pt(t, r);
    var pn = pt(t, 33);
    var svg = '<svg class="medidor" viewBox="0 0 100 58" aria-hidden="true">' +
      '<path d="M10 52 A40 40 0 0 1 90 52" fill="none" style="stroke:var(--linha)" stroke-width="6" stroke-linecap="round"/>';
    (marcas || [1]).forEach(function (m) {
      var a = pt(m / escala, 31), b = pt(m / escala, 49);
      svg += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" style="stroke:var(--creme)" stroke-width="2" stroke-linecap="round"/>';
    });
    svg += '<line x1="50" y1="52" x2="' + pn[0].toFixed(1) + '" y2="' + pn[1].toFixed(1) + '" style="stroke:' + COR_STATUS[cls] + '" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="50" cy="52" r="4.2" style="fill:' + COR_STATUS[cls] + '"/>';
    return svg + '</svg>';
  }

  // ---------- render ----------
  function render() {
    var P = window.IPE_ESTADO.periodo, fim = N, ini = N - P, antIni = N - 2 * P;
    var T = totais('total', ini, fim), A = totais('total', antIni, ini);
    var esc = P / DIAS_MES;
    var meta = { contas: M.contas * esc, depositos: M.depositos * esc, receita: M.receita * esc, investimento: M.investimento * esc };

    // título e subtítulo
    var distTit = br(Math.abs((T.contas / meta.contas - 1) * 100), 1) + '% ' + (T.contas >= meta.contas ? 'acima' : 'abaixo') + ' da meta';
    $('titulo').textContent = 'Contas ' + distTit + ', com CAC de ' + brl2(T.cac);
    $('subtitulo').innerHTML = I.dia(ini) + ' a ' + I.diaAno(fim - 1) + ' · comparação com os ' + P + ' dias anteriores (' + I.dia(antIni) + ' a ' + I.dia(ini - 1) + ')' +
      ' · <span class="nota-skan">iOS: os ' + I.D.skan.dias_atrasados + ' últimos dias chegam incompletos (SKAN)</span>';

    // faixas de insight (fatos)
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
    var vAlta = I.variacao(maiorAlta.t.cac, maiorAlta.a.cac);
    var insights = [
      ['barras', 'Menor CAC: <b>' + melhor.c + '</b>, ' + brl2(melhor.t.cac)],
      ['alta', (vAlta >= 0 ? 'Maior alta de CAC: ' : 'Menor queda de CAC: ') + '<b>' + maiorAlta.c + '</b>, ' + I.variacaoTxt(vAlta)],
      ['calendario', 'Mais contas: <b>' + I.NOME_DIA[melhorDia] + '</b>, ' + br(mediaDia[melhorDia]) + ' por dia'],
      ['lua', 'Fim de semana: <b>' + br(Math.abs(difFds), 1) + '% ' + (difFds < 0 ? 'menos' : 'mais') + '</b> contas']
    ];
    $('insights').innerHTML = insights.map(function (x) {
      return '<div class="faixa"><span class="ico">' + I.icone(x[0]) + '</span><span>' + x[1] + '</span></div>';
    }).join('');

    // 4 cartões principais
    var herois = [
      { k: 'contas', lb: 'Contas abertas', v: br(T.contas), t: br(T.contas), real: T.contas, meta: meta.contas, mTxt: I.milMeta(meta.contas), a: A.contas, main: true },
      { k: 'depositos', lb: '1º depósitos', v: br(T.depositos), t: br(T.depositos), real: T.depositos, meta: meta.depositos, mTxt: I.milMeta(meta.depositos), a: A.depositos },
      { k: 'receita30', lb: 'Receita (30 dias)', v: brl(T.receita30), t: I.brlInt(T.receita30), real: T.receita30, meta: meta.receita, mTxt: 'R$ ' + I.milMeta(meta.receita), a: A.receita30 },
      { k: 'investimento', lb: 'Investimento', v: brl(T.investimento), t: I.brlInt(T.investimento), real: T.investimento, meta: meta.investimento, mTxt: 'R$ ' + I.milMeta(meta.investimento), a: A.investimento, neutro: true }
    ];
    $('herois').innerHTML = herois.map(function (h) {
      var d = I.distancia(h.real, h.meta, h.mTxt, { neutro: h.neutro });
      var corSpark = h.main ? '#1F2933' : '#FFF8E1';
      return '<article class="k' + (h.main ? ' main' : '') + '">' +
        '<div class="topo"><span class="lb">' + h.lb + '</span>' + delta(h.real, h.a, false, h.neutro) + '</div>' +
        '<span class="v" title="' + h.t + '">' + h.v + '</span>' +
        '<div class="linha">' + tag(d) + '</div>' +
        '<div class="spark" role="img" aria-label="Evolução diária de ' + h.lb.toLowerCase() + '">' + I.spark(diaria('total', h.k, ini, fim), corSpark, 240, 30) + '</div>' +
        '</article>';
    }).join('');

    // 5 cartões menores com medidor
    var pl = T.pltvCac, plTag;
    if (pl >= M.pltvCacMin && pl <= M.pltvCacMax) plTag = { texto: 'dentro da faixa de ' + br(M.pltvCacMin, 2) + ' a ' + br(M.pltvCacMax, 2), cls: 'ok' };
    else if (pl > M.pltvCacMax) plTag = { texto: br(pl - M.pltvCacMax, 2) + ' acima do teto de ' + br(M.pltvCacMax, 2), cls: 'ok' };
    else plTag = { texto: br(M.pltvCacMin - pl, 2) + ' abaixo do piso de ' + br(M.pltvCacMin, 2), cls: M.pltvCacMin - pl < 0.1 ? 'warn' : 'bad' };

    var pp = T.ativacao - A.ativacao;
    var dAtiv = '<span class="dl ' + (pp >= 0 ? 'up' : 'dn') + '">' + (pp >= 0 ? '+' : '−') + br(Math.abs(pp) * 100, 1) + ' p.p. <small>vs. anterior</small></span>';
    var dCac = I.distancia(T.cac, M.cac, 'R$ ' + I.milMeta(M.cac), { menorMelhor: true });
    var dCusto = I.distancia(T.custoDeposito, M.custoDeposito, 'R$ ' + I.milMeta(M.custoDeposito), { menorMelhor: true });
    var dAt = I.distancia(T.ativacao, M.ativacao, pct(M.ativacao, 0), { pp: true });
    var menores = [
      { lb: 'CAC (custo por conta)', v: brl2(T.cac), med: medidor(T.cac / M.cac, dCac.cls), tag: dCac, d: delta(T.cac, A.cac, true) },
      { lb: 'Custo por 1º depósito', v: brl2(T.custoDeposito), med: medidor(T.custoDeposito / M.custoDeposito, dCusto.cls), tag: dCusto, d: delta(T.custoDeposito, A.custoDeposito, true) },
      { lb: 'Ativação (conta → 1º depósito)', v: pct(T.ativacao), med: medidor(T.ativacao / M.ativacao, dAt.cls), tag: dAt, d: dAtiv },
      { lb: 'ROAS em 30 dias', v: br(T.roas, 2) + 'x', legenda: 'A receita dos 30 primeiros dias paga parte do investimento; o retorno completo aparece no pLTV/CAC.', d: delta(T.roas, A.roas) },
      { lb: 'pLTV/CAC (180 dias)', v: br(pl, 2), med: medidor(pl / M.pltvCacMin, plTag.cls, [1, M.pltvCacMax / M.pltvCacMin]), tag: plTag, d: delta(pl, A.pltvCac) }
    ];
    $('menores').innerHTML = menores.map(function (s) {
      var corpo = s.med
        ? '<div class="corpo">' + s.med + '<div class="info"><span class="v">' + s.v + '</span><span class="pe">' + s.d + '</span></div></div><div class="pe">' + tag(s.tag) + '</div>'
        : '<div class="corpo sem-medidor"><div class="info"><span class="v">' + s.v + '</span><span class="pe">' + s.d + '</span></div></div><div class="pe legenda">' + s.legenda + '</div>';
      return '<article class="s"><span class="lb">' + s.lb + '</span>' + corpo + '</article>';
    }).join('');

    graficoAcumulado(ini, fim);
    graficoDiario(ini, fim);
    metaPorCanal(porCanal, esc);
    graficoEficiencia(porCanal);
    funil(ini, fim);
  }

  // ---------- gráficos ----------
  function eixoY(fmt) {
    return Object.assign({ type: 'value' }, I.EIXO, { axisLabel: { color: C.mudo, fontFamily: 'IBM Plex Sans', formatter: fmt } });
  }

  function graficoAcumulado(ini, fim) {
    var cfg = {
      contas: { m: 'contas', metaDia: M.contas / DIAS_MES, f: br, nome: 'contas abertas' },
      depositos: { m: 'depositos', metaDia: M.depositos / DIAS_MES, f: br, nome: '1º depósitos' },
      receita: { m: 'receita30', metaDia: M.receita / DIAS_MES, f: brl, nome: 'receita gerada' }
    }[acumulado];
    var s = 0, real = diaria('total', cfg.m, ini, fim).map(function (v) { return Math.round(s += v); });
    var objetivo = real.map(function (_, i) { return Math.round(cfg.metaDia * (i + 1)); });
    I.grafico('gAcumulado', 'Acumulado de ' + cfg.nome + ' no período: realizado ' + cfg.f(real[real.length - 1]) + ' e ritmo da meta ' + cfg.f(objetivo[objetivo.length - 1])).setOption({
      grid: { left: 54, right: 10, top: 12, bottom: 22 },
      tooltip: Object.assign({ trigger: 'axis', valueFormatter: function (v) { return cfg.f(v); } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'category', data: rotulos(ini, fim) }, I.EIXO, { splitLine: { show: false }, axisLabel: { color: C.mudo, fontFamily: 'IBM Plex Sans', hideOverlap: true } }),
      yAxis: eixoY(function (v) { return cfg.f(v); }),
      series: [
        { name: 'Realizado', type: 'line', data: real, symbol: 'none', itemStyle: { color: C.amarelo }, lineStyle: { width: 3, color: C.amarelo }, areaStyle: { color: C.amarelo, opacity: 0.1 } },
        { name: 'Ritmo da meta', type: 'line', data: objetivo, symbol: 'none', itemStyle: { color: C.mudo }, lineStyle: { width: 2, type: 'dashed', color: C.mudo } }
      ]
    }, true);
  }

  function graficoDiario(ini, fim) {
    var contas = diaria('total', 'contas', ini, fim).map(Math.round);
    var dep = diaria('total', 'depositos', ini, fim).map(Math.round);
    var metaDia = Math.round(M.contas / DIAS_MES);
    I.grafico('gDiario', 'Contas abertas e 1º depósitos por dia, com meta diária de contas de ' + br(metaDia)).setOption({
      grid: { left: 42, right: 10, top: 12, bottom: 22 },
      tooltip: Object.assign({ trigger: 'axis', valueFormatter: function (v) { return br(v); } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'category', data: rotulos(ini, fim) }, I.EIXO, { splitLine: { show: false }, axisLabel: { color: C.mudo, fontFamily: 'IBM Plex Sans', hideOverlap: true } }),
      yAxis: eixoY(null),
      series: [
        { name: 'Contas abertas', type: 'bar', data: contas, itemStyle: { color: C.barra, borderRadius: [3, 3, 0, 0] }, emphasis: { itemStyle: { color: C.amarelo } },
          markLine: { symbol: 'none', silent: true, label: { color: C.amarelo, position: 'insideEndTop', fontFamily: 'IBM Plex Sans', formatter: 'Meta ' + br(metaDia) + '/dia' },
            lineStyle: { color: C.amarelo, type: 'dashed' }, data: [{ yAxis: metaDia }] } },
        { name: '1º depósitos', type: 'line', data: dep, symbol: 'none', smooth: true, itemStyle: { color: C.verde }, lineStyle: { width: 2.5, color: C.verde } }
      ]
    }, true);
  }

  // Meta x realizado por canal: barras de progresso. O arco tem escala de 0 a 125% da meta,
  // com a marca da meta (100%) fixa em 80% da largura.
  function metaPorCanal(porCanal, esc) {
    var html = '', ctTotalMeta = M.contas * esc;
    porCanal.forEach(function (p, idx) {
      var m = MC[p.c];
      var itens = [
        { rot: 'Investimento', real: p.t.investimento, meta: m.investimento * esc, fmt: brl, mTxt: 'R$ ' + I.milMeta(m.investimento * esc), neutro: true },
        { rot: 'Contas', real: p.t.contas, meta: m.contas * esc, fmt: br, mTxt: I.milMeta(m.contas * esc) }
      ];
      html += '<div class="canal"><div class="nome"><i class="dot ' + p.c + '"></i>' + p.c + '</div><div class="cols2">';
      itens.forEach(function (it) {
        var d = I.distancia(it.real, it.meta, it.mTxt, { neutro: it.neutro });
        var larg = Math.min(100, it.real / it.meta / 1.25 * 100);
        html += '<div class="item"><div class="topo"><span>' + it.rot + '</span><b>' + it.fmt(it.real) + '</b></div>' +
          '<div class="trilho"><i style="width:' + larg.toFixed(1) + '%;background:var(--' + p.c.toLowerCase() + ')"></i><u style="left:80%"></u></div>' +
          '<div class="pe ' + d.cls + '">' + d.texto + '</div></div>';
      });
      html += '</div></div>';
    });
    $('metaCanal').innerHTML = html;
    $('notaMetaCanal').textContent = 'Meta de contas: ' + I.milMeta(ctTotalMeta) + ' divididas por verba ÷ CAC de referência';
  }

  function graficoEficiencia(porCanal) {
    var maxSp = Math.max.apply(null, porCanal.map(function (p) { return p.t.investimento; }));
    var xs = porCanal.map(function (p) { return p.t.cac; }).concat([M.cac]);
    var ys = porCanal.map(function (p) { return p.t.pltvCac; }).concat([M.pltvCacMin, M.pltvCacMax]);
    var xMin = Math.floor((Math.min.apply(null, xs) - 2) / 5) * 5, xMax = Math.ceil((Math.max.apply(null, xs) + 3) / 5) * 5;
    var yMin = Math.floor((Math.min.apply(null, ys) - 0.3) * 5) / 5, yMax = Math.ceil((Math.max.apply(null, ys) + 0.4) * 5) / 5;
    I.grafico('gEficiencia', 'Eficiência por canal: ' + porCanal.map(function (p) { return p.c + ' CAC ' + brl2(p.t.cac) + ' e pLTV/CAC ' + br(p.t.pltvCac, 2); }).join('; ')).setOption({
      grid: { left: 44, right: 64, top: 30, bottom: 36 },
      tooltip: Object.assign({ trigger: 'item', formatter: function (p) {
        return '<b>' + p.data.value[3] + '</b><br>CAC ' + brl2(p.data.value[0]) + '<br>pLTV/CAC ' + br(p.data.value[1], 2) + '<br>Investimento ' + brl(p.data.value[2]);
      } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'value', name: 'CAC (R$)', nameLocation: 'middle', nameGap: 24, nameTextStyle: { color: C.mudo, fontFamily: 'IBM Plex Sans' }, min: xMin, max: xMax, interval: 5 }, I.EIXO),
      yAxis: Object.assign({ type: 'value', name: 'pLTV/CAC', nameTextStyle: { color: C.mudo, fontFamily: 'IBM Plex Sans' }, min: yMin, max: yMax, interval: 0.2 }, I.EIXO, { axisLabel: { color: C.mudo, fontFamily: 'IBM Plex Sans', formatter: function (v) { return v.toFixed(1).replace('.', ','); } } }),
      series: [{
        type: 'scatter',
        data: porCanal.map(function (p) {
          return { value: [p.t.cac, p.t.pltvCac, p.t.investimento, p.c], itemStyle: { color: C[p.c], opacity: 0.9 } };
        }),
        symbolSize: function (v) { return 50 * Math.sqrt(v[2] / maxSp); },
        label: { show: true, formatter: function (p) { return p.data.value[3]; }, position: 'right', color: C.texto, fontWeight: 700, fontFamily: 'IBM Plex Sans' },
        markArea: { silent: true, itemStyle: { color: 'rgba(242,183,5,.08)' }, data: [[{ coord: [xMin, M.pltvCacMin] }, { coord: [M.cac, yMax] }]] },
        markLine: { silent: true, symbol: 'none', lineStyle: { color: C.amarelo, type: 'dashed' }, label: { color: C.amarelo, fontFamily: 'IBM Plex Sans' },
          data: [{ xAxis: M.cac, label: { formatter: 'meta R$ ' + I.milMeta(M.cac), position: 'end' } }, { yAxis: M.pltvCacMin, label: { formatter: 'piso ' + br(M.pltvCacMin, 2), position: 'end' } }] }
      }]
    }, true);
  }

  // Funil de verdade: cada etapa é um trapézio centrado; a largura segue o volume de forma suavizada (raiz), para as etapas pequenas não sumirem.
  function funil(ini, fim) {
    var def = {
      app: { nome: 'App', cor: C.amarelo, etapas: [['Cliques', 'cliques'], ['Instalações', 'instalacoes'], ['Contas', 'contas'], ['1º depósito', 'depositos']] },
      web: { nome: 'Web (web-to-app)', cor: C.Google, etapas: [['Cliques', 'cliques'], ['Visitas', 'visitas'], ['Instalações', 'instalacoes'], ['Contas', 'contas'], ['1º depósito', 'depositos']] }
    };
    var H = 40, G = 4;
    $('funil').innerHTML = ['app', 'web'].map(function (k) {
      var f = def[k], v = f.etapas.map(function (e) { return soma('tipo:' + k, e[1], ini, fim); });
      var w = v.map(function (x) { return 30 + 70 * Math.pow(x / v[0], 0.35); });
      var n = v.length, svg = '<svg viewBox="0 0 100 ' + (n * (H + G) - G) + '" preserveAspectRatio="none" aria-hidden="true">', txt = '';
      v.forEach(function (x, i) {
        var topo = w[i], base = i < n - 1 ? w[i + 1] : w[i] * 0.82, y = i * (H + G);
        var pts = [[50 - topo / 2, y], [50 + topo / 2, y], [50 + base / 2, y + H], [50 - base / 2, y + H]].map(function (p) { return p[0].toFixed(1) + ',' + p[1]; }).join(' ');
        svg += '<polygon points="' + pts + '" fill="' + f.cor + '" fill-opacity="' + (1 - i * 0.14).toFixed(2) + '"/>';
        txt += '<div class="fe"><span class="rot">' + f.etapas[i][0] + '</span><span class="val"><b>' + br(x) + '</b>' + (i ? ' <small>' + pct(x / v[i - 1]) + '</small>' : '') + '</span></div>';
      });
      return '<div class="fn"><h4>' + f.nome + '</h4><div class="fcorpo"><div class="ftxt" style="--h:' + H + 'px;--g:' + G + 'px">' + txt + '</div><div class="fsvg" style="height:' + (n * (H + G) - G) + 'px">' + svg + '</svg></div></div></div>';
    }).join('');
  }

  // ---------- controles ----------
  function iniciar() {
    var acc = document.querySelectorAll('#segAcumulado button');
    Array.prototype.forEach.call(acc, function (b) {
      b.addEventListener('click', function () {
        acumulado = b.dataset.k;
        Array.prototype.forEach.call(acc, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        graficoAcumulado(N - window.IPE_ESTADO.periodo, N);
      });
    });
  }

  return { iniciar: iniciar, render: render };
})();
