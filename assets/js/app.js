// Navegação entre abas (pelo # da URL, funciona sem servidor), período global e arranque.
(function () {
  var I = window.IPE;
  var ABAS = [
    { id: 'visao-geral', nome: 'Visão geral', icone: 'painel' },
    { id: 'canais', nome: 'Canais', icone: 'canais' },
    { id: 'assets', nome: 'Assets', icone: 'assets' },
    { id: 'sobre', nome: 'Sobre o projeto', icone: 'sobre' }
  ];
  var nome = {}; ABAS.forEach(function (a) { nome[a.id] = a.nome; });

  // menu lateral
  document.getElementById('nav').innerHTML = ABAS.map(function (a) {
    return '<a href="#' + a.id + '" data-aba="' + a.id + '">' + I.icone(a.icone) + '<span>' + a.nome + '</span></a>';
  }).join('');
  document.getElementById('rodapeMenu').innerHTML =
    '<b>Dados simulados</b>' + I.diaAno(0) + ' a ' + I.diaAno(I.N - 1) + '<br>MMP simulado, semente ' + I.D.semente;

  // período global: vale para todas as abas
  window.IPE_ESTADO = { periodo: 30 };
  var botoesPeriodo = document.querySelectorAll('.seg-periodo button');
  function definirPeriodo(d) {
    window.IPE_ESTADO.periodo = d;
    Array.prototype.forEach.call(botoesPeriodo, function (x) {
      x.setAttribute('aria-pressed', +x.dataset.d === d ? 'true' : 'false');
    });
  }
  Array.prototype.forEach.call(botoesPeriodo, function (b) {
    b.addEventListener('click', function () { definirPeriodo(+b.dataset.d); mostrar(); });
  });

  function mostrar() {
    var aba = location.hash.replace('#', '');
    if (!nome[aba]) aba = 'visao-geral';
    Array.prototype.forEach.call(document.querySelectorAll('#nav a'), function (a) {
      if (a.dataset.aba === aba) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var visao = aba === 'visao-geral', canais = aba === 'canais', assets = aba === 'assets', sobre = aba === 'sobre';
    document.getElementById('vVisao').hidden = !visao;
    document.getElementById('vCanais').hidden = !canais;
    document.getElementById('vAssets').hidden = !assets;
    document.getElementById('vSobre').hidden = !sobre;
    document.getElementById('vEmBreve').hidden = true;
    document.title = nome[aba] + ' · Ipê Aquisição';
    if (visao) window.IPE_VISAO.render();
    else if (canais) window.IPE_CANAIS.render();
    else if (assets) window.IPE_ASSETS.render();
    else window.IPE_SOBRE.render();
  }

  window.IPE_VISAO.iniciar();
  window.IPE_CANAIS.iniciar();
  window.IPE_ASSETS.iniciar();
  window.IPE_SOBRE.iniciar();
  window.IPE_APP = { mostrar: mostrar, periodo: definirPeriodo };   // usado pelo "Pergunte ao analista"
  window.IPE_PERGUNTE.iniciar();
  window.addEventListener('hashchange', mostrar);
  mostrar();
})();

// Botão de tela cheia dos gráficos (vale para qualquer aba)
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.expandir');
  if (b) window.IPE.expandir(b.getAttribute('data-graf'), b);
});
