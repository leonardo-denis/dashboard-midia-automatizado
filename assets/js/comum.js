// Funções comuns: formatação pt-BR, soma por período e tema dos gráficos.
// Lê só de window.IPE_DADOS (dados.js) e window.IPE_REGRAS (regras.js).
window.IPE = (function () {
  var D = window.IPE_DADOS;
  var N = D.periodo.dias.length;

  // ---------- agregação ----------
  // Dinheiro vem em centavos; aqui já convertemos para reais.
  var METRICAS = ['investimento', 'impressoes', 'cliques', 'visitas', 'instalacoes', 'contas', 'depositos', 'receita30', 'pltv'];
  var DINHEIRO = { investimento: 1, receita30: 1, pltv: 1 };

  var campPorId = {};
  D.campanhas.forEach(function (c) { campPorId[c.id] = c; });
  var campPorGrupo = {};
  D.grupos.forEach(function (g) { campPorGrupo[g.id] = campPorId[g.campanha]; });
  var campPorUnidade = D.unidades.map(function (u) { return campPorGrupo[u.grupo]; });

  var series = {}; // chave -> métrica -> Float64Array(N)
  function serieVazia(chave) {
    if (!series[chave]) {
      series[chave] = {};
      METRICAS.forEach(function (m) { series[chave][m] = new Float64Array(N); });
    }
    return series[chave];
  }

  var ci = {}; D.campos.forEach(function (c, i) { ci[c] = i; });
  D.linhas.forEach(function (l) {
    var camp = campPorUnidade[l[ci.unidade]];
    var chaves = ['canal:' + camp.canal, camp.sistema === 'Web' ? 'tipo:web' : 'tipo:app'];
    chaves.forEach(function (ch) {
      var s = serieVazia(ch);
      METRICAS.forEach(function (m) {
        s[m][l[ci.dia]] += l[ci[m]] / (DINHEIRO[m] ? 100 : 1);
      });
    });
  });
  // O total vem pronto do arquivo (totais_dia), conferido contra a base pelo conferir_dados.py.
  var ct = {}; D.campos_totais.forEach(function (c, i) { ct[c] = i; });
  var tot = serieVazia('total');
  D.totais_dia.forEach(function (l) {
    METRICAS.forEach(function (m) { tot[m][l[ct.dia]] = l[ct[m]] / (DINHEIRO[m] ? 100 : 1); });
  });

  // chave: 'total' | 'canal:Google' | 'tipo:app' | 'tipo:web'
  function serie(chave, metrica) { return series[chave][metrica]; }
  // soma do dia ini (inclusive) até fim (exclusive)
  function soma(chave, metrica, ini, fim) {
    var s = series[chave][metrica], t = 0;
    for (var i = ini; i < fim; i++) t += s[i];
    return t;
  }

  // ---------- formatação ----------
  function br(v, d) {
    d = d || 0;
    return v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function mil(v) {
    var a = Math.abs(v);
    return a >= 1e6 ? br(v / 1e6, 2) + ' mi' : a >= 1e3 ? br(v / 1e3, 1) + ' mil' : br(v);
  }
  // para metas: tira os zeros à direita ("40 mil" em vez de "40,0 mil")
  function milMeta(v) { return mil(v).replace(/,0+ /, ' ').replace(/,0+$/, ''); }
  function brl(v) { return 'R$ ' + mil(v); }
  function brl2(v) { return 'R$ ' + br(v, 2); }
  function brlInt(v) { return 'R$ ' + br(v, 0); }
  function pct(v, d) { return br(v * 100, d === undefined ? 1 : d) + '%'; }
  function dia(i) { var s = D.periodo.dias[i]; return s.slice(8, 10) + '/' + s.slice(5, 7); }
  function diaAno(i) { return dia(i) + '/' + D.periodo.dias[i].slice(0, 4); }
  function diaSemana(i) {
    var s = D.periodo.dias[i];
    return new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))).getUTCDay(); // 0 = domingo
  }
  var NOME_DIA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

  // Distância exata da meta (nunca "fora da meta").
  // o.pp: valores são proporções e a distância sai em pontos percentuais
  // o.menorMelhor: custos (abaixo da meta é bom)
  // o.neutro: sem bom ou ruim (ex.: investimento)
  function distancia(valor, meta, metaTxt, o) {
    o = o || {};
    var d = o.pp ? (valor - meta) * 100 : (valor / meta - 1) * 100;
    var a = Math.abs(d);
    if (a < 0.05) return { texto: 'na meta de ' + metaTxt, cls: o.neutro ? 'neu' : 'ok' };
    var texto = br(a, 1) + (o.pp ? ' p.p.' : '%') + (d > 0 ? ' acima' : ' abaixo') + ' da meta de ' + metaTxt;
    if (o.neutro) return { texto: texto, cls: 'neu' };
    var bom = o.menorMelhor ? d <= 0 : d >= 0;
    return { texto: texto, cls: bom ? 'ok' : a < 3 ? 'warn' : 'bad' };
  }
  // variação contra o período anterior, em %
  function variacao(atual, anterior) { return (atual / anterior - 1) * 100; }
  function variacaoTxt(v) { return (v >= 0 ? '+' : '−') + br(Math.abs(v), 1) + '%'; }

  // ---------- gráficos ----------
  var COR = {
    amarelo: '#F2B705', creme: '#FFF8E1', texto: '#F3EFE4', mudo: '#9AA3AE', linha: '#2C3540',
    barra: '#3A4654', verde: '#4ADE80', Google: '#5AB0F0', Meta: '#A39BFF', TikTok: '#2FD4C0'
  };
  var EIXO = {
    axisLine: { lineStyle: { color: COR.linha } },
    axisTick: { show: false },
    axisLabel: { color: COR.mudo, fontFamily: 'Manrope' },
    splitLine: { lineStyle: { color: '#232B34' } }
  };
  var TOOLTIP = {
    backgroundColor: '#202832', borderColor: COR.linha,
    textStyle: { color: COR.texto, fontFamily: 'Manrope', fontSize: 13 }
  };
  var instancias = {};
  function grafico(id, rotulo) {
    var el = document.getElementById(id);
    var c = instancias[id];
    if (c && c.getDom() !== el) { c.dispose(); c = null; }
    if (!c) c = instancias[id] = echarts.init(el, null, { renderer: 'svg' });
    el.setAttribute('role', 'img');
    if (rotulo) el.setAttribute('aria-label', rotulo);
    return c;
  }
  window.addEventListener('resize', function () {
    Object.keys(instancias).forEach(function (k) { instancias[k].resize(); });
  });

  // ---------- ícones (traço fino, herdam a cor do texto) ----------
  var ICONES = {
    painel: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    canais: '<path d="M4 14v-4a1 1 0 0 1 1-1h3l8-4v14l-8-4H5a1 1 0 0 1-1-1z"/><path d="M19 9a4 4 0 0 1 0 6"/>',
    assets: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/>',
    sobre: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    barras: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
    alta: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    lua: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
  };
  function icone(nome) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONES[nome] + '</svg>';
  }

  // Minigráfico em SVG (linha + área). Sem eixos: só a forma da série.
  function spark(serie, cor, w, h) {
    w = w || 200; h = h || 40;
    var mn = Math.min.apply(null, serie), mx = Math.max.apply(null, serie), n = serie.length;
    var pts = serie.map(function (v, i) {
      return [(i / (n - 1) * w).toFixed(1), (h - 3 - (v - mn) / (mx - mn || 1) * (h - 6)).toFixed(1)];
    });
    var linha = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
    var area = linha + ' L' + w + ' ' + h + ' L0 ' + h + ' Z';
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + area + '" fill="' + cor + '" fill-opacity=".14"/>' +
      '<path d="' + linha + '" fill="none" stroke="' + cor + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
  }

  return {
    D: D, N: N, R: window.IPE_REGRAS,
    icone: icone, spark: spark,
    serie: serie, soma: soma,
    br: br, mil: mil, milMeta: milMeta, brl: brl, brl2: brl2, brlInt: brlInt, pct: pct,
    dia: dia, diaAno: diaAno, diaSemana: diaSemana, NOME_DIA: NOME_DIA,
    distancia: distancia, variacao: variacao, variacaoTxt: variacaoTxt,
    COR: COR, EIXO: EIXO, TOOLTIP: TOOLTIP, grafico: grafico
  };
})();
