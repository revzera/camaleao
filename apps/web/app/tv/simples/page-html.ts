// Página inteira da TV simples. Roda em navegador de 2015: no script só ES5 e
// XMLHttpRequest; no CSS só flex sem gap, float e medidas em rem.
export const SIMPLE_SCRIPT = `(function () {
  var tela = document.getElementById('tela'), aviso = document.getElementById('aviso'), sair = document.getElementById('sair')
  var chave = null, atual = null, desde = 0, fim = 0, pedindo = false, falhas = 0, esperas = [], confirma = 0

  function medir() {
    var w = window.innerWidth || document.documentElement.clientWidth, h = window.innerHeight || document.documentElement.clientHeight
    var r = Math.min(w / 128, h / 72)
    document.documentElement.style.fontSize = r + 'px'
    tela.style.left = Math.max(0, (w - r * 128) / 2) + 'px'
    tela.style.top = Math.max(0, (h - r * 72) / 2) + 'px'
  }
  function pedir(metodo, url, pronto) {
    var x = new XMLHttpRequest()
    x.open(metodo, url, true)
    x.timeout = 10000
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return
      var dados = null
      try { dados = JSON.parse(x.responseText) } catch (e) {}
      pronto(x.status, dados)
    }
    x.send(null)
  }
  // Mesa cheia: o bloco que passaria do fim da tela encolhe até caber.
  function caber() {
    var blocos = tela.querySelectorAll('.lado,.corpo,.meio'), limite = tela.clientHeight * 0.86, i, k
    for (i = 0; i < blocos.length; i++) {
      k = blocos[i].offsetHeight ? Math.min(1, limite / blocos[i].offsetHeight) : 1
      blocos[i].style.webkitTransform = blocos[i].style.transform = k < 1 ? 'scale(' + k + ')' : ''
    }
  }
  function agendar(el, nome, mostrar) {
    var falta = Number(el.getAttribute(nome)) - (new Date().getTime() - desde)
    if (falta <= 0) { el.style.display = mostrar ? '' : 'none'; return }
    el.style.display = mostrar ? 'none' : ''
    esperas.push(setTimeout(function () { el.style.display = mostrar ? '' : 'none'; caber() }, falta))
  }
  function desenhar(d) {
    fim = d.endsIn === null ? 0 : new Date().getTime() + d.endsIn
    if (d.html !== atual) {
      // Página recém-aberta não repete o suspense.
      if (d.key !== chave) desde = chave === null ? 0 : new Date().getTime()
      chave = d.key
      atual = d.html
      while (esperas.length) clearTimeout(esperas.pop())
      tela.innerHTML = d.html
      document.body.style.backgroundColor = d.color
      var i, antes = tela.querySelectorAll('[data-ate]'), depois = tela.querySelectorAll('[data-depois]')
      for (i = 0; i < antes.length; i++) agendar(antes[i], 'data-ate', false)
      for (i = 0; i < depois.length; i++) agendar(depois[i], 'data-depois', true)
      caber()
      var abrir = document.getElementById('abrir')
      sair.style.display = abrir ? 'none' : ''
      if (abrir) { abrir.onclick = function () { criar(abrir) }; abrir.focus() }
    }
    contar()
  }
  function contar() {
    var s = document.getElementById('seg')
    if (s) s.innerHTML = fim ? String(Math.max(0, Math.ceil((fim - new Date().getTime()) / 1000))) : ''
  }
  function buscar() {
    if (pedindo) return
    pedindo = true
    pedir('GET', '/tv/simples/tela?t=' + new Date().getTime(), function (status, dados) {
      pedindo = false
      if (status === 200 && dados) { falhas = 0; desenhar(dados) } else falhas++
      aviso.style.display = falhas > 1 ? 'block' : 'none'
    })
  }
  function criar(botao) {
    botao.disabled = true
    botao.innerHTML = 'Abrindo a sala...'
    pedir('POST', '/api/tv', function (status, dados) {
      if (status === 201) { buscar(); return }
      botao.disabled = false
      botao.innerHTML = 'Usar como TV'
      var erro = document.getElementById('erro')
      if (erro) erro.textContent = (dados && dados.error) || 'Não deu pra abrir a sala. Tente de novo.'
    })
  }
  sair.onclick = function () {
    if (new Date().getTime() - confirma > 5000) {
      confirma = new Date().getTime()
      sair.innerHTML = 'Sair mesmo?'
      setTimeout(function () { sair.innerHTML = 'Sair' }, 5000)
      return
    }
    confirma = 0
    pedir('DELETE', '/api/tv', function () { sair.innerHTML = 'Sair'; buscar() })
  }
  window.onresize = function () { medir(); caber() }
  medir()
  buscar()
  setInterval(buscar, 2500)
  setInterval(contar, 250)
})()`

const CSS = `
html{font-size:1.38vh}
body{margin:0;background:#17795B;color:#fff;font:2.6rem/1.3 Arial,Helvetica,sans-serif;overflow:hidden}
#tela{position:absolute;left:0;top:0;width:128rem;height:72rem;overflow:hidden}
h1,h2,h3,p,ol{margin:0;padding:0}
h1{font-size:5rem;line-height:1.1;margin-bottom:1.6rem}h2{font-size:3.8rem;line-height:1.15}h3{font-size:1.15em}
p{margin-bottom:1.2rem}.p{font-size:2.3rem;margin-bottom:.8rem}.g{font-size:8rem;font-weight:bold;line-height:1.1}
.meio{padding:9rem 8rem 0;text-align:center}
.lado{position:absolute;left:4rem;top:4rem;width:38rem;text-align:center}
.lado,.meio{-webkit-transform-origin:50% 0;transform-origin:50% 0}.corpo{-webkit-transform-origin:0 0;transform-origin:0 0}
.lado.dir{left:auto;right:4rem}
.corpo{position:absolute;left:46rem;top:4rem;width:78rem}
.corpo.cheio{left:4rem}.corpo.tab{left:58rem;width:66rem}
.carta{background:#fff;color:#141414;border-radius:2rem;padding:2.4rem;margin-top:2rem}
.carta p{margin:1rem 0 0}.carta small{display:block;margin-bottom:1.6rem;font-size:2.2rem}
.carta.alta{margin-top:0;min-height:44rem;padding:5rem 3rem 2rem;box-sizing:border-box}.carta.alta h2{font-size:4.6rem}
.rosto{border-radius:50%;vertical-align:middle}
.gente{display:inline-block;white-space:nowrap;border-radius:5rem;margin:0 1rem 1rem 0;padding:.3rem 1.6rem .3rem .3rem;background:#141414}
.gente b{margin-left:.8rem}.gente i,.frase i{font-style:normal;font-size:.8em;margin-left:.8rem;padding:.1em .5em;border-radius:1em;background:#fff;color:#141414}
.frase i{background:#141414;color:#fff}
.roda{margin-bottom:1.4rem}
.dono .rosto{margin:0 1.4rem 1.2rem 0}
.votos{margin-bottom:.6rem}.votos h3{margin-bottom:.6rem}
.frase{background:#fff;color:#141414;border-radius:1.4rem;padding:.6em .8em;margin:0 0 .5em;font-weight:bold}
.premio{font-size:3rem}
.pista{background:#fff;color:#141414;border-radius:1.2rem;padding:.45em .7em;margin-bottom:.35em;line-height:1.2}
.pista.nova{font-weight:bold}.pista.meia{display:inline-block;width:49%;margin-right:1%;box-sizing:border-box;vertical-align:top}.pista b{margin-right:.4em}
.numeros{margin-top:1.4rem}.numeros span{display:inline-block;width:5.4rem;line-height:5.4rem;margin-right:1rem;border-radius:50%;text-align:center;font-weight:bold;background:#fff;color:#141414}
.numeros .usado{opacity:.3}
.placar{list-style:none;text-align:left;margin-top:1rem;overflow:hidden}
.placar li{line-height:4rem;padding:.5rem 1.6rem .5rem .5rem;border-radius:3rem;margin-bottom:.3rem;height:4rem;overflow:hidden}
.placar li span{display:inline-block;max-width:58%;margin-left:1.2rem;vertical-align:middle;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.placar li b{float:right}.placar .aceso{background:#fff;color:#141414}.placar .gelo{background:#C9EEFF;color:#0B2A55;box-shadow:inset 0 .7rem 0 #fff,inset 0 -.25rem 0 #7CC4EE}
.muitos li{float:left;width:50%;box-sizing:border-box;font-size:1.9rem;line-height:2.8rem;height:3.8rem}.muitos li span{margin-left:.6rem}
.casa{position:absolute;left:4rem;top:1rem}.casa>img:first-child{width:100%;height:100%}
.peao{position:absolute;border:.2rem solid #fff;box-sizing:border-box}
.qr{width:34rem;height:34rem;border-radius:1.6rem;margin-bottom:1.4rem}.codigo{font-size:8rem;line-height:1;letter-spacing:.6rem}
button{font:bold 3.6rem Arial,sans-serif;border:.4rem solid transparent;border-radius:6rem;padding:1.4rem 4rem;background:#FFD02B;color:#141414;cursor:pointer}
button:focus{border-color:#fff}
#sair{position:absolute;right:1.4rem;bottom:1.2rem;font-size:1.9rem;padding:.6rem 1.8rem;background:#141414;color:#fff;border-width:.2rem}
#aviso{display:none;position:absolute;left:0;bottom:0;padding:.8rem 2rem;background:#141414}
`

export const SIMPLE_PAGE = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Camaleão na TV</title><style>${CSS}</style></head>
<body><div id="tela"><div class="meio"><h1 class="g">Camaleão</h1><p>Carregando...</p></div></div>
<button type="button" id="sair" style="display:none">Sair</button><div id="aviso">Sem conexão, voltando...</div>
<script>${SIMPLE_SCRIPT}</script></body></html>`
