// "Pergunte ao analista": botão fixo em todas as abas que abre uma gaveta à direita com perguntas de diretor.
// As respostas foram escritas pelo Claude na montagem e salvas em data/textos-ia.js (bloco "pergunte"):
// não é um chat ao vivo e a página não chama nenhuma IA. Números conferidos por scripts/conferir_textos_ia.py.
window.IPE_PERGUNTE = (function () {
  var I = window.IPE, N = I.N;
  var PG = (window.IPE_TEXTOS || {}).pergunte;
  var NOME_ABA = { 'visao-geral': 'Visão geral', canais: 'Canais', assets: 'Assets', sobre: 'Sobre o projeto' };
  var botao, gaveta, fundo, aberta = false;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function rotuloVer(v) {
    var p = [NOME_ABA[v.aba]];
    if (v.aba === 'canais') { p.push(v.canal === 'Todos' ? 'todos os canais' : v.canal); if (v.sistema && v.sistema !== 'Todos') p.push(v.sistema); }
    else if (v.aba === 'assets') p.push(v.canal === 'Todos' ? 'todos os canais' : v.canal);
    return 'Ver em ' + p.join(' › ');
  }

  function item(it) {
    var id = 'pg-' + it.id;
    var corpo = '<p>' + esc(it.resposta) + '</p>';
    if (it.lista) corpo += '<ol class="pg-lista">' + it.lista.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>';
    if (it.teste) corpo += '<div class="pg-hipotese"><b>Hipótese a testar</b><p>' + esc(it.teste) + '</p></div>';
    if (it.ver) corpo += '<button type="button" class="pg-ver" data-id="' + it.id + '">' + esc(rotuloVer(it.ver)) + '</button>';
    return '<li class="pg-item">' +
      '<button type="button" class="pg-pergunta" aria-expanded="false" aria-controls="' + id + '"><span>' + esc(it.pergunta) + '</span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>' +
      '<div class="pg-resposta" id="' + id + '" hidden>' + corpo + '</div></li>';
  }

  function montar() {
    botao = document.createElement('button');
    botao.type = 'button'; botao.className = 'pg-botao'; botao.setAttribute('aria-haspopup', 'dialog');
    botao.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.6 1.3c0 1.7-2.1 2-2.1 3.2M12 16.6h.01"/></svg><span>Pergunte ao analista</span>';

    fundo = document.createElement('div'); fundo.className = 'pg-fundo'; fundo.hidden = true;

    gaveta = document.createElement('aside');
    gaveta.className = 'pg-gaveta'; gaveta.hidden = true;
    gaveta.setAttribute('role', 'dialog'); gaveta.setAttribute('aria-modal', 'true'); gaveta.setAttribute('aria-labelledby', 'pgTitulo');
    var grupos = PG.temas.map(function (t) {
      var its = PG.itens.filter(function (x) { return x.tema === t; });
      return '<section class="pg-tema"><h3>' + esc(t) + '</h3><ul>' + its.map(item).join('') + '</ul></section>';
    }).join('');
    gaveta.innerHTML =
      '<div class="pg-cab"><div><h2 id="pgTitulo">Pergunte ao analista</h2>' +
      '<p class="pg-base">IA · dados de ' + I.dia(N - 30) + ' a ' + I.diaAno(N - 1) + ' (30 dias)</p></div>' +
      '<button type="button" class="pg-fechar" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
      '<div class="pg-corpo">' +
      '<p class="pg-aviso">Não é um chat ao vivo. As respostas foram escritas pelo Claude na montagem do site, a partir dos dados simulados, e ficam salvas na página: não dá para fazer perguntas novas.</p>' +
      '<p class="pg-aviso pg-periodo" hidden></p>' + grupos + '</div>';

    document.body.appendChild(botao); document.body.appendChild(fundo); document.body.appendChild(gaveta);

    botao.addEventListener('click', abrir);
    fundo.addEventListener('click', fechar);
    gaveta.querySelector('.pg-fechar').addEventListener('click', fechar);
    gaveta.addEventListener('click', function (e) {
      var q = e.target.closest('.pg-pergunta');
      if (q) {
        var aberto = q.getAttribute('aria-expanded') === 'true';
        q.setAttribute('aria-expanded', aberto ? 'false' : 'true');
        document.getElementById(q.getAttribute('aria-controls')).hidden = aberto;
        return;
      }
      var v = e.target.closest('.pg-ver');
      if (v) irPara(PG.itens.filter(function (x) { return x.id === v.dataset.id; })[0].ver);
    });
    document.addEventListener('keydown', function (e) {
      if (!aberta) return;
      if (e.key === 'Escape') { fechar(); return; }
      if (e.key !== 'Tab') return;
      var f = gaveta.querySelectorAll('button:not([hidden])');
      var vis = Array.prototype.filter.call(f, function (b) { return b.offsetParent !== null; });
      var pri = vis[0], ult = vis[vis.length - 1];
      if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
      else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
    });
  }

  function abrir() {
    var P = window.IPE_ESTADO.periodo, av = gaveta.querySelector('.pg-periodo');
    av.hidden = P === 30;
    av.textContent = 'O filtro de período está em ' + P + ' dias; as respostas usam sempre os últimos 30 dias.';
    aberta = true; gaveta.hidden = false; fundo.hidden = false;
    document.body.classList.add('pg-travado');
    void gaveta.offsetWidth;            // força o navegador a desenhar a posição inicial antes da transição
    gaveta.classList.add('aberta');
    gaveta.querySelector('.pg-fechar').focus();
  }

  function fechar() {
    aberta = false; gaveta.classList.remove('aberta'); gaveta.hidden = true; fundo.hidden = true;
    document.body.classList.remove('pg-travado');
    botao.focus();
  }

  // Leva à aba com os filtros da resposta e o período de 30 dias (o das respostas).
  function irPara(v) {
    if (v.aba === 'canais') window.IPE_CANAIS.ir(v);
    if (v.aba === 'assets') window.IPE_ASSETS.ir(v);
    window.IPE_APP.periodo(30);
    fechar();
    if (location.hash === '#' + v.aba) window.IPE_APP.mostrar(); else location.hash = v.aba;
    window.scrollTo(0, 0);
  }

  function iniciar() { if (PG && PG.itens && PG.itens.length) montar(); }

  return { iniciar: iniciar };
})();
