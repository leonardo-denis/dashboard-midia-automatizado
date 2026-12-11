// Dados do topo da Visão geral, compartilhados pelas 3 direções visuais.
// Tudo calculado de data/dados.js (via IPE) e metas de assets/js/regras.js. Nada digitado.
// Período fixo: últimos 30 dias, comparado com os 30 anteriores.
window.TOPO = (function () {
  var I = window.IPE, M = I.R.metas, N = I.N, P = 30;
  var ini = N - P, ant = N - 2 * P, esc = P / I.R.diasMes;
  var br = I.br;

  function T(ch, m) { return I.soma(ch, m, ini, N); }
  function A(ch, m) { return I.soma(ch, m, ant, ini); }
  function dia(ch, m) { return Array.prototype.slice.call(I.serie(ch, m), ini, N); }

  var inv = T('total', 'investimento'), contas = T('total', 'contas');
  var cac = inv / contas;

  var defs = [
    { id: 'contas', sigla: 'CONT', rotulo: 'Contas abertas', m: 'contas', meta: M.contas * esc, metaTxt: I.milMeta(M.contas * esc), exato: br(contas), curto: br(contas) },
    { id: 'depositos', sigla: 'DEP1', rotulo: '1º depósitos', m: 'depositos', meta: M.depositos * esc, metaTxt: I.milMeta(M.depositos * esc), exato: br(T('total', 'depositos')), curto: br(T('total', 'depositos')) },
    { id: 'receita', sigla: 'REC30', rotulo: 'Receita gerada (30 dias)', m: 'receita30', meta: M.receita * esc, metaTxt: 'R$ ' + I.milMeta(M.receita * esc), exato: I.brlInt(T('total', 'receita30')), curto: I.brl(T('total', 'receita30')) },
    { id: 'investimento', sigla: 'INV', rotulo: 'Investimento', m: 'investimento', meta: M.investimento * esc, metaTxt: 'R$ ' + I.milMeta(M.investimento * esc), exato: I.brlInt(inv), curto: I.brl(inv), neutro: true }
  ];
  var herois = defs.map(function (d) {
    var v = T('total', d.m), a = A('total', d.m);
    var dist = I.distancia(v, d.meta, d.metaTxt, { neutro: d.neutro });
    var pc = (v / d.meta - 1) * 100;
    return {
      id: d.id, sigla: d.sigla, rotulo: d.rotulo, valor: v, exato: d.exato, curto: d.curto,
      meta: d.meta, metaTxt: d.metaTxt,
      distTexto: dist.texto, distCls: dist.cls,
      distPct: br(Math.abs(pc), 1) + '%', distLado: pc >= 0 ? 'acima' : 'abaixo', distNum: pc,
      progresso: v / d.meta,
      delta: I.variacao(v, a), deltaTxt: I.variacaoTxt(I.variacao(v, a)),
      serie: dia('total', d.m)
    };
  });

  // ---- fluxo em reais: "para onde foi cada real" ----
  // Cada instalação do canal carrega o mesmo custo (investimento ÷ instalações).
  // Esse custo segue as instalações que viram conta e as contas que fazem o 1º depósito.
  var CANAIS = I.D.canais, canais = [], semConta = 0, comConta = 0, comDep = 0;
  CANAIS.forEach(function (c) {
    var ch = 'canal:' + c, sp = T(ch, 'investimento'), ins = T(ch, 'instalacoes'), ct = T(ch, 'contas'), dp = T(ch, 'depositos');
    var rConta = sp * ct / ins, rDep = sp * dp / ins;
    canais.push({ nome: c, sp: sp });
    comConta += rConta; comDep += rDep;
  });
  var totalSp = canais.reduce(function (s, c) { return s + c.sp; }, 0);
  semConta = totalSp - comConta;
  var semDep = comConta - comDep;

  var nodes = [{ name: 'Investimento' }].concat(canais.map(function (c) { return { name: c.nome }; }), [
    { name: 'Instalações' }, { name: 'Contas abertas' }, { name: 'Sem conta aberta' }, { name: '1º depósito' }, { name: 'Sem 1º depósito' }]);
  var links = [];
  canais.forEach(function (c) { links.push({ source: 'Investimento', target: c.nome, value: c.sp }); });
  canais.forEach(function (c) { links.push({ source: c.nome, target: 'Instalações', value: c.sp }); });
  links.push({ source: 'Instalações', target: 'Contas abertas', value: comConta });
  links.push({ source: 'Instalações', target: 'Sem conta aberta', value: semConta });
  links.push({ source: 'Contas abertas', target: '1º depósito', value: comDep });
  links.push({ source: 'Contas abertas', target: 'Sem 1º depósito', value: semDep });

  var porReal = { deposito: comDep / totalSp, semDeposito: semDep / totalSp, semConta: semConta / totalSp };

  return {
    periodo: I.dia(ini) + ' a ' + I.diaAno(N - 1),
    anterior: I.dia(ant) + ' a ' + I.dia(ini - 1),
    titulo: 'Contas ' + herois[0].distPct + ' ' + herois[0].distLado + ' da meta, com CAC de ' + I.brl2(cac),
    cac: cac, cacTxt: I.brl2(cac),
    cacDist: I.distancia(cac, M.cac, I.brl2(M.cac), { menorMelhor: true }),
    resumo: 'Entre ' + I.dia(ini) + ' e ' + I.diaAno(N - 1) + ', a Ipê investiu ' + I.brlInt(inv) + ' e abriu ' + br(contas) + ' contas; ' + br(T('total', 'depositos')) + ' delas já fizeram o 1º depósito.',
    herois: herois,
    fluxo: { nodes: nodes, links: links, total: totalSp, comConta: comConta, semConta: semConta, comDep: comDep, semDep: semDep, porReal: porReal },
    // texto "de cada R$ 1"
    centavos: function (v) { return 'R$ ' + br(v, 2); },
    I: I
  };
})();
