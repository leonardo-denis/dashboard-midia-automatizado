// Aba "Sobre o projeto": texto corrido, sem filtros e sem cálculo.
// Limites dos selos e das regras vêm de regras.js (nenhum número de regra é escrito na mão aqui).
window.IPE_SOBRE = (function () {
  var I = window.IPE, R = I.R, D = I.D;
  var $ = function (id) { return document.getElementById(id); };
  var pronto = false;

  function n1(x) { return String(x).replace('.', ','); }

  var SECOES = [
    ['sbOque', 'O que é'], ['sbMarca', 'Marca'], ['sbGlossario', 'Glossário'], ['sbDados', 'Como os dados foram feitos'],
    ['sbRegras', 'Regras de decisão'], ['sbIA', 'Como a IA foi usada'], ['sbProcesso', 'Processo'],
    ['sbAutor', 'Quem fez']
  ];

  var GLOSSARIO = [
    ['CAC', 'Custo de aquisição de cliente: quanto se gastou em mídia para cada conta aberta (investimento ÷ contas).'],
    ['pLTV', 'Valor de vida projetado: a receita que se espera de um cliente ao longo do tempo, estimada a partir do comportamento dos primeiros dias.'],
    ['pLTV/CAC', 'Quanto o cliente deve render para cada R$ 1 gasto para trazê-lo. Acima de 1 a conta se paga; é o número que decide os selos.'],
    ['MMP', 'Mobile Measurement Partner: a ferramenta independente que mede instalações, contas e depósitos e diz de qual anúncio cada um veio. Aqui é a fonte única dos números de negócio.'],
    ['Atribuição último clique', 'Todo o crédito da conta vai para o último anúncio em que a pessoa clicou antes de converter.'],
    ['SKAN', 'SKAdNetwork: o sistema da Apple que mede campanhas de iOS. Os dados chegam agregados e com atraso, por isso os últimos dias de iOS aparecem incompletos.'],
    ['Hook rate', 'Parcela das pessoas que viram o anúncio e assistiram aos 3 primeiros segundos do vídeo: mede se o início prende a atenção.'],
    ['CPI', 'Custo por instalação do app: investimento ÷ instalações.']
  ];

  var SIMULADO = [
    'Picos nos dias de pagamento (5 e 20 de cada mês): mais gente abre conta e deposita.',
    'Feriados nacionais, com queda de verba e de conversão, e o fim de semana mais fraco que os dias úteis.',
    'Black Friday, com mais verba, leilão mais caro e conversão menor na semana do evento.',
    'iOS mais caro que Android, em custo por instalação e em CAC, e com dados atrasados pelo SKAN.',
    'Diferença entre o que a plataforma (Google Ads) informa e o que o MMP registra.',
    'Cansaço de criativo: CTR caindo e frequência subindo até o anúncio perder força.'
  ];

  var EXPLORACOES = [
    ['A', 'Relatório', 'exploracao-a.png', 'a-relatorio.html', 'Serifa, filetes e nenhum cartão, como um relatório financeiro impresso.', 'Saiu por parecer jornal demais: bonita para ler, ruim para operar.'],
    ['B', 'Terminal', 'exploracao-b.png', 'b-terminal.html', 'Fundo preto, fonte monoespaçada e âmbar, no clima de terminal de mercado.', 'Saiu por ser técnica demais: afasta quem não vive em terminal.'],
    ['C', 'Produto', 'exploracao-c.png', 'c-produto.html', 'Fundo creme, flor de ipê e faixas de cor, com cara de app de consumo.', 'Saiu por ser despojada demais: faltava a seriedade de uma ferramenta de decisão.']
  ];

  function secao(id, titulo, corpo, extra) {
    return '<section class="secao sb-secao" id="' + id + '" aria-labelledby="' + id + 'T"><h2 id="' + id + 'T">' + titulo + (extra || '') + '</h2>' + corpo + '</section>';
  }

  function montar() {
    var s = R.selos, c = R.criativos;
    var h = '';

    h += secao('sbOque', 'O que é',
      '<p>A Ipê é uma fintech fictícia, que oferece conta digital. Este dashboard de mídia paga foi feito para mostrar como eu acompanho a aquisição de app e web, da mídia até o negócio: do investimento nos canais às instalações, contas abertas, primeiros depósitos e ao valor que cada cliente deve gerar.</p>' +
      '<p>Cada aba responde a uma pergunta diferente: a Visão geral mostra os fatos, a Canais mostra onde agir e a Assets mostra quais criativos e palavras sustentam o resultado.</p>');

    h += secao('sbMarca', 'Marca',
      '<div class="sb-marca">' +
        '<img class="sb-marca-ico" src="assets/img/icone-ipe.svg" alt="Ícone da marca Ipê: um chevron amarelo apontando para cima, sobre um quadrado grafite" width="96" height="96">' +
        '<div class="sb-marca-tx">' +
          '<p><b>Por que Ipê.</b> O ipê é uma árvore brasileira que floresce no fim do inverno, quando a paisagem está seca. É essa a promessa da marca: o seu dinheiro rende mesmo quando o cenário está difícil.</p>' +
          '<p>A madeira do ipê está entre as mais duras do país, e é isso que a marca pede emprestado: leveza na cara, solidez por dentro. O acento circunflexo só existe no português e virou o símbolo: uma seta para cima, de rendimento e de alta.</p>' +
          '<p>O amarelo é a cor do ipê e destaca no feed; o grafite dá o peso de instituição financeira. Ficamos longe do azul e do verde, que lembram os grandes bancos e as fintechs de pagamento, e o verde e o vermelho ficam reservados para os sinais do dashboard.</p>' +
        '</div></div>');

    h += secao('sbGlossario', 'Glossário',
      '<dl class="sb-gloss">' + GLOSSARIO.map(function (g) { return '<div><dt>' + g[0] + '</dt><dd>' + g[1] + '</dd></div>'; }).join('') + '</dl>');

    h += secao('sbDados', 'Como os dados foram feitos',
      '<p>Os dados são 100% simulados, por um script em Python com semente fixa (' + D.semente + '), e cobrem ' + I.N + ' dias, de ' + I.diaAno(0) + ' a ' + I.diaAno(I.N - 1) + '. Rodar o script de novo gera sempre os mesmos números. Nenhum dado de cliente real foi usado.</p>' +
      '<p>O MMP simulado é a fonte da verdade: todo número de negócio (instalações, contas, depósitos, receita, pLTV) vem dele. A atribuição é por último clique.</p>' +
      '<div class="sb-aviso"><b>Nota sobre atribuição</b><p>Canais de descoberta, como Meta e TikTok, geram interesse que muitas vezes é convertido depois por outro canal. O último clique tende a subestimá-los e pede um teste de incrementalidade para medir o efeito real. Esse é o tema de um próximo projeto.</p></div>' +
      '<h3>O que foi simulado</h3><ul class="sb-lista">' + SIMULADO.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>');

    h += secao('sbRegras', 'Regras de decisão',
      '<p>Quem decide é uma regra fixa, escrita em código. A IA só explica o que a regra já decidiu.</p>' +
      '<div class="painel sb-painel"><h3>Selos por pLTV/CAC</h3>' +
      '<div class="sb-selos">' +
      '<div><span class="selo escalar">Escalar</span><p>pLTV/CAC acima de ' + n1(s.escalarAcima.toFixed(1)) + '</p></div>' +
      '<div><span class="selo otimizar">Otimizar</span><p>de ' + n1(s.pausarAbaixo.toFixed(1)) + ' a ' + n1(s.escalarAcima.toFixed(1)) + '</p></div>' +
      '<div><span class="selo pausar">Pausar</span><p>abaixo de ' + n1(s.pausarAbaixo.toFixed(1)) + '</p></div>' +
      '</div></div>' +
      '<ul class="sb-lista">' +
      '<li><b>CAC contra a referência:</b> cada campanha é comparada à referência do seu canal e do seu sistema (iOS com iOS, Android com Android, web com web), sempre mostrando a distância exata, como "4,3% acima da referência".</li>' +
      '<li><b>Alertas:</b> criativo cansado (frequência acima de ' + n1(c.cansado.freqAcima) + ' e CTR ' + Math.round(c.cansado.quedaCtr * 100) + '% abaixo de quatro semanas antes), criativo fraco, concentração de verba, além de rótulo, força e palavras-chave no Google. Os limites ficam em um arquivo só.</li>' +
      '<li><b>Testes de criativos:</b> criativo novo (até ' + c.novoDias + ' dias) fica como "Aprendendo" até ' + c.teste.aprendendoContas + ' contas; depois é Vencendo, Perdendo ou Empatado pela distância do CAC à média do grupo (margem de ' + Math.round(c.teste.margemCac * 100) + '%).</li>' +
      '</ul>');

    h += secao('sbIA', 'Como a IA foi usada',
      '<p>O dashboard foi construído com o Claude Code: eu defini o escopo e as regras, e a IA escreveu o código, passo a passo, com revisão minha em cada etapa.</p>' +
      '<p>As análises das abas (Diagnóstico, Explicar e Recomendações) são geradas pelo Claude na montagem e congeladas na página. Não existe chamada à IA quando você abre o site, nem chave de API.</p>' +
      '<p><b>O que funcionou e onde eu entrei.</b> A IA me deu velocidade: construir o dashboard, manter os números em dia e escrever as análises de cada canal levaria semanas se eu fizesse tudo sozinho. Mas ela não acertou tudo de primeira. Eu calibrei o visual, que nas primeiras versões tinha "cara de IA", e corrigi especificações de dados e métricas: faltavam métricas de mídia na aba Canais, um indicador de receita do período assustava mais do que informava e, num texto, ela afirmou que o último clique superestima canais de descoberta, quando é o contrário. Por isso criei um conferidor que recalcula cada número citado.</p>' +
      '<p><b>Onde a IA não fica sozinha.</b> Nas decisões que pedem entendimento profundo do negócio, aquele que só quem vive o dia a dia tem: o contexto do produto, a margem, o momento da empresa e o que já foi testado. Aqui, as regras e os selos foram definidos por mim. A IA explica, mas não decide.</p>');

    h += secao('sbProcesso', 'Processo',
      '<p>Antes do visual atual, testei três direções com os dados do projeto. Nenhuma serviu, mas cada uma ensinou algo. Os prints abaixo abrem a página da exploração.</p>' +
      '<div class="sb-explor">' + EXPLORACOES.map(function (e) {
        return '<a class="sb-ex" href="docs/exploracoes/' + e[3] + '" target="_blank" rel="noopener">' +
          '<img src="docs/exploracoes/' + e[2] + '" alt="Print da direção ' + e[0] + ', ' + e[1] + '" loading="lazy" width="1360" height="900">' +
          '<span class="sb-ex-tx"><b>Direção ' + e[0] + ' · ' + e[1] + '</b><span>' + e[4] + '</span><em>' + e[5] + '</em></span></a>';
      }).join('') + '</div>');

    h += secao('sbAutor', 'Quem fez',
      '<p><b>Leonardo Denis</b>, Growth e Performance.</p>' +
      '<p><a class="sb-link" href="https://www.linkedin.com/in/leonardodenis-growth-performance/" target="_blank" rel="noopener">Ver perfil no LinkedIn</a></p>');

    $('sbCorpo').innerHTML = h;
    $('sbSubnav').innerHTML = SECOES.map(function (x) { return '<a href="#' + x[0] + '" data-sec="' + x[0] + '">' + x[1] + '</a>'; }).join('');
  }

  function marcar() {
    var nav = $('sbSubnav'); if (!nav || $('vSobre').hidden) return;
    var lim = nav.getBoundingClientRect().bottom + 24, atual = null;
    Array.prototype.forEach.call(nav.children, function (a) { if ($(a.dataset.sec).getBoundingClientRect().top <= lim) atual = a.dataset.sec; });
    Array.prototype.forEach.call(nav.children, function (a) { a.classList.toggle('atual', a.dataset.sec === atual); if (a.dataset.sec === atual) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }

  function iniciar() {
    $('sbSubnav').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-sec]'); if (!a) return;
      e.preventDefault(); $(a.dataset.sec).scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    window.addEventListener('scroll', marcar, { passive: true });
  }

  function render() {
    if (!pronto) { montar(); pronto = true; }
    marcar();
  }

  return { iniciar: iniciar, render: render };
})();
