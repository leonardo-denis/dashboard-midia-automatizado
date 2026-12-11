// Metas e regras do projeto, num lugar só (fonte: ESCOPO.md).
// Nenhuma tela escreve meta "na mão": tudo sai daqui.
// As regras dos selos (Escalar, Otimizar, Pausar) entram aqui na etapa 7.
window.IPE_REGRAS = (function () {
  // Metas mensais, direto do ESCOPO.md.
  var metas = {
    investimento: 1000000,   // R$ 1 milhão por mês
    receita: 400000,         // receita dos clientes nos 30 primeiros dias
    cac: 25,                 // custo por conta aberta, em R$
    custoDeposito: 50,       // custo por 1º depósito, em R$
    ativacao: 0.5,           // conta -> 1º depósito
    pltvCacMin: 1.25,        // faixa de pLTV/CAC
    pltvCacMax: 1.5,
    participacao: { Google: 0.45, Meta: 0.35, TikTok: 0.20 } // fatia do investimento
  };
  // Metas de volume derivadas das de cima (o ESCOPO não as lista):
  // contas = investimento ÷ CAC; 1º depósitos = contas × ativação.
  metas.contas = metas.investimento / metas.cac;
  metas.depositos = metas.contas * metas.ativacao;

  // CAC de referência por canal (ESCOPO.md): base da divisão das contas entre os canais.
  var cacReferenciaCanal = { Google: 19, Meta: 27, TikTok: 29 };

  // Metas por canal (mensais). Investimento = participação x R$ 1 mi.
  // Contas: os 40.000 totais divididos em proporção a (verba planejada ÷ CAC de referência).
  var canais = Object.keys(metas.participacao);
  var pesoTotal = 0, peso = {};
  canais.forEach(function (c) {
    peso[c] = metas.participacao[c] * metas.investimento / cacReferenciaCanal[c];
    pesoTotal += peso[c];
  });
  var porCanal = {};
  canais.forEach(function (c) {
    porCanal[c] = {
      investimento: metas.participacao[c] * metas.investimento,
      contas: metas.contas * peso[c] / pesoTotal,
      cacReferencia: cacReferenciaCanal[c]
    };
  });

  return {
    diasMes: 30,   // as metas mensais valem para 30 dias e escalam com o filtro
    metas: metas,
    metasCanal: porCanal
  };
})();
