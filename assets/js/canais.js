// Aba Canais ("mesa de trabalho"): calma, cor só para selo, alerta e distância da meta.
// Todo número vem de data/dados.js (via IPE) e toda meta/selo de assets/js/regras.js.
// Diagnóstico e Explicar: textos do Claude, gerados na montagem e salvos em data/textos-ia.js (window.IPE_TEXTOS).
window.IPE_CANAIS = (function () {
  var I = window.IPE;
  var D = I.D, R = I.R, M = R.metas, MC = R.metasCanal, N = I.N, C = I.COR;
  var br = I.br, brl = I.brl, brl2 = I.brl2, pct = I.pct, tag = I.tag, delta = I.delta;
  var SISTEMAS = ['Todos', 'iOS', 'Android', 'Web'];
  var TIPOS = ['Todos', 'Instalação', 'Conta aberta', 'Web-to-app'];   // tipo de campanha = objetivo da campanha
  var estado = { canal: 'Todos', sistema: 'Todos', tipo: 'Todos', abertas: {}, explicadas: {}, colunas: 'negocio', mapa: 'vol', tend: ['cac', 'contas'], ritmo: 'investimento' };
  var NEUTRO = '#7F93A8';

  function $(id) { return document.getElementById(id); }

  // ---------- agregação: uma passada nas linhas, por campanha, grupo e palavra-chave ----------
  var ci = {}; D.campos.forEach(function (c, i) { ci[c] = i; });
  // receita = receita do dia por data de calendário (receita do período); dep_dN = 1º depósitos acumulados até DN (coorte)
  var MET = ['investimento', 'impressoes', 'cliques', 'visitas', 'instalacoes', 'contas', 'depositos', 'receita', 'pltv',
    'dep_d0', 'dep_d1', 'dep_d3', 'dep_d7', 'dep_d14'];
  var DIN = { investimento: 1, receita: 1, pltv: 1 };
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
    t.roas = t.receita / t.investimento;   // Receita ÷ investimento (antigo ROAS do período): receita e investimento nas mesmas datas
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
      return (estado.canal === 'Todos' || c.canal === estado.canal) && (estado.sistema === 'Todos' || c.sistema === estado.sistema) &&
        (estado.tipo === 'Todos' || c.objetivo === estado.tipo);
    });
  }
  // "recorte": sistema ou tipo escolhido. Não há meta de investimento/contas por recorte; as referências viram média das campanhas.
  function recorte() { return estado.sistema !== 'Todos' || estado.tipo !== 'Todos'; }
  function recorteNome() {
    return estado.sistema !== 'Todos' && estado.tipo !== 'Todos' ? 'sistema e tipo' : estado.sistema !== 'Todos' ? 'sistema' : 'tipo';
  }
  function chavesC(camps) { return camps.map(function (c) { return 'c:' + c.id; }); }

  // Referências da seleção (CAC, ativação, custo por 1º depósito).
  // Todos x Todos: metas gerais. Um canal inteiro: referência do canal (custo por 1º depósito = CAC ÷ ativação).
  // Com sistema ou tipo escolhido: média das referências das campanhas, ponderada pelo investimento (verba ÷ contas esperadas).
  function refs(camps, ini, fim, canal) {
    if (!recorte()) {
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
      '<span class="m">' + m + '</span>' + k.d + (k.leg ? '<span class="leg' + (k.legForte ? ' leg-forte' : '') + '">' + k.leg + '</span>' : '') + '</article>';
  }
  function kpis(camps, ini, fim, antIni) {
    var ch = chavesC(camps), T = totais(ch, ini, fim), A = totais(ch, antIni, ini);
    var esc = (fim - ini) / R.diasMes, ref = refs(camps, ini, fim, estado.canal), g = ref.global;
    var temMeta = !recorte();
    var mInv = temMeta ? (estado.canal === 'Todos' ? M.investimento : MC[estado.canal].investimento) * esc : null;
    var mCont = temMeta ? (estado.canal === 'Todos' ? M.contas : MC[estado.canal].contas) * esc : null;
    var mRec = (estado.canal === 'Todos' && !recorte()) ? M.receita * esc : null;
    var semMeta = { texto: 'sem meta por ' + recorteNome(), cls: 'neu' };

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
      { lb: 'Receita do período', leg: 'receita gerada nas datas do filtro, por clientes de qualquer safra', v: brl(T.receita), t: I.brlInt(T.receita), tag: mRec ? I.distancia(T.receita, mRec, 'R$ ' + I.milMeta(mRec)) : null, nota: null, d: delta(T.receita, A.receita) },
      { lb: 'Receita ÷ investimento (período)', leg: 'Receita ÷ investimento nas mesmas datas. Mede só o período: o retorno de longo prazo é o pLTV/CAC.', legForte: true, v: br(T.roas, 2) + 'x', d: delta(T.roas, A.roas) },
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

  // ---------- diagnóstico (IA): textos de data/textos-ia.js, por canal e sistema, sobre uma janela fixa ----------
  var TX = window.IPE_TEXTOS || {};
  function diagnostico() {
    var chave = estado.canal + '|' + estado.sistema;
    var tx = TX.diagnostico && TX.diagnostico[chave];
    if (tx && tx.length) {
      var J = (TX.base && TX.base.janela) || 30, P = window.IPE_ESTADO.periodo;
      var avisos = [];
      if (P !== J) avisos.push('O texto analisa os últimos ' + J + ' dias; o filtro está em ' + P + ' dias. Mude para ' + J + ' dias para conferir os números.');
      if (estado.tipo !== 'Todos') avisos.push('O filtro Tipo não muda este texto: ele vale para o canal e o sistema escolhidos.');
      $('cDiag').innerHTML = '<p class="diag-cab"><span class="marca-ia">IA</span> Análise de ' + I.dia(N - J) + ' a ' + I.diaAno(N - 1) + ' (' + J + ' dias) · escrita pelo Claude na montagem, a partir destes dados</p>' +
        (avisos.length ? '<p class="diag-aviso">' + avisos.join(' ') + '</p>' : '') +
        '<div class="diag-lista">' + tx.map(function (t) {
          return '<div class="diag-item"><span class="ico">' + I.icone('barras') + '</span><div><b>' + t.titulo + '</b> ' + t.fato +
            '<p class="diag-acao"><span>Ação:</span> ' + t.acao + '</p></div></div>';
        }).join('') + '</div>';
      return;
    }
    $('cDiag').innerHTML = '<div class="reservado"><span class="ico">' + I.icone('sobre') + '</span><div><b>Diagnóstico ainda não escrito para esta visão</b>' +
      '<p>Não há texto do Claude para esta combinação de canal e sistema. Os selos da tabela abaixo seguem a regra fixa de pLTV/CAC.</p></div></div>';
  }
  // Explicar: texto da campanha no período do filtro; a linha da regra é calculada aqui, não pela IA.
  function textoExplicar(id) {
    var e = TX.explicar && TX.explicar[id];
    return e ? e[window.IPE_ESTADO.periodo] : null;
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
    var neg = estado.colunas === 'negocio', antIni = ini - (fim - ini);
    // variação do CAC contra o período anterior de mesmo tamanho (cor invertida: CAC subindo é ruim)
    function varCac(chaves, t) {
      var a = totais(chaves, antIni, ini);
      if (!(a.contas > 0) || !(t.contas > 0)) return '<span class="muted">—</span>';
      var v = I.variacao(t.cac, a.cac);
      return '<span class="dl ' + (v <= 0 ? 'up' : 'dn') + '" title="CAC de ' + brl2(a.cac) + ' nos ' + (fim - ini) + ' dias anteriores">' + I.variacaoTxt(v) + '</span>';
    }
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
        return inv + '<td class="d n">' + br(t.contas) + '</td><td class="d">' + celCac(t, o.ref) + '</td><td class="d vc">' + varCac(o.spark, t) + '</td>' +
          '<td class="d n">' + pct(t.instConta) + '</td><td class="d">' + celAtiv(t, o.ativRef) + '</td>' +
          '<td class="d n">' + br(t.roas, 2) + 'x</td><td class="d n">' + br(t.pltvCac, 2) + '</td>' +
          '<td>' + (o.selo ? '<span class="selo ' + SELO_COR[o.selo] + '">' + o.selo + '</span>' : '') + '</td>' +
          '<td class="d ex">' + (o.explicar ? '<button type="button" class="explicar"' + (o.explicar.tem ? ' aria-expanded="' + o.explicar.aberto + '" aria-label="Explicar o selo" title="Explicar o selo"' : ' disabled aria-label="Explicar" title="Explicar: texto ainda não escrito para esta campanha"') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg></button>' : '') + '</td>';
      }
      return inv + '<td class="d n">' + I.mil(t.impressoes) + '</td><td class="d n">' + br(t.cliques) + '</td><td class="d">' + celAlcance(t) + '</td><td class="d n">' + brl2(t.cpm) + '</td>' +
        '<td class="d n">' + pct(t.ctr, 2) + '</td><td class="d n">' + brl2(t.cpc) + '</td><td class="d n">' + br(t.instalacoes) + '</td><td class="d n">' + brl2(t.cpi) + '</td>';
    }
    var cab = neg
      ? '<th class="d">Investimento</th><th class="d">Contas</th><th class="d">CAC</th><th class="d vc" title="Variação do CAC contra o período anterior de mesmo tamanho">Var.<br>CAC</th><th class="d">Inst.<br>› conta</th><th class="d">Ativação</th><th class="d" title="Receita ÷ investimento (período): receita gerada nas datas do filtro ÷ investimento nas mesmas datas. O retorno de longo prazo é o pLTV/CAC.">Receita ÷<br>invest.</th><th class="d">pLTV/CAC</th><th>Selo</th><th class="ex"></th>'
      : '<th class="d">Investimento</th><th class="d">Impressões</th><th class="d">Cliques</th><th class="d" title="Estimativa: impressões ÷ frequência média (os dados não trazem alcance)">Alcance (est.) / freq.</th><th class="d">CPM</th><th class="d">CTR</th><th class="d">CPC</th><th class="d">Instalações</th><th class="d">CPI</th>';
    var h = '<table class="tabela' + (neg ? ' neg' : ' mid') + '"><thead><tr><th class="e">Campanha</th>' + cab + '</tr></thead><tbody>';
    linhas.forEach(function (l) {
      var c = l.c, t = l.t, aberta = !!estado.abertas[c.id];
      h += '<tr class="camp" data-id="' + c.id + '"><td class="e"><button type="button" class="chev" aria-expanded="' + aberta + '" aria-label="' + (aberta ? 'Fechar' : 'Abrir') + ' grupos de ' + c.canal + ' ' + c.nome + ' ' + c.sistema + '"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1.5 7 5 3 8.5"/></svg></button>' +
        '<span class="nome"><b>' + c.nome + '</b><small>' + c.canal + ' · ' + c.sistema + '</small></span></td>' +
        colunas(t, { ref: R.cacReferenciaCampanha[c.id], ativRef: R.ativacaoReferenciaCanal[c.canal], max: maxInv, selo: R.selo(t.pltvCac), spark: ['c:' + c.id],
          explicar: { tem: !!textoExplicar(c.id), aberto: !!estado.explicadas[c.id] } }) + '</tr>';
      var txE = textoExplicar(c.id);
      if (neg && txE && estado.explicadas[c.id]) {
        var s = R.selo(t.pltvCac), lim = R.selos;
        var regra = s === 'Escalar' ? 'acima de ' + br(lim.escalarAcima, 1) + ' = Escalar' : s === 'Otimizar' ? 'de ' + br(lim.pausarAbaixo, 1) + ' a ' + br(lim.escalarAcima, 1) + ' = Otimizar' : 'abaixo de ' + br(lim.pausarAbaixo, 1) + ' = Pausar';
        h += '<tr class="explica"><td colspan="11"><div class="explica-caixa"><p class="explica-regra"><span class="marca-ia">IA</span> <span class="selo ' + SELO_COR[s] + '">' + s + '</span> pLTV/CAC ' + br(t.pltvCac, 2) +
          ' · regra fixa: ' + regra + ' · últimos ' + (fim - ini) + ' dias</p><p>' + txE + '</p></div></td></tr>';
      }
      if (aberta) {
        var grupos = D.grupos.filter(function (g) { return g.campanha === c.id; });
        var maxG = Math.max.apply(null, grupos.map(function (g) { return soma('g:' + g.id, 'investimento', ini, fim); }));
        grupos.forEach(function (g) {
          h += '<tr class="grupo"><td class="e"><span class="nome rec"><b>' + g.nome + '</b></span></td>' +
            colunas(totais(['g:' + g.id], ini, fim), { max: maxG, spark: ['g:' + g.id] }) + '</tr>';
        });
      }
    });
    h += '<tr class="total"><td class="e"><span class="nome"><b>Total da seleção</b></span></td>' + colunas(tot, { spark: chavesC(camps) }) + '</tr>';
    $('cTabela').innerHTML = h + '</tbody></table>';
    $('cNotaTabela').textContent = neg
      ? 'Selo pela regra fixa de pLTV/CAC: acima de 1,5 Escalar, de 1,0 a 1,5 Otimizar, abaixo de 1,0 Pausar · CAC contra a referência do mesmo canal e sistema, ativação contra a referência do canal · Var. CAC contra os ' + (fim - ini) + ' dias anteriores · clique na campanha para ver os grupos'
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
    $('cNotaComp').textContent = 'CAC contra a referência do canal' + (recorte() ? ' no recorte escolhido' : '') + ' · % da verba = parte do investimento da seleção';
  }

  // ---------- gráficos ----------
  // ---------- tendência: até 2 métricas, cada uma no seu eixo ----------
  // vol = volume (barra quando acompanha uma linha, eixo a partir de zero); calc = valor do dia a partir das séries somadas
  function div(a, b) { return b > 0 ? a / b : null; }
  var TEND = {
    investimento: { nome: 'Investimento', vol: true, tipo: 'r', calc: function (s, i) { return s.investimento[i]; } },
    contas:       { nome: 'Contas', vol: true, tipo: 'n', calc: function (s, i) { return s.contas[i]; } },
    cac:          { nome: 'CAC', tipo: 'r2', calc: function (s, i) { return div(s.investimento[i], s.contas[i]); } },
    cpi:          { nome: 'CPI', tipo: 'r2', calc: function (s, i) { return div(s.investimento[i], s.instalacoes[i]); } },
    cpm:          { nome: 'CPM', tipo: 'r2', calc: function (s, i) { return div(s.investimento[i] * 1000, s.impressoes[i]); } },
    ctr:          { nome: 'CTR', tipo: 'p2', calc: function (s, i) { return div(s.cliques[i], s.impressoes[i]); } },
    instConta:    { nome: 'Inst. › conta', tipo: 'p', calc: function (s, i) { return div(s.contas[i], s.instalacoes[i]); } },
    ativacao:     { nome: 'Ativação', tipo: 'p', calc: function (s, i) { return div(s.depositos[i], s.contas[i]); } },
    freq:         { nome: 'Frequência', tipo: 'f', calc: function (s, i) { return div(s.freqImp[i], s.impFreq[i]); } }
  };
  var ORDEM_TEND = ['investimento', 'contas', 'cac', 'cpi', 'cpm', 'ctr', 'instConta', 'ativacao', 'freq'];
  function fmtTend(tipo, v) {
    if (v === null || v === undefined) return '—';
    return tipo === 'r' ? brl(v) : tipo === 'n' ? br(v) : tipo === 'r2' ? brl2(v) : tipo === 'p2' ? pct(v, 2) : tipo === 'p' ? pct(v) : br(v, 2);
  }
  // escala com 5 intervalos "redondos" (1, 2, 2,5, 5 x 10^n), para as linhas de grade valerem para os dois eixos
  function escala(vals, vol) {
    var v = vals.filter(function (x) { return x !== null; });
    if (!v.length) return { min: 0, max: 5, passo: 1 };   // sem dados (ex.: frequência no Google)
    var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
    if (vol) { mn = 0; mx = mx / 0.78; } else { var f = (mx - mn) * 0.12 || Math.abs(mx) * 0.05 || 1; mn = Math.max(0, mn - f); mx += f; }
    var p = Math.pow(10, Math.floor(Math.log10((mx - mn) / 5))), cands = [];
    [1, 2, 2.5, 5].forEach(function (m) { cands.push(m * p, m * p * 10, m * p * 100); });
    cands.sort(function (a, b) { return a - b; });
    for (var k = 0; k < cands.length; k++) {
      var passo = cands[k], ini = vol ? 0 : Math.floor(mn / passo) * passo;
      if (ini + 5 * passo >= mx - 1e-12) return { min: ini, max: ini + 5 * passo, passo: passo };
    }
  }
  function rotEixo(tipo, v, passo) {
    var escalaTxt = tipo === 'p' || tipo === 'p2' ? 100 : 1, st = passo * escalaTxt;
    var dec = Math.min(3, (String(+st.toFixed(6)).split('.')[1] || '').length);
    if (tipo === 'r') return 'R$ ' + I.mil(v);
    if (tipo === 'n') return I.mil(v);
    if (tipo === 'r2') return 'R$ ' + br(v, dec);
    if (tipo === 'p' || tipo === 'p2') return br(v * 100, dec) + '%';
    return br(v, Math.max(1, dec));
  }

  function graficoTendencia(camps, ini, fim, ref) {
    var ch = chavesC(camps), sel = estado.tend, s = {};
    ['investimento', 'contas', 'instalacoes', 'impressoes', 'cliques', 'depositos', 'freqImp', 'impFreq'].forEach(function (m) { s[m] = serieLista(ch, m); });
    var x = []; for (var i = ini; i < fim; i++) x.push(I.dia(i));
    var fonte = { color: C.mudo, fontFamily: 'IBM Plex Sans' };
    var CORES = ['#E6EDF4', '#6FA0CF'];
    var doisVol = sel.length === 2 && TEND[sel[0]].vol && TEND[sel[1]].vol;
    var eixos = [], series = [];
    sel.forEach(function (k, n) {
      var m = TEND[k], dados = [];
      for (var i = ini; i < fim; i++) { var v = m.calc(s, i); dados.push(v === null ? null : +v.toFixed(m.tipo === 'r' || m.tipo === 'n' ? 0 : 5)); }
      var barra = m.vol && sel.length === 2 && !(doisVol && n === 1);
      var esc = escala(dados.concat(k === 'cac' ? [ref.cac] : k === 'ativacao' ? [ref.ativ] : []), m.vol);
      eixos.push(Object.assign({ type: 'value', min: esc.min, max: esc.max, interval: esc.passo, position: n ? 'right' : 'left' }, I.EIXO,
        n ? { splitLine: { show: false } } : {}, { axisLabel: Object.assign({ formatter: function (v) { return rotEixo(m.tipo, v, esc.passo); } }, fonte) }));
      var serie = { name: m.nome, type: barra ? 'bar' : 'line', yAxisIndex: n, data: dados, z: barra ? 1 : 3, connectNulls: false };
      if (barra) { serie.barWidth = '70%'; serie.itemStyle = { color: '#2C4258', opacity: 0.9 }; }
      else { serie.showSymbol = false; serie.lineStyle = { color: CORES[n], width: 1.8 }; serie.itemStyle = { color: CORES[n] }; }
      var rv = k === 'cac' ? ref.cac : k === 'ativacao' ? ref.ativ : null;
      if (rv !== null) {
        var palavra = ref.global ? 'meta ' : 'ref. ';
        serie.markLine = { silent: true, symbol: 'none', lineStyle: { color: C.mudo, type: 'dashed' },
          label: Object.assign({ position: n ? 'insideEndTop' : 'insideStartTop', formatter: palavra + (k === 'cac' ? refTxt(rv) : pct(rv, 0)) }, fonte), data: [{ yAxis: rv }] };
      }
      series.push(serie);
    });
    var nomes = sel.map(function (k) { return TEND[k].nome; }).join(' e ');
    I.grafico('gTend', 'Tendência diária de ' + nomes).setOption({
      grid: { left: 62, right: sel.length === 2 ? 62 : 16, top: 36, bottom: 24 },
      legend: { show: sel.length === 2, top: 0, left: 0, itemWidth: 14, itemHeight: 8, textStyle: { color: C.mudo, fontFamily: 'IBM Plex Sans', fontSize: 11 } },
      tooltip: Object.assign({ trigger: 'axis', formatter: function (p) {
        return p[0].axisValue + p.map(function (q) { var k = sel[q.seriesIndex]; return '<br>' + q.marker + TEND[k].nome + ' <b>' + fmtTend(TEND[k].tipo, q.value) + '</b>'; }).join('');
      } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'category', data: x }, I.EIXO, { splitLine: { show: false }, axisLabel: Object.assign({ hideOverlap: true }, fonte) }),
      yAxis: eixos,
      series: series
    }, true);
    Array.prototype.forEach.call($('segTend').children, function (b) { b.setAttribute('aria-pressed', sel.indexOf(b.dataset.m) >= 0 ? 'true' : 'false'); });
    var nota = sel.length === 2 ? TEND[sel[0]].nome + ' no eixo da esquerda, ' + TEND[sel[1]].nome + ' no da direita' : TEND[sel[0]].nome + ' por dia';
    nota += ' · escolha até 2 métricas (a 3ª substitui a mais antiga)';
    if (sel.indexOf('cac') >= 0 || sel.indexOf('ativacao') >= 0) nota += ' · tracejado = ' + (ref.global ? 'meta' : 'referência');
    if (sel.indexOf('ativacao') >= 0) nota += ' · ativação pelo dia de abertura da conta';
    if (sel.indexOf('freq') >= 0) nota += estado.canal === 'Google' ? ' · o Google não informa frequência' : estado.canal === 'Todos' ? ' · frequência só de Meta e TikTok' : '';
    $('cNotaTend').textContent = nota;
  }

  // ---------- ritmo do mês: mês do último dia da base, ignora o filtro de período ----------
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  function ritmoMes(camps) {
    var ult = D.periodo.dias[N - 1], ano = +ult.slice(0, 4), mes = +ult.slice(5, 7), hoje = +ult.slice(8, 10);
    var noMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate(), resta = noMes - hoje, ini = N - hoje;
    var ch = chavesC(camps), temPlano = !recorte(), atraso = D.skan.dias_atrasados;
    var temIos = camps.some(function (c) { return c.sistema === 'iOS'; });
    var cfg = {
      investimento: { nome: 'Investimento', plano: temPlano ? (estado.canal === 'Todos' ? M.investimento : MC[estado.canal].investimento) : null, f: brl, fd: brl, atrasa: false, neutro: true },
      contas: { nome: 'Contas abertas', plano: temPlano ? (estado.canal === 'Todos' ? M.contas : MC[estado.canal].contas) : null, f: br, fd: function (v) { return br(v); }, atrasa: temIos, neutro: false }
    };
    function calc(k) {
      var c = cfg[k], serie = serieLista(ch, k), real = 0, acum = [];
      for (var i = ini; i < N; i++) { real += serie[i]; acum.push(real); }
      var fimBase = c.atrasa ? N - atraso : N, media = 0;   // contas com iOS: média dos 7 dias antes do atraso do SKAN
      for (var j = fimBase - 7; j < fimBase; j++) media += serie[j] / 7;
      return { real: real, acum: acum, media: media, proj: real + media * resta, esperado: c.plano ? c.plano * hoje / noMes : null,
        precisa: c.plano ? (c.plano - real) / resta : null, iniMedia: fimBase - 7, fimMedia: fimBase - 1 };
    }
    var res = { investimento: calc('investimento'), contas: calc('contas') };
    function planoTxt(k, v) { return k === 'investimento' ? 'R$ ' + I.milMeta(v) : I.milMeta(v); }
    var h = '';
    ['investimento', 'contas'].forEach(function (k) {
      var c = cfg[k], r = res[k];
      h += '<div class="rm-bloco"><span class="lb">' + c.nome + ' em ' + MESES[mes - 1] + '</span>' +
        '<span class="v">' + c.f(r.real) + '</span>';
      if (c.plano) {
        var dHoje = I.distancia(r.real, r.esperado, 'ritmo do plano (' + c.f(r.esperado) + ')', { neutro: c.neutro });
        dHoje.texto = dHoje.texto.replace('da meta de ', 'do ').replace('na meta de ', 'no ');
        var dProj = I.distancia(r.proj, c.plano, planoTxt(k, c.plano), { neutro: c.neutro });
        dProj.texto = dProj.texto.replace('da meta de', 'do plano de').replace('na meta de', 'no plano de');
        h += '<span class="m">' + tag(dHoje) + '</span>' +
          '<dl><div><dt>Projeção de fechamento</dt><dd><b>' + c.f(r.proj) + '</b> ' + tag(dProj) + '</dd></div>' +
          '<div><dt>Média dos últimos 7 dias</dt><dd>' + c.fd(r.media) + '/dia · para fechar no plano: ' + c.fd(Math.max(0, r.precisa)) + '/dia</dd></div></dl>';
      } else {
        h += '<span class="m"><span class="sem-meta">sem plano por ' + recorteNome() + '</span></span>' +
          '<dl><div><dt>Projeção de fechamento</dt><dd><b>' + c.f(r.proj) + '</b></dd></div>' +
          '<div><dt>Média dos últimos 7 dias</dt><dd>' + c.fd(r.media) + '/dia</dd></div></dl>';
      }
      h += '</div>';
    });
    $('cRitmoNum').innerHTML = h;
    $('cRitmoSub').textContent = MESES[mes - 1].charAt(0).toUpperCase() + MESES[mes - 1].slice(1) + ' de ' + ano + ', de 01 a ' + I.dia(N - 1) + ' (' + hoje + ' de ' + noMes + ' dias) · ignora o filtro de período';

    // gráfico: acumulado realizado, plano em ritmo linear e projeção
    var k = estado.ritmo, c = cfg[k], r = res[k], x = [], real = [], plano = [], proj = [];
    for (var d = 1; d <= noMes; d++) {
      x.push((d < 10 ? '0' : '') + d + '/' + (mes < 10 ? '0' : '') + mes);
      real.push(d <= hoje ? Math.round(r.acum[d - 1]) : null);
      plano.push(c.plano ? Math.round(c.plano * d / noMes) : null);
      proj.push(d < hoje ? null : Math.round(r.real + r.media * (d - hoje)));
    }
    var fonte = { color: C.mudo, fontFamily: 'IBM Plex Sans' };
    var series = [
      { name: 'Realizado', type: 'line', data: real, symbol: 'none', lineStyle: { width: 2.4, color: '#E6EDF4' }, itemStyle: { color: '#E6EDF4' }, areaStyle: { color: '#E6EDF4', opacity: 0.06 } },
      { name: 'Projeção', type: 'line', data: proj, symbol: 'none', lineStyle: { width: 2, type: [2, 4], color: '#6FA0CF' }, itemStyle: { color: '#6FA0CF' } }
    ];
    if (c.plano) series.splice(1, 0, { name: 'Plano', type: 'line', data: plano, symbol: 'none', lineStyle: { width: 1.6, type: 'dashed', color: C.mudo }, itemStyle: { color: C.mudo } });
    I.grafico('gRitmo', c.nome + ' acumulado em ' + MESES[mes - 1] + ': realizado ' + c.f(r.real) + ', projeção de fechamento ' + c.f(r.proj) + (c.plano ? ', plano ' + planoTxt(k, c.plano) : '')).setOption({
      grid: { left: 72, right: 14, top: 28, bottom: 24 },
      legend: { top: 0, left: 0, itemWidth: 14, itemHeight: 8, textStyle: { color: C.mudo, fontFamily: 'IBM Plex Sans', fontSize: 11 } },
      tooltip: Object.assign({ trigger: 'axis', formatter: function (p) {
        return p[0].axisValue + p.filter(function (q) { return q.value !== null && q.value !== undefined; }).map(function (q) { return '<br>' + q.marker + q.seriesName + ' <b>' + c.f(q.value) + '</b>'; }).join('');
      } }, I.TOOLTIP),
      xAxis: Object.assign({ type: 'category', data: x, boundaryGap: false }, I.EIXO, { splitLine: { show: false }, axisLabel: Object.assign({ hideOverlap: true }, fonte) }),
      yAxis: Object.assign({ type: 'value' }, I.EIXO, { axisLabel: Object.assign({ formatter: function (v) { return k === 'investimento' ? 'R$ ' + I.milMeta(v) : I.milMeta(v); } }, fonte) }),
      series: series
    }, true);
    Array.prototype.forEach.call($('segRitmo').children, function (b) { b.setAttribute('aria-pressed', b.dataset.m === k ? 'true' : 'false'); });
    $('cNotaRitmo').textContent = 'Projeção = realizado até ' + I.dia(N - 1) + ' + média diária dos últimos 7 dias × ' + resta + ' dias restantes' +
      (temIos ? ' · contas: média de ' + I.dia(res.contas.iniMedia) + ' a ' + I.dia(res.contas.fimMedia) + ', antes dos ' + atraso + ' dias incompletos do SKAN' : '') +
      (c.plano ? ' · plano do mês em ritmo linear' : '');
  }

  // ---------- coorte de ativação: safras semanais x tempo até o 1º depósito ----------
  var MARCOS = [['D0', 'dep_d0', 0], ['D1', 'dep_d1', 1], ['D3', 'dep_d3', 3], ['D7', 'dep_d7', 7], ['D14', 'dep_d14', 14], ['D30', 'depositos', 30]];
  function coorte(camps) {
    var ch = chavesC(camps), con = serieLista(ch, 'contas'), dep = {};
    MARCOS.forEach(function (m) { dep[m[1]] = serieLista(ch, m[1]); });
    var ultSab = N - 1; while (I.diaSemana(ultSab) !== 6) ultSab--;
    var SEM = 12, prim = ultSab - 7 * SEM + 1, linhas = [], faixa = MARCOS.map(function () { return [Infinity, -Infinity]; });
    var media = MARCOS.map(function () { return [0, 0]; });
    for (var w = 0; w < SEM; w++) {
      var a = prim + 7 * w, b = a + 6, c = 0, cel = [];
      for (var i = a; i <= b; i++) c += con[i];
      MARCOS.forEach(function (m, j) {
        if (b + m[2] > N - 1) { cel.push(null); return; }     // a safra ainda não chegou a essa idade
        var d = 0; for (var i = a; i <= b; i++) d += dep[m[1]][i];
        var v = d / c; cel.push(v);
        faixa[j][0] = Math.min(faixa[j][0], v); faixa[j][1] = Math.max(faixa[j][1], v);
        media[j][0] += d; media[j][1] += c;
      });
      linhas.push({ a: a, b: b, contas: c, cel: cel });
    }
    function cor(v, j) {   // cor comparada dentro da coluna: mais claro = mais rápido
      var t = faixa[j][1] > faixa[j][0] ? (v - faixa[j][0]) / (faixa[j][1] - faixa[j][0]) : 0.5;
      var A = [30, 42, 54], B = [95, 134, 171];
      return 'rgb(' + A.map(function (x, q) { return Math.round(x + (B[q] - x) * t); }).join(',') + ')';
    }
    var h = '<table class="tabela coorte"><thead><tr><th class="e">Safra (semana de abertura)</th><th class="d">Contas</th>' +
      MARCOS.map(function (m) { return '<th class="d">' + m[0] + '</th>'; }).join('') + '</tr></thead><tbody>';
    linhas.forEach(function (l) {
      h += '<tr><td class="e"><span class="nome"><b>' + I.dia(l.a) + ' a ' + I.dia(l.b) + '</b></span></td><td class="d n">' + br(l.contas) + '</td>' +
        l.cel.map(function (v, j) {
          return v === null ? '<td class="d cel vazia" title="A safra ainda não chegou ao ' + MARCOS[j][0] + '"></td>'
            : '<td class="d cel" style="background:' + cor(v, j) + '" title="' + I.dia(l.a) + ' a ' + I.dia(l.b) + ': ' + pct(v) + ' das contas com 1º depósito até o ' + MARCOS[j][0] + '">' + pct(v) + '</td>';
        }).join('') + '</tr>';
    });
    h += '<tr class="total"><td class="e"><span class="nome"><b>Média das safras que já chegaram à idade</b></span></td><td class="d"></td>' +
      media.map(function (m) { return '<td class="d n">' + (m[1] ? pct(m[0] / m[1]) : '—') + '</td>'; }).join('') + '</tr>';
    $('cCoorte').innerHTML = h + '</tbody></table>';
    $('cNotaCoorte').textContent = 'O cartão de ativação usa os 1º depósitos feitos em até 30 dias, atribuídos ao dia de abertura da conta; a coorte mostra quando eles aconteceram. ' +
      '% das contas da safra com 1º depósito até cada dia (acumulado) · ' + SEM + ' últimas semanas completas (' + I.dia(prim) + ' a ' + I.dia(ultSab) + '), fixas · célula vazia = a safra ainda não chegou a essa idade · cor comparada dentro de cada coluna (mais claro = mais rápido)';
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
  var ultimaRef = null;
  function render() {
    var P = window.IPE_ESTADO.periodo, fim = N, ini = N - P, antIni = N - 2 * P;
    var camps = campanhasSel();
    $('cSub').textContent = I.dia(ini) + ' a ' + I.diaAno(fim - 1) + ' · ' + (estado.canal === 'Todos' ? 'todos os canais' : estado.canal) + ' · ' + (estado.sistema === 'Todos' ? 'todos os sistemas' : estado.sistema) + ' · ' + (estado.tipo === 'Todos' ? 'todos os tipos' : estado.tipo) + ' · comparação com os ' + P + ' dias anteriores (' + I.dia(antIni) + ' a ' + I.dia(ini - 1) + ')';
    [['segCanal', 'canal'], ['segSistema', 'sistema'], ['segTipo', 'tipo']].forEach(function (p) {
      Array.prototype.forEach.call($(p[0]).children, function (b) {
        b.setAttribute('aria-pressed', b.dataset.v === estado[p[1]] ? 'true' : 'false');
      });
    });
    // combinação sem campanhas (ex.: TikTok x Web, ou Android x Web-to-app)
    var vazio = camps.length === 0;
    $('cVazio').innerHTML = vazio ? '<div class="reservado"><span class="ico">' + I.icone('sobre') + '</span><div><b>Nenhuma campanha nesta combinação</b><p>' + estado.canal + ' · ' + estado.sistema + ' · ' + estado.tipo + '. Escolha outro canal, sistema ou tipo.</p></div></div>' : '';
    ['cSecRitmoMes', 'cSecDiag', 'cSecCamp', 'cSecRitmo', 'cSecCoorte'].forEach(function (id) { $(id).hidden = vazio; });
    Array.prototype.forEach.call(document.querySelectorAll('#vCanais .kpi-grupo'), function (e) { e.hidden = vazio; });
    if (vazio) { $('cCompPainel').hidden = true; $('cSecSkan').hidden = true; return; }
    var k = kpis(camps, ini, fim, antIni);
    ultimaRef = k.ref;
    ritmoMes(camps);
    diagnostico();
    comparativo(ini, fim);
    tabela(camps, ini, fim);
    graficoTendencia(camps, ini, fim, k.ref);
    funil(camps, ini, fim);
    graficoMapa(camps);
    coorte(camps);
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
    botoes('segTipo', TIPOS, 'tipo');
    $('segTend').innerHTML = ORDEM_TEND.map(function (k) { return '<button type="button" data-m="' + k + '" aria-pressed="false">' + TEND[k].nome + '</button>'; }).join('');
    $('segTend').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.dataset.m, i = estado.tend.indexOf(k);
      if (i >= 0) { if (estado.tend.length > 1) estado.tend.splice(i, 1); }
      else { estado.tend.push(k); if (estado.tend.length > 2) estado.tend.shift(); }
      var P = window.IPE_ESTADO.periodo; graficoTendencia(campanhasSel(), N - P, N, ultimaRef);
    });
    $('segRitmo').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      estado.ritmo = b.dataset.m; ritmoMes(campanhasSel());
    });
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
      var tr = e.target.closest('tr.camp'); if (!tr) return;
      var id = tr.dataset.id, bx = e.target.closest('.explicar');
      if (bx) { if (bx.disabled) return; estado.explicadas[id] = !estado.explicadas[id]; }
      else estado.abertas[id] = !estado.abertas[id];
      var P = window.IPE_ESTADO.periodo;
      tabela(campanhasSel(), N - P, N);
    });
  }

  // Usado pelo "Pergunte ao analista": abre a aba já com canal e sistema escolhidos (tipo volta para Todos).
  function ir(f) {
    estado.canal = f.canal || 'Todos'; estado.sistema = f.sistema || 'Todos'; estado.tipo = 'Todos';
    estado.abertas = {}; estado.explicadas = {};
  }

  return { iniciar: iniciar, render: render, ir: ir };
})();
