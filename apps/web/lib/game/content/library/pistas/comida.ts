import { card } from './card'

export const comida = [
  card('acai', 'comida', 'Açaí', ['Açaí na tigela', 'Vinho de açaí'], [
    'https://pt.wikipedia.org/wiki/A%C3%A7a%C3%AD',
    'https://en.wikipedia.org/wiki/A%C3%A7a%C3%AD_palm',
  ], `
    D0 Uma lenda diz que nasci das lágrimas de uma índia.
    D0 Meu nome é o de uma moça escrito ao contrário.
    D1 Até 80% de mim é caroço.
    D1 Venho de uma palmeira que passa dos 25 metros.
    M0 Na minha terra, me comem com farinha.
    M0 Combino com peixe assado e camarão.
    M0 No Pará, também me chamam de vinho, sem ter álcool.
    M1 A família Gracie, do jiu-jítsu, ajudou a me espalhar.
    M0 Meu tronco também dá palmito.
    F1 Sou uma frutinha redonda, quase preta de tão roxa.
    F1 Fora do Norte, viro sobremesa com granola e banana.
    F0 Com guaraná e gelo, pareço sorvete.
    F1 Quase todo mundo que me produz está na Amazônia.
  `),
  card('tacaca', 'comida', 'Tacacá', ['Tacaca'], [
    'https://pt.wikipedia.org/wiki/Tacac%C3%A1',
    'https://en.wikipedia.org/wiki/Tacac%C3%A1',
  ], `
    D0 Sou primo de uma sopa indígena chamada mani poi.
    D0 Meu nome tem a ver com goma.
    D0 Quase tudo em mim vem da mandioca.
    D0 Meu caldo é amarelo.
    M0 Sou servido na cuia.
    M0 Sou quente, mesmo no calor do Norte.
    M0 Levo camarão seco.
    M0 Tenho uma goma que muita gente estranha na primeira vez.
    M0 Sou de origem indígena.
    F0 Deixo sua boca dormente.
    F0 Levo jambu e tucupi.
    F1 Fim de tarde em Belém combina comigo.
    F0 Me tomam, não me mastigam.
  `),
  card('manicoba', 'comida', 'Maniçoba', ['Feijoada paraense'], [
    'https://pt.wikipedia.org/wiki/Mani%C3%A7oba',
    'https://en.wikipedia.org/wiki/Mani%C3%A7oba',
  ], `
    D0 Se me fizerem com pressa, viro veneno.
    D0 Meu nome quer dizer folha de mandioca.
    D0 Também sou tradição em Cachoeira, na Bahia.
    D0 Em Lagarto, no Sergipe, também me adoram.
    M0 Fico quase uma semana no fogo.
    M0 Nasci na cozinha indígena.
    M0 Sou verde bem escura, e minha cara não ajuda.
    M0 Levo carne de porco, de boi e defumado.
    M1 Minha folha moída se chama maniva.
    F0 Pareço um prato com feijão, só que sem feijão.
    F0 Sou prato típico do Pará.
    F0 Quem me vê desconfia, quem me prova repete.
    F0 Perto de mim, até churrasco é comida rápida.
  `),
  card('pao-de-queijo', 'comida', 'Pão de queijo', ['Pãozinho de queijo'], [
    'https://pt.wikipedia.org/wiki/P%C3%A3o_de_queijo',
    'https://en.wikipedia.org/wiki/P%C3%A3o_de_queijo',
  ], `
    D0 Nasci no século 18, dizem.
    D0 No começo, aproveitavam sobra dura da fazenda pra me fazer.
    D1 Não tenho glúten.
    D1 Tenho versão recheada com goiabada derretida.
    M0 Não levo trigo: sou de mandioca.
    M0 Levo ovos e leite.
    M1 Sou crocante por fora e puxento por dentro.
    M1 Meço de 3 a 5 centímetros.
    M1 Já tem gente me comendo na Austrália.
    F0 Minas Gerais é minha terra.
    F1 Sou ótimo no café da manhã.
    F1 Sou uma bolinha assada.
    F1 Me vendem quentinho em padaria e lanchonete.
  `),
  card('feijoada', 'comida', 'Feijoada', ['Feijoada completa', 'Feijoada brasileira'], [
    'https://pt.wikipedia.org/wiki/Feijoada',
  ], `
    D0 Contam uma história errada sobre a minha origem.
    D0 Minhas raízes estão no norte de Portugal.
    D0 Do outro lado do Atlântico, posso ser branca ou vermelha.
    D0 Sou uma mistura de tradições de povos diferentes.
    M0 Laranja fatiada me acompanha.
    M0 Couve refogada é minha parceira.
    M0 Farofa em cima de mim nunca é demais.
    M0 Levo vários tipos de carne de porco.
    M0 Levo carne salgada.
    F0 Sou preta, quente e pesada.
    F0 Dizem que sou o prato nacional do Brasil.
    F0 Arroz branco vem junto comigo.
    F0 Depois de mim, só uma rede.
  `),
  card('sushi', 'comida', 'Sushi', ['Suchi', 'Comida japonesa'], [
    'https://en.wikipedia.org/wiki/Sushi',
  ], `
    D0 Comecei como um jeito de guardar peixe por meses.
    D0 Meu nome tem a ver com gosto azedo.
    D0 Fui fast food em Tóquio, uns 200 anos atrás.
    D0 Um dos meus tipos era lanche de casa de aposta.
    M0 Meu arroz leva vinagre.
    M0 Já me fizeram com kani, lá na Califórnia.
    M0 Alga costuma me abraçar.
    M0 Gengibre em conserva é meu acompanhante.
    M0 Meu tipo mais comum é um bolinho com peixe em cima.
    F0 Shoyu e wasabi andam comigo.
    F0 Muita gente me confunde com sashimi.
    F0 Venho de um país feito de ilhas.
    F0 Quem tem medo de peixe cru passa longe de mim.
  `),
  card('pizza', 'comida', 'Pizza', ['Piza', 'Pitza'], [
    'https://en.wikipedia.org/wiki/Pizza',
  ], `
    D0 Meu nome já aparecia num papel do ano 997.
    D0 Uma lenda diz que ganhei nome de rainha em 1889.
    D0 Em inglês, já me chamaram de torta de tomate.
    D0 A arte de me fazer virou patrimônio da Unesco.
    M0 Nasci em Nápoles, do jeito que me conhecem hoje.
    M0 Gosto de forno a lenha.
    M0 Na Itália, chego na mesa sem estar cortada.
    M0 Botam até abacaxi em mim.
    M0 Sou redonda, mas minha caixa é quadrada.
    F0 Chego de delivery na noite da preguiça.
    F0 Sirvo pra comer com a mão.
    F0 Me vendem até congelada no mercado.
    F0 Metade de um sabor, metade de outro, por favor.
  `),
  card('coxinha', 'comida', 'Coxinha', ['Coxinha de frango', 'Coxinha de galinha'], [
    'https://pt.wikipedia.org/wiki/Coxinha',
  ], `
    D0 Uma lenda diz que nasci pra um filho da princesa Isabel.
    D0 Uma fazenda de Limeira jura que me inventou.
    D0 Fui vendida em porta de fábrica.
    D0 Sou do século 19.
    M0 Sou paulista.
    M0 Tenho forma de gota.
    M0 Passo na farinha de rosca antes do óleo.
    M0 Minha massa leva o caldo do recheio.
    M0 Catupiry em mim é um luxo.
    F0 Tenho nome de um pedaço de bicho.
    F0 Sou um salgado frito.
    F0 Meu recheio clássico é desfiado.
    F0 Me comem pela ponta ou pela bunda, e dá briga.
  `),
  card('brigadeiro', 'comida', 'Brigadeiro', ['Negrinho', 'Docinho de festa'], [
    'https://pt.wikipedia.org/wiki/Brigadeiro_(doce)',
    'https://en.wikipedia.org/wiki/Brigadeiro',
  ], `
    D0 Tenho nome de patente militar.
    D0 Meu nome vem de um candidato a presidente dos anos 40.
    D0 No Sul, me chamam por outro nome.
    D0 Já me venderam pra juntar dinheiro de campanha.
    M1 Dá pra me fazer até no micro-ondas.
    M0 Levo manteiga.
    M1 Comecei a aparecer lá pelos anos 20, diz uma pesquisa.
    M1 Tem quem me coma de colher.
    M0 Beijinho e cajuzinho são meus primos de festa.
    F0 Uso roupinha de papel e fico na mesa do bolo.
    F0 Granulado é minha roupa.
    F0 Sou feito de leite condensado e chocolate.
    F0 Roubar um de mim antes do parabéns é tradição.
  `),
  card('chocolate', 'comida', 'Chocolate', ['Barra de chocolate'], [
    'https://en.wikipedia.org/wiki/Chocolate',
  ], `
    D0 Minha matéria-prima já foi dinheiro.
    D0 Eu era uma bebida amarga, com pimenta.
    D0 Meu ingrediente cresceu no Equador há mais de 5 mil anos.
    D0 A maior parte da minha matéria-prima vem da África.
    M0 Os maias diziam que eu era presente dos deuses.
    M0 Cachorro não pode nem chegar perto de mim.
    M0 Tenho uma versão branca que muita gente diz que não conta.
    M0 Tenho cafeína.
    M0 Só cheguei na Europa no século 16.
    F0 Na Páscoa, viro ovo.
    F0 Posso ser bem amargo ou bem doce.
    F0 Venho de uma fruta que cresce na Amazônia.
    F0 Derreto na mão e na boca.
  `),
]
