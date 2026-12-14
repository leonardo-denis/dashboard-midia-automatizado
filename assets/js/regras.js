// Metas e regras do projeto, num lugar só (fonte: ESCOPO.md).
// Nenhuma tela escreve meta "na mão": tudo sai daqui.
// Também mora aqui a regra dos selos (Escalar, Otimizar, Pausar): decidida só pelo pLTV/CAC.
window.IPE_REGRAS = (function () {
  // Metas mensais, direto do ESCOPO.md.
  var metas = {
    investimento: 1000000,   // R$ 1 milhão por mês
    receita: 400000,         // receita do período (receita gerada nas datas do filtro, por data de calendário)
    cac: 25,                 // custo por conta aberta, em R$
    custoDeposito: 50,       // custo por 1º depósito, em R$
    ativacao: 0.5,           // conta -> 1º depósito
    pltvCacMin: 1.25,        // faixa de pLTV/CAC
    pltvCacMax: 1.5,
    instalacaoConta: 0.40,   // instalação -> conta (meta geral, ~40%)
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

  // Ativação (conta -> 1º depósito) de referência por canal. O custo por 1º depósito de referência
  // do canal é o CAC de referência ÷ a ativação de referência (Google R$ 36,54; Meta R$ 54; TikTok R$ 72,50).
  var ativacaoReferenciaCanal = { Google: 0.52, Meta: 0.50, TikTok: 0.40 };

  // Faixas por canal (app), do ESCOPO.md: CPI por sistema e instalação -> conta.
  var faixasApp = {
    Google: { cpi: { Android: [5, 7], iOS: [12, 16] }, instConta: [0.42, 0.47] },
    Meta:   { cpi: { Android: [6, 9], iOS: [16, 21] }, instConta: [0.38, 0.42] },
    TikTok: { cpi: { Android: [4, 6], iOS: [11, 14] }, instConta: [0.22, 0.28] }
  };

  // CAC de referência por campanha (ESCOPO.md + PROGRESSO.md de 10/12): iOS = 2,4x Android; web por campanha.
  // Base da "distância da referência" do CAC na aba Canais (iOS com iOS, Android com Android, Web com Web).
  var cacReferenciaCampanha = {
    c01: 15.70, c02: 37.70, c03: 15.70, c04: 37.70, c05: 35, c06: 30,   // Google
    c07: 21.50, c08: 51.60, c09: 21.50, c10: 51.60, c11: 38,           // Meta
    c12: 23.60, c13: 56.60, c14: 23.60, c15: 56.60                     // TikTok
  };

  // Selo por regra fixa (a IA só explica): > 1,5 Escalar; de 1,0 a 1,5 (inclusive) Otimizar; < 1,0 Pausar.
  var selos = { escalarAcima: 1.5, pausarAbaixo: 1.0 };
  function selo(pltvCac) {
    return pltvCac > selos.escalarAcima ? 'Escalar' : pltvCac >= selos.pausarAbaixo ? 'Otimizar' : 'Pausar';
  }

  // Regras dos criativos (aba Assets). Alertas e status saem daqui; a tela só aplica.
  // Cansado: nos últimos 7 dias da base, frequência acima de 3,5 e CTR mais de 30% abaixo do CTR dos 7 dias
  //          de 4 semanas antes (fixo: não segue o filtro de período).
  // Fraco: CTR ou hook rate 35% ou mais abaixo da média do canal no período.
  // Concentração: criativo com mais de 40% da verba do grupo de anúncios no período.
  // Novo: estreou há 28 dias ou menos ("em teste").
  var criativos = {
    cansado: { freqAcima: 3.5, quedaCtr: 0.30, janela: 7, distancia: 28 },
    fraco: { abaixoDaMedia: 0.35 },
    concentracao: { acimaDoGrupo: 0.40 },
    novoDias: 28,
    // Teste (criativo novo, até 28 dias), contra a média dos outros criativos dos mesmos grupos, nos mesmos dias:
    // Aprendendo: menos de 50 contas acumuladas desde a estreia (inspirado nos 50 eventos semanais por conjunto
    //             de anúncios da Meta). Depois: Vencendo se o CAC está 10% ou mais abaixo da média do grupo,
    //             Perdendo se está 10% ou mais acima, Empatado entre os dois. CTR e hook são contexto.
    teste: { aprendendoContas: 50, margemCac: 0.10 },
    // Vida útil: dias entre a estreia e o 1º dia em que a regra do cansado dispara (nos 180 dias da base).
    // Só entram criativos que estrearam dentro da base. A regra compara com 4 semanas antes, então o 1º dia
    // possível é o 35º (28 + 7) de vida do criativo.
    vidaUtil: { minimoDias: 35 }
  };
  // Regras do Google (aba Assets, 14/12). Alertas saem daqui; a tela só aplica. Fonte de cada número entre parênteses.
  // Rótulo Baixo: recurso com rótulo "Baixo" há 14 dias ou mais (Google Ads; fixo, não segue o período).
  // Força fraca: grupo com menos de 5 títulos ou sem vídeo próprio (Google Ads; inventário atual).
  // Palavra cara: CAC mais de 30% acima da referência do Search e gasto de 3% ou mais da verba do Search no período (MMP).
  // Palavra sem conta: nos últimos 14 dias, custo acima de R$ 300 e nenhuma conta (MMP; fixo, como o "cansado").
  //   Prevalece sobre "palavra cara" (um alerta por palavra; o CAC de poucas contas não diz nada).
  // Oportunidade: pLTV/CAC acima de 1,0 (MMP) e mais de 20% da parcela de impressões perdida por orçamento (Google Ads), no período.
  // Plataforma x MMP: conversões do Google Ads mais de 25% acima (ou abaixo) das do MMP na campanha, no período,
  //   sem os 3 últimos dias do iOS (SKAN ainda incompleto no MMP).
  var google = {
    rotuloBaixo: { dias: 14 },
    forcaFraca: { titulosMin: 5, videosMin: 1 },
    palavraCara: { acimaDaRef: 0.30, parteMinDaVerba: 0.03 },
    palavraSemConta: { dias: 14, custoAcima: 300 },
    oportunidade: { pltvCacAcima: 1.0, perdaOrcamentoAcima: 0.20 },
    plataformaMmp: { diferencaAcima: 0.25 }
  };

  return {
    criativos: criativos,
    google: google,
    diasMes: 30,   // as metas mensais valem para 30 dias e escalam com o filtro
    metas: metas,
    metasCanal: porCanal,
    cacReferenciaCampanha: cacReferenciaCampanha,
    ativacaoReferenciaCanal: ativacaoReferenciaCanal,
    faixasApp: faixasApp,
    selos: selos,
    selo: selo
  };
})();
