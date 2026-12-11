// Navegação entre abas (pelo # da URL, funciona sem servidor) e arranque da página.
(function () {
  var ABAS = {
    'visao-geral': 'Visão geral',
    'canais': 'Canais',
    'assets': 'Assets',
    'sobre': 'Sobre o projeto'
  };
  var links = document.querySelectorAll('nav a');

  function mostrar() {
    var aba = location.hash.replace('#', '');
    if (!ABAS[aba]) aba = 'visao-geral';
    Array.prototype.forEach.call(links, function (a) {
      if (a.dataset.aba === aba) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var visao = aba === 'visao-geral';
    document.getElementById('vVisao').hidden = !visao;
    document.getElementById('vEmBreve').hidden = visao;
    document.title = ABAS[aba] + ' · Ipê Aquisição';
    if (visao) window.IPE_VISAO.render();
    else document.getElementById('ebTitulo').textContent = ABAS[aba];
  }

  window.IPE_VISAO.iniciar();
  window.addEventListener('hashchange', mostrar);
  mostrar();
})();
