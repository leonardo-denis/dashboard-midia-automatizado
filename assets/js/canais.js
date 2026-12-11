// Aba Canais ("mesa de trabalho"): calma, cor só para selo, alerta e distância da meta.
// Todo número vem de data/dados.js (via IPE) e toda meta/selo de assets/js/regras.js.
// Diagnóstico e Explicar: espaço reservado até a etapa 7 (lê window.IPE_TEXTOS, se existir).
window.IPE_CANAIS = (function () {
  var I = window.IPE;
  var D = I.D, R = I.R, M = R.metas, MC = R.metasCanal, N = I.N, C = I.COR;
  var br = I.br, brl = I.brl, brl2 = I.brl2, pct = I.pct, tag = I.tag, delta = I.delta;
  var SISTEMAS = ['Todos', 'iOS', 'Android', 'Web'];
  var estado = { canal: 'Todos', sistema: 'Todos', abertas: {}, colunas: 'negocio', mapa: 'vol' };
  var NEUTRO = '#7F93A8';

  function $(id) { return document.getElementById(id); }

  // ---------- agregação: uma passada nas linhas, por campanha, grupo e palavra-chave ----------
  var ci = {}; D.campos.forEach(function (c, i) { ci[c] = i; });
  var MET = ['investimento', 'impressoes', 'cliques', 'visitas', 'instalacoes', 'contas', 'depositos', 'receita30', 'pltv'];
  var DIN = { investimento: 1, receita30: 1, pltv: 1 };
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
    t.roas = t.receita30 / t.investimento;
    t.pltvCac = t.pltv / t.investimento;
    t.pltvConta = t.pltv / t.contas;
    t.cpm = t.investimento / t.impressoes * 1000;
    t.ctr = t.cliques / t.impressoes;
    t.cpc = t.investimento / t.cliques;
    t.cpi = t.investimento / t.instalacoes;
    t.instConta = t.contas / t.instalacoes;
    var fi = somaLista(chaves, 'freqImp', ini, fim), iw = somaLista(chaves, 'impFreq', ini, fim);
    t.freq = iw > 0 ? fi / iw : null;                 // média ponderada pelas impressões; Google não tem (null)
    t.alcance = t.freq ? iw / t.freq : null;          // ESTIMATIVA: os dados não trazem alcance
    return t;
  }

  function campanhasSel() {
    return D.campanhas.filter(function (c) {
      return (estado.canal === 'Todos' || c.canal === estado.canal) && (estado.sistema === 'Todos' || c.sistema === estado.sistema);
    });
  }
  function chavesC(camps) { return camps.map(function (c) { return 'c:' + c.id; }); }

  // Referências da seleção (CAC, ativação, custo por 1º depósito).
  // Todos x Todos: metas gerais. Um canal inteiro: referência do canal (custo por 1º depósito = CAC ÷ ativação).
  // Com sistema escolhido: média das referências das campanhas, ponderada pelo investimento (verba ÷ contas esperadas).
  function refs(camps, ini, fim, canal) {
    if (estado.sistema === 'Todos') {
      if (canal === 'Todos') return { cac: M.cac, ativ: M.ativacao, custoDep: M.custoDeposito, global: true };
      var cr = MC[canal].cacReferencia, ar = R.ativacaoReferenciaCanal[canal];
      return { cac: cr, ativ: ar, custoDep: cr / ar, global: false };
    }
    var inv = 0, esp = 0, dep = 0;
    camps.forEach(function (c) {
      var i = soma('c:' + c.id, 'investimento', ini, fim), e = i / R.cacReferenciaCampanha[c.id];
      inv += i; esp += e; dep += e * R.ativacaoReferenciaCanal[c.canal];
    });
    return { cac: inv / esp, ativ: dep / esp, custoDep: inv / dep, global: false };
  }
  function refTxt(v) { return 'R$ ' + (Math.abs(v - Math.round(v)) < 0.005 ? br(Math.round(v)) : br(v, 2)); }
  function comoRef(texto, global) { return global ? texto : texto.replace('da meta de', 'da ref. de'); }

  // Distância de uma faixa (mín a máx): dentro, ou quanto passou do piso/teto.
  function faixaDist(v, f, fmt, o) {
    var mn = f[0], mx = f[1];
    if (v >= mn && v <= mx) return { texto: 'dentro da faixa de ' + fmt(mn) + ' a ' + fmt(mx), cls: 'ok' };
    var acima = v > mx, ref = acima ? mx : mn;
    var d = o.pp ? Math.abs(v - ref) * 100 : Math.abs(v / ref - 1) * 100;
    var bom = o.menorMelhor ? !acima : acima;
    return { texto: br(d, 1) + (o.pp ? ' p.p.' : '%') + (acima ? ' acima do teto de ' : ' abaixo do piso de ') + fmt(ref), cls: bom ? 'ok' : d < (o.pp ? 1 : 3) ? 'warn' : 'bad' };
  }

  // ---------- indicadores: Negócio e Mídia ----------
  function cartao(k) {
    var m = k.tag ? tag(k.tag) : (k.nota ? '<span class="sem-meta">' + k.nota + '</span>' : '');
    return '<article class="kpi"><span class="lb">' + k.lb + '</span><span class="v"' + (k.t ? ' title="' + k.t + '"' : '') + '>' + k.v + '</span>' +
      '<span class="m">' + m + '</span>' + k.d + (k.leg ? '<span class="leg">' + k.leg + '</span>' : '') + '</article>';
  }
  function kpis(camps, ini, fim, antIni) {
    var ch = chavesC(camps), T = totais(ch, ini, fim), A = totais(ch, antIni, ini);
    var esc = (fim - ini) / R.diasMes, ref = refs(camps, ini, fim, estado.canal), g = ref.global;
    var temMeta = estado.sistema === 'Todos';
    var mInv = temMeta ? (estado.canal === 'Todos' ? M.investimento : MC[estado.canal].investimento) * esc : null;
    var mCont = temMeta ? (estado.canal === 'Todos' ? M.contas : MC[estado.canal].contas) * esc : null;
    var mRec = (estado.canal === 'Todos' && estado.sistema === 'Todos') ? M.receita * esc : null;
    var semMeta = { texto: 'sem meta por sistema', cls: 'neu' };

    var pl = T.pltvCac, plTag;
    if (pl >= M.pltvCacMin && pl <= M.pltvCacMax) plTag = { texto: 'dentro da faixa de ' + br(M.pltvCacMin, 2) + ' a ' + br(M.pltvCacMax, 2), cls: 'ok' };
    else if (pl > M.pltvCacMax) plTag = { texto: br(pl - M.pltvCacMax, 2) + ' acima do teto de ' + br(M.pltvCacMax, 2), cls: 'ok' };
    else plTag = { texto: br(M.pltvCacMin - pl, 2) + ' abaixo do piso de ' + br(M.pltvCacMin, 2), cls: M.pltvCacMin - pl < 0.1 ? 'warn' : 'bad' };

    function pp(a, b) {
      var v = (a - b) * 100;
      return '<span class="dl ' + (v >= 0 ? 'up' : 'dn') + '">' + (v >= 0 ? '+' : '−') + br(Math.abs(v), 1) + ' p.p. <small>vs. anterior</small></span>';
    }
    var dCac = I.distancia(T.cac, ref.cac, refTxt(ref.cac), { menorMelhor: true }); dCac.texto = comoRef(dCac.texto, g);
    var dCusto = I.distancia(T.custoDeposito, ref.custoDep, refTxt(ref.custoDep), { menorMelhor: true }); dCusto.texto = comoRef(dCusto.texto, g);
    var dAtiv = I.distancia(T.ativacao, ref.ativ, pct(ref.ativ, 0), { pp: true }); dAtiv.texto = comoRef(dAtiv.texto, g);

    var negocio = [
      { lb: 'Investimento', v: brl(T.investimento), t: I.brlInt(T.investimento), tag: mInv ? I.distancia(T.investimento, mInv, 'R$ ' + I.milMeta(mInv), { neutro: true }) : null, nota: mInv ? null : semMeta.texto, d: delta(T.investimento, A.investimento, false, true) },
      { lb: 'Contas abertas', v: br(T.contas), tag: mCont ? I.distancia(T.contas, mCont, I.milMeta(mCont)) : null, nota: mCont ? null : semMeta.texto, d: delta(T.contas, A.contas) },
      { lb: 'CAC', v: brl2(T.cac), tag: dCac, d: delta(T.cac, A.cac, true) },
      { lb: 'Custo por 1º depósito', v: brl2(T.custoDeposito), tag: dCusto, d: delta(T.custoDeposito, A.custoDeposito, true) },
      { lb: 'Ativação', v: pct(T.ativacao), tag: dAtiv, d: pp(T.ativacao, A.ativacao) },
      { lb: '1º depósitos', v: br(T.depositos), nota: 'contas que fizeram o 1º depósito', d: delta(T.depositos, A.depositos) },
      { lb: 'Receita D30', leg: 'receita dos clientes nos primeiros 30 dias de conta', v: brl(T.receita30), t: I.brlInt(T.receita30), tag: mRec ? I.distancia(T.receita30, mRec, 'R$ ' + I.milMeta(mRec)) : null, nota: null, d: delta(T.receita30, A.receita30) },
      { lb: 'ROAS D30', leg: 'receita dos clientes nos primeiros 30 dias de conta ÷ investimento', v: br(T.roas, 2) + 'x', d: delta(T.roas, A.roas) },
      { lb: 'pLTV médio por conta', v: brl2(T.pltvConta), nota: 'previsto para 180 dias', d: delta(T.pltvConta, A.pltvConta) },
      { lb: 'pLTV/CAC (180 dias)', v: br(pl, 2), tag: plTag, d: delta(pl, A.pltvCac) }
    ];

    // Mídia: referências só onde o ESCOPO as define (faixas por canal em app; meta geral de ~40% de instalação → conta)
    var fx = estado.canal !== 'Todos' && (estado.sistema === 'iOS' || estado.sistema === 'Android') ? R.faixasApp[estado.canal] : null;
    var tCpi = fx ? faixaDist(T.cpi, fx.cpi[estado.sistema], refTxt, { menorMelhor: true }) : null;
    var tIc = fx ? faixaDist(T.instConta, fx.instConta, function (x) { return pct(x, 0); }, { pp: true })
      : (g ? I.distancia(T.instConta, M.instalacaoConta, pct(M.instalacaoConta, 0), { pp: true }) : null);
    var SEMREF = 'sem referência neste recorte';
    var midia = [
      { lb: 'Impressões', v: I.mil(T.impressoes), t: br(T.impressoes), d: delta(T.impressoes, A.impressoes) },
      { lb: 'CPM', v: brl2(T.cpm), d: delta(T.cpm, A.cpm, true) },
      { lb: 'CTR', v: pct(T.ctr, 2), d: delta(T.ctr, A.ctr) },
      { lb: 'Cliques', v: br(T.cliques), d: delta(T.cliques, A.cliques) },
      { lb: 'CPC', v: brl2(T.cpc), d: delta(T.cpc, A.cpc, true) },
      T.alcance === null
        ? { lb: 'Alcance (est.) e frequência', v: '—', nota: 'o Google não informa frequência', d: '<span class="dl"></span>' }
        : { lb: 'Alcance (est.) e frequência', v: I.mil(T.alcance), nota: 'freq. média ' + br(T.freq, 1) + (estado.canal === 'Todos' ? ' · só Meta e TikTok' : ''), d: A.alcance ? delta(T.alcance, A.alcance, false, true) : '<span class="dl"></span>' },
      { lb: 'Instalações', v: br(T.instalacoes), d: delta(T.instalacoes, A.instalacoes) },
      { lb: 'CPI', v: brl2(T.cpi), tag: tCpi, nota: tCpi ? null : SEMREF, d: delta(T.cpi, A.cpi, true) },
      { lb: 'Instalação › conta', v: pct(T.instConta), tag: tIc, nota: tIc ? null : SEMREF, d: pp(T.instConta, A.instConta) }
    ];
    $('cKpisNeg').innerHTML = negocio.map(cartao).join('');
    $('cKpisMid').innerHTML = midia.map(cartao).join('');
    return { T: T, ref: ref };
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

  // ---------- tabela de campanhas (colunas Negócio | Mídia) ----------
  var SELO_COR = { Escalar: 'escalar', Otimizar: 'otimizar', Pausar: 'pausar' };
  function celCac(t, ref) {
    var h = '<span class="n">' + brl2(t.cac) + '</span>';
    if (ref) {
      var d = I.distancia(t.cac, ref, refTxt(ref), { menorMelhor: true });
      h += '<br>' + tag({ texto: d.texto.replace('da meta de', 'de'), cls: d.cls });
    }
    return h;
  }
  function celAtiv(t, ref) {
    var h = '<span class="n">' + pct(t.ativacao) + '</span>';
    if (ref) {
      var d = I.distancia(t.ativacao, ref, pct(ref, 0), { pp: true });
      h += '<br>' + tag({ texto: d.texto.replace('da meta de', 'de'), cls: d.cls });
    }
    return h;
  }
  function celAlcance(t) {
    return t.freq === null ? '<span class="n">—</span>' : '<span class="n">' + I.mil(t.alcance) + '</span><br><small class="muted">freq. ' + br(t.freq, 1) + '</small>';
  }
  function barra(v, mx) { return '<span class="cb"><i style="width:' + Math.max(2, v / mx * 100).toFixed(1) + '%"></i></span>'; }

  function tabela(camps, ini, fim) {
    var neg = estado.colunas === 'negocio';
    var linhas = camps.map(function (c) { return { c: c, t: totais(['c:' + c.id], ini, fim) }; })
      .sort(function (a, b) { return b.t.investimento - a.t.investimento; });
    var maxInv = Math.max.apply(null, linhas.map(function (l) { return l.t.investimento; }));
    var tot = totais(chavesC(camps), ini, fim);
    function trend(chaves) {
      return I.spark(Array.prototype.slice.call(serieLista(chaves, 'contas'), ini, fim), NEUTRO, 84, 24);
    }
    function colunas(t, o) {   // o: {ref (CAC), ativRef, max (barra), selo, spark (chaves), explicar}
      var inv = '<td class="d"><span class="n">' + brl(t.investimento) + '</span>' + (o.max ? barra(t.investimento, o.max) : '') + '</td>';
      if (neg) {
        return inv + '<td class="d n">' + br(t.contas) + '</td><td class="d">' + celCac(t, o.ref) + '</td>' +
          '<td class="d n">' + pct(t.instConta) + '</td><td class="d">' + celAtiv(t, o.ativRef) + '</td>' +
          '<td class="d n">' + br(t.roas, 2) + 'x</td><td class="d n">' + br(t.pltvCac, 2) + '</td>' +
          '<td>' + (o.selo ? '<span class="selo ' + SELO_COR[o.selo] + '">' + o.selo + '</span>' : '') + '</td>' +
          '<td class="d ex">' + (o.explicar ? '<button type="button" class="explicar" disabled aria-label="Explicar" title="Explicar: chega na etapa 7"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg></button>' : '') + '</td>';
      }
      return inv + '<td class="d n">' + I.mil(t.impressoes) + '</td><td class="d n">' + br(t.cliques) + '</td><td class="d">' + celAlcance(t) + '</td><td class="d n">' + brl2(t.cpm) + '</td>' +
        '<td class="d n">' + pct(t.ctr, 2) + '</td><td class="d n">' + brl2(t.cpc) + '</td><td class="d n">' + br(t.instalacoes) + '</td><td class="d n">' + brl2(t.cpi) + '</td>';
    }
    var cab = neg
      ? '<th class="d">Investimento</th><th class="d">Contas</th><th class="d">CAC</th><th class="d">Inst. › conta</th><th class="d">Ativação</th><th class="d" title="ROAS D30: receita dos clientes nos primeiros 30 dias de conta ÷ investimento">ROAS D30</th><th class="d">pLTV/CAC</th><th>Selo</th><th class="ex"></th>'
      : '<th class="d">Investimento</th><th class="d">Impressões</th><th class="d">Cliques</th><th class="d" title="Estimativa: impressões ÷ frequência média (os dados não trazem alcance)">Alcance (est.) / freq.</th><th class="d">CPM</th><th class="d">CTR</th><th class="d">CPC</th><th class="d">Instalações</th><th class="d">CPI</th>';
    var h = '<table class="tabela' + (neg ? ' neg' : ' mid') + '"><thead><tr><th class="e">Campanha</th>' + cab + '</tr></thead><tbody>';
    linhas.forEach(function (l) {
      var c = l.c, t = l.t, aberta = !!estado.abertas[c.id];
      h += '<tr class="camp" data-id="' + c.id + '"><td class="e"><button type="button" class="chev" aria-expanded="' + aberta + '" aria-label="' + (aberta ? 'Fechar' : 'Abrir') + ' grupos de ' + c.canal + ' ' + c.nome + ' ' + c.sistema + '"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1.5 7 5 3 8.5"/></svg></button>' +
        '<span class="nome"><b>' + c.nome + '</b><small>' + c.canal + ' · ' + c.sistema + '</small></span></td>' +
        colunas(t, { ref: R.cacReferenciaCampanha[c.id], ativRef: R.ativacaoReferenciaCanal[c.canal], max: maxInv, selo: R.selo(t.pltvCac), spark: ['c:' + c.id], explicar: true }) + '</tr>';
      if (aberta) {
        var grupos = D.grupos.filter(function (g) { return g.campanha === c.id; });
        var maxG = Math.max.apply(null, grupos.map(function (g) { return soma('g:' + g.id, 'investimento', ini, fim); }));
        grupos.forEach(function (g) {
          h += '<tr class="grupo"><td class="e"><span class="nome rec"><b>' + g.nome + '</b></span></td>' +
            colunas(totais(['g:' + g.id], ini, fim), { max: maxG, spark: ['g:' + g.id] }) + '</tr>';
        });
      }
    });
    h += '<tr class="total"><td class="e"><span class="nome"><b>Total da seleção</b></span></td>' + colunas(tot, {}) + '</tr>';
    $('cTabela').innerHTML = h + '</tbody></table>';
    $('cNotaTabela').textContent = neg
      ? 'Selo pela regra fixa de pLTV/CAC: acima de 1,5 Escalar, de 1,0 a 1,5 Otimizar, abaixo de 1,0 Pausar · CAC contra a referência do mesmo canal e sistema, ativação contra a referência do canal · clique na campanha para ver os grupos'
      : 'Alcance é estimativa (impressões ÷ frequência média; o Google não informa frequência) · clique na campanha para ver os grupos';
    Array.prototype.forEach.call($('segColunas').children, function (b) { b.setAttribute('aria-pressed', b.dataset.m === estado.colunas ? 'true' : 'false'); });
  }

  // ---------- comparativo por canal (só com canal Todos) ----------
  function comparativo(ini, fim) {
    var mostrar = estado.canal === 'Todos';
    $('cCompPainel').hidden = !mostrar;
    if (!mostrar) return;
    var totInv = somaLista(chavesC(campanhasSel()), 'investimento', ini, fim);
    var h = '<table class="tabela comp"><thead><tr><th class="e">Canal</th><th class="d">Investimento</th><th class="d">% da verba</th><th class="d">Contas</th><th class="d">CAC x referência</th><th class="d">CPI</th><th class="d">Inst. › conta</th><th class="d">Ativação</th><th class="d">pLTV/CAC</th></tr></thead><tbody>';
    D.canais.forEach(function (cn) {
      var cs = campanhasSel().filter(function (c) { return c.canal === cn; });
      if (!cs.length) return;
      var t = totais(chavesC(cs), ini, fim), r = refs(cs, ini, fim, cn);
      h += '<tr><td class="e"><span class="nome"><b>' + cn + '</b></span></td><td class="d n">' + brl(t.investimento) + '</td><td class="d n">' + pct(t.investimento / totInv) + '</td><td class="d n">' + br(t.contas) + '</td>' +
        '<td class="d">' + celCac(t, r.cac) + '</td><td class="d n">' + brl2(t.cpi) + '</td><td class="d n">' + pct(t.instConta) + '</td><td class="d n">' + pct(t.ativacao) + '</td><td class="d n">' + br(t.pltvCac, 2) + '</td></tr>';
    });
    $('cComp').innerHTML = h + '</tbody></table>';
    $('cNotaComp').textContent = 'CAC contra a referência do canal' + (estado.sistema === 'Todos' ? '' : ' no sistema escolhido') + ' · % da verba = parte do investimento da seleção';
  }

  // ---------- gráficos ----------
  function graficoCac(camps, ini, fim, ref) {
    var inv = serieLista(chavesC(camps), 'investimento'), con = serieLista(chavesC(camps), 'contas');
    var x = [], y = [];
    for (var i = ini; i < fim; i++) { x.push(I.dia(i)); y.push(con[i] > 0 ? +(inv[i] / con[i]).toFixed(2) : null); }
    var vals = y.filter(function (v) { return v !== null; });
    // 5 intervalos iguais nos dois eixos, para as linhas de grade valerem para os dois
    var mn = Math.floor(Math.min.apply(null, vals.concat([ref])) - 2), mx = Math.ceil(Math.max.apply(null, vals.concat([ref])) + 2);
    var passoL = Math.ceil((mx - mn) / 5); mx = mn + passoL * 5;
    var rotulo = estado.sistema === 'Todos' && estado.canal === 'Todos' ? 'meta ' : 'ref. ';
    var barras = []; for (var j = ini; j < fim; j++) barras.push(con[j]);
    var maxBar = Math.max.apply(null, barras);
    var cru = maxBar / 0.72 / 5, passoR = [50, 100, 200, 250, 300, 400, 500, 600, 800, 1000, 2000, 2500, 5000, 10000].filter(function (p) { return p >= cru; })[0] || Math.ceil(cru / 1000) * 1000;
    var fonte = { color: C.mudo, fontFamily: 'IBM Plex Sans' };
    I.grafico('gCacDia', 'CAC (linha) e contas por dia (barras), com referência de ' + brl2(ref)).setOption({
      grid: { left: 52, right: 56, top: 26, bottom: 24 },
      tooltip: Object.assign({ trigger: 'axis', formatter: function (p) {
        var cac = p.filter(function (q) { return q.seriesName === 'CAC'; })[0], b = p.filter(function (q) { return q.seriesName === 'Contas'; })[0];
        return p[0].axisValue + '<br>CAC ' + (cac && cac.value !== null && cac.value !== undefined ? brl2(cac.value) : '—') + '<br>Contas ' + (b ? br(b.value) : '—');
      } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'category', data: x }, I.EIXO, { splitLine: { show: false }, axisLabel: Object.assign({ hideOverlap: true }, fonte) }),
      yAxis: [
        Object.assign({ type: 'value', min: mn, max: mx, interval: passoL }, I.EIXO, { axisLabel: Object.assign({ formatter: function (v) { return 'R$ ' + br(v); } }, fonte) }),
        Object.assign({ type: 'value', min: 0, max: passoR * 5, interval: passoR, position: 'right', name: 'contas', nameTextStyle: { color: C.mudo, fontFamily: 'IBM Plex Sans', fontSize: 11, align: 'right' } }, I.EIXO, { splitLine: { show: false }, axisLabel: Object.assign({ formatter: function (v) { return br(v); } }, fonte) })
      ],
      series: [
        { name: 'Contas', type: 'bar', yAxisIndex: 1, data: barras, barWidth: '70%', itemStyle: { color: '#2C4258', opacity: 0.85 }, z: 1 },
        { name: 'CAC', type: 'line', yAxisIndex: 0, data: y, showSymbol: false, smooth: false, z: 3, lineStyle: { color: '#E6EDF4', width: 1.8 }, itemStyle: { color: '#E6EDF4' },
          markLine: { silent: true, symbol: 'none', lineStyle: { color: C.mudo, type: 'dashed' }, label: Object.assign({ position: 'insideStartTop', formatter: rotulo + refTxt(ref) }, fonte), data: [{ yAxis: ref }] } }
      ]
    }, true);
    $('cNotaCac').textContent = 'Linha: investimento ÷ contas do dia (eixo à esquerda) · barras: contas do dia (eixo à direita) · tracejado = ' + (rotulo === 'meta ' ? 'meta' : 'referência') + ' de ' + refTxt(ref);
  }

  // Funil do canal: reage aos filtros; no web (sistema Web) entram as visitas
  function funil(camps, ini, fim) {
    var t = totais(chavesC(camps), ini, fim), web = estado.sistema === 'Web';
    var et = [['Impressões', t.impressoes], ['Cliques', t.cliques]];
    if (web) et.push(['Visitas', t.visitas]);
    et.push(['Instalações', t.instalacoes], ['Contas', t.contas], ['1º depósito', t.depositos]);
    $('cFunil').innerHTML = I.funilHtml('', et, '#5F86AB', web ? 38 : 44);
    $('cNotaFunil').textContent = (web ? 'Web-to-app: a conta é aberta no app' : (estado.sistema === 'Todos' ? 'Inclui web-to-app; as visitas aparecem no filtro Web' : 'App')) + ' · largura ilustrativa · % = parte da etapa anterior';
  }

  // 13 semanas completas (domingo a sábado), ignora o filtro de período
  function graficoMapa(camps) {
    var ch = chavesC(camps), con = serieLista(ch, 'contas');
    var ultSab = N - 1; while (I.diaSemana(ultSab) !== 6) ultSab--;
    var primDom = ultSab - 6 - 7 * 12, semanas = [], dados = [], mx = 0, mn = Infinity;
    for (var w = 0; w < 13; w++) {
      semanas.push(I.dia(primDom + 7 * w));
      for (var d = 0; d < 7; d++) {
        var v = con[primDom + 7 * w + d], tot = 0;
        for (var q = 0; q < 7; q++) tot += con[primDom + 7 * w + q];
        var val = estado.mapa === 'pct' ? v / tot * 100 : v;
        mx = Math.max(mx, val); mn = Math.min(mn, val);
        dados.push([w, d, val, v]);
      }
    }
    I.grafico('gMapa', 'Mapa de contas por dia da semana nas 13 últimas semanas completas, de ' + I.diaAno(primDom) + ' a ' + I.diaAno(ultSab)).setOption({
      grid: { left: 46, right: 10, top: 8, bottom: 34 },
      tooltip: Object.assign({ position: 'top', formatter: function (p) {
        var idx = primDom + 7 * p.value[0] + p.value[1];
        return I.diaAno(idx) + ' (' + I.NOME_DIA[p.value[1]] + ')<br><b>' + br(p.value[3]) + '</b> contas' + (estado.mapa === 'pct' ? '<br>' + br(p.value[2], 1) + '% da semana' : '');
      } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'category', data: semanas, splitArea: { show: false }, name: 'semana começando em', nameLocation: 'middle', nameGap: 24, nameTextStyle: { color: C.mudo, fontFamily: 'IBM Plex Sans', fontSize: 11 } }, I.EIXO, { splitLine: { show: false }, axisLabel: { color: C.mudo, fontFamily: 'IBM Plex Sans', fontSize: 10 } }),
      yAxis: Object.assign({ type: 'category', data: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], inverse: true, splitArea: { show: false } }, I.EIXO, { splitLine: { show: false }, axisLabel: { color: C.mudo, fontFamily: 'IBM Plex Sans' } }),
      visualMap: { show: false, min: mn, max: mx, inRange: { color: ['#1E2A36', '#2C4258', '#41607F', '#5F86AB'] } },
      series: [{
        type: 'heatmap', data: dados,
        label: { show: true, color: '#E6EDF4', fontFamily: 'IBM Plex Sans', fontSize: 11, formatter: function (p) { return estado.mapa === 'pct' ? br(p.value[2], 1) + '%' : br(p.value[2]); } },
        itemStyle: { borderColor: '#1A2027', borderWidth: 2, borderRadius: 2 }, emphasis: { itemStyle: { borderColor: '#FFF8E1' } }
      }]
    }, true);
    $('cNotaMapa').textContent = 'Últimas 13 semanas completas (' + I.diaAno(primDom) + ' a ' + I.diaAno(ultSab) + '), sempre fixas · ' + (estado.mapa === 'pct' ? 'cada célula = parte do total de contas da semana (cada coluna soma 100%)' : 'mais claro = mais contas');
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
    $('cSub').textContent = I.dia(ini) + ' a ' + I.diaAno(fim - 1) + ' · ' + (estado.canal === 'Todos' ? 'todos os canais' : estado.canal) + ' · ' + (estado.sistema === 'Todos' ? 'todos os sistemas' : estado.sistema) + ' · comparação com os ' + P + ' dias anteriores (' + I.dia(antIni) + ' a ' + I.dia(ini - 1) + ')';
    ['segCanal', 'segSistema'].forEach(function (id) {
      Array.prototype.forEach.call($(id).children, function (b) {
        b.setAttribute('aria-pressed', b.dataset.v === (id === 'segCanal' ? estado.canal : estado.sistema) ? 'true' : 'false');
      });
    });
    // combinação sem campanhas (ex.: TikTok x Web)
    var vazio = camps.length === 0;
    $('cVazio').innerHTML = vazio ? '<div class="reservado"><span class="ico">' + I.icone('sobre') + '</span><div><b>' + estado.canal + ' não tem campanhas em ' + estado.sistema + '</b><p>Escolha outro canal ou sistema.</p></div></div>' : '';
    ['cSecDiag', 'cSecCamp', 'cSecRitmo'].forEach(function (id) { $(id).hidden = vazio; });
    Array.prototype.forEach.call(document.querySelectorAll('#vCanais .kpi-grupo'), function (e) { e.hidden = vazio; });
    if (vazio) { $('cCompPainel').hidden = true; $('cSecSkan').hidden = true; return; }
    var k = kpis(camps, ini, fim, antIni);
    diagnostico();
    comparativo(ini, fim);
    tabela(camps, ini, fim);
    graficoCac(camps, ini, fim, k.ref.cac);
    funil(camps, ini, fim);
    graficoMapa(camps);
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
    $('segColunas').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      estado.colunas = b.dataset.m; var P = window.IPE_ESTADO.periodo; tabela(campanhasSel(), N - P, N);
    });
    $('segMapa').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      estado.mapa = b.dataset.m;
      Array.prototype.forEach.call($('segMapa').children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      graficoMapa(campanhasSel());
    });
    $('cTabela').addEventListener('click', function (e) {
      var tr = e.target.closest('tr.camp'); if (!tr || e.target.closest('.explicar')) return;
      var id = tr.dataset.id; estado.abertas[id] = !estado.abertas[id];
      var P = window.IPE_ESTADO.periodo;
      tabela(campanhasSel(), N - P, N);
    });
  }

  return { iniciar: iniciar, render: render };
})();
