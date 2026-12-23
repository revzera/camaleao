import { card } from './card'

export const lugar = [
  card('cristo-redentor', 'lugar', 'Cristo Redentor', ['Cristo', 'Estátua do Cristo', 'Christ the Redeemer'], [
    'https://en.wikipedia.org/wiki/Christ_the_Redeemer_(statue)',
  ], `
    D0 Quem me criou nasceu em Paris, mas meu rosto é obra de um romeno.
    D0 Levei nove anos pra ficar pronto.
    D0 Um raio já me deixou sem um pedaço do dedo.
    D0 Sou de concreto por dentro e pedra-sabão por fora.
    M0 Peso mais de 600 toneladas.
    M0 Tenho 30 metros, sem contar onde eu piso.
    M0 Fui eleito uma das novas sete maravilhas do mundo.
    M0 Tem uma capela embaixo de mim.
    M0 Moro num morro de 700 metros, no meio de uma floresta.
    F0 Estou sempre de braços abertos.
    F0 Tenho a melhor vista do Rio de Janeiro.
    F0 Virei símbolo do Brasil lá fora.
    F0 Quem me visita tira foto imitando a minha pose.
  `),
  card('torre-eiffel', 'lugar', 'Torre Eiffel', ['Eiffel', 'Eiffel Tower'], [
    'https://en.wikipedia.org/wiki/Eiffel_Tower',
  ], `
    D0 O combinado era eu durar só 20 anos.
    D0 Um monte de artista assinou um protesto contra mim.
    D0 No calor eu cresco alguns centímetros.
    D0 Tenho o nome de 72 cientistas gravado em mim.
    M0 Nasci pra uma feira mundial, em 1889.
    M0 Fui a construção mais alta do mundo por 41 anos.
    M0 Já fui outdoor gigante de uma marca de carro.
    M0 Virar antena de rádio ajudou a me salvar da demolição.
    M0 Golpista já me vendeu pra ferro-velho.
    F0 Meu apelido é Dama de Ferro.
    F0 Tenho três andares pra visitar, e dá pra subir de escada até o segundo.
    F0 Moro numa capital da Europa.
    F0 Meu sobrenome é o do engenheiro que me fez.
  `),
  card('marajo', 'lugar', 'Ilha do Marajó', ['Marajó', 'Ilha de Marajó'], [
    'https://en.wikipedia.org/wiki/Maraj%C3%B3',
    'https://pt.wikipedia.org/wiki/Ilha_de_Maraj%C3%B3',
  ], `
    D0 Meu tamanho é parecido com o da Suíça.
    D0 Muito antes de Cabral, já fazia cerâmica caprichada.
    D0 No meu litoral dá pra surfar na pororoca.
    D0 Boa parte de mim fica debaixo d'água na época da chuva.
    M0 De um lado tenho rio, do outro tenho mar.
    M1 Aqui se dança lundu e se faz cerâmica há séculos.
    M0 Fico na foz do Amazonas.
    M0 Tenho mais de dez municípios.
    M1 Meu leite mais famoso não é de vaca.
    F0 Tenho mais búfalo do que você imagina.
    F0 Fico no Pará.
    F1 Dá pra visitar fazenda de búfalo e tomar banho em praia de água doce.
    F1 Dizem que sou a maior do mundo cercada por rio e mar.
  `),
  card('teatro-amazonas', 'lugar', 'Teatro Amazonas', ['Ópera de Manaus', 'Teatro de Manaus'], [
    'https://en.wikipedia.org/wiki/Amazon_Theatre',
    'https://pt.wikipedia.org/wiki/Teatro_Amazonas',
    'https://pt.wikipedia.org/wiki/Cal%C3%A7ad%C3%A3o_de_Copacabana',
  ], `
    D0 Minha cúpula tem 36 mil peças de cerâmica.
    D0 Tenho quase 200 lustres, vários de vidro italiano.
    D0 Meu telhado veio da França.
    D1 Fui inaugurado no último dia de 1896.
    M0 Fui pago com dinheiro de borracha.
    M0 Apareço num filme do alemão Werner Herzog.
    M1 Virei Patrimônio Mundial em 2026.
    M0 Cantor lírico atravessa a floresta pra se apresentar em mim.
    M0 Os White Stripes já tocaram em mim.
    F0 Minha cúpula tem as cores da bandeira do Brasil.
    F1 Fico perto do encontro de dois rios que não se misturam.
    F1 Sou o maior símbolo cultural da minha cidade.
    F2 Na minha frente tem um calçadão de ondas pretas e brancas.
  `),
  card('muralha', 'lugar', 'Muralha da China', ['Grande Muralha', 'Muralha'], [
    'https://en.wikipedia.org/wiki/Great_Wall_of_China',
  ], `
    D0 Usaram arroz pra me deixar de pé.
    D0 Tijolo é coisa recente em mim: antes eu era de terra batida.
    D0 Meus trechos somam mais de 20 mil quilômetros.
    D0 Sou vários pedaços, feitos por gente diferente em séculos diferentes.
    M0 Fui feita pra segurar invasor do norte.
    M0 Minha parte mais visitada fica pertinho de Pequim.
    M0 Minha parte mais famosa é da dinastia Ming.
    M0 Usavam fumaça pra mandar recado de uma torre minha pra outra.
    M0 Também servi pra cobrar imposto de quem passava.
    F0 Dizem que dá pra me ver da Lua. É mentira.
    F0 Sou patrimônio mundial e fico na Ásia.
    F0 Fui eleita uma das novas sete maravilhas do mundo.
    F0 Sou comprida demais pra caber numa foto só.
  `),
  card('las-vegas', 'lugar', 'Las Vegas', ['Vegas'], [
    'https://en.wikipedia.org/wiki/Las_Vegas',
  ], `
    D0 Meu nome quer dizer "os prados", em espanhol.
    D0 Virei cidade em 1905, com um leilão de terrenos.
    D0 Nos anos 50, dava pra ver nuvem de bomba atômica daqui.
    D0 Uma represa enorme ajudou a me fazer crescer.
    M0 Fico no meio de um deserto.
    M0 Meu apelido é Cidade do Pecado.
    M0 Sou a maior cidade do meu estado.
    M0 Minha rua mais famosa nem fica dentro dos meus limites.
    M0 Tenho um museu só sobre a máfia.
    F0 Vivo de cassino.
    F0 Casar aqui é tão fácil que muita gente casa.
    F0 Todo filme de aposta parece que passa aqui.
    F0 Meus hotéis brigam pra ver qual é o maior.
  `),
  card('noronha', 'lugar', 'Fernando de Noronha', ['Noronha'], [
    'https://en.wikipedia.org/wiki/Fernando_de_Noronha',
    'https://pt.wikipedia.org/wiki/Fernando_de_Noronha',
  ], `
    D0 Américo Vespúcio passou uma semana em mim.
    D0 Já fui prisão.
    D0 Meu aeroporto foi obra dos americanos, em 1942.
    D0 Tenho 21 ilhas.
    M0 Sou de Pernambuco, mas fico mais perto do Rio Grande do Norte.
    M0 Golfinho-rotador adora me visitar.
    M0 Meu relógio fica uma hora na frente de Brasília.
    M0 Darwin passou por mim e anotou tudo.
    M1 Todo dia, golfinhos se reúnem numa das minhas baías.
    F0 Sou um arquipélago no Atlântico.
    F1 Uma praia minha já foi eleita a melhor do mundo.
    F0 Mergulho aqui é passeio obrigatório.
    F0 Vivo de turista que gosta de praia.
  `),
  card('veneza', 'lugar', 'Veneza', ['Venezia', 'Venice'], [
    'https://en.wikipedia.org/wiki/Venice',
  ], `
    D0 Meus prédios se apoiam em troncos de árvore enfiados na lama.
    D0 Já fui um país que mandava no comércio do Mediterrâneo.
    D0 Sou feita de mais de cem ilhinhas.
    D0 Vidro bom é na ilha aqui do lado.
    M0 Sou a terra do Marco Polo.
    M0 Tenho mais de 400 pontes.
    M0 Quando a maré sobe demais, eu alago.
    M0 Também me chamam de Cidade das Máscaras.
    M0 Tenho um dos festivais de cinema mais famosos do mundo.
    F0 Carro aqui não entra: o táxi é um barco.
    F0 Vivo com água no pé.
    F0 Meu passeio mais famoso é romântico e custa caro.
    F0 Minhas ruas são canais.
  `),
  card('antartida', 'lugar', 'Antártida', ['Antártica', 'Continente Antártico', 'Polo Sul'], [
    'https://en.wikipedia.org/wiki/Antarctica',
  ], `
    D0 Não tenho dono: um tratado me protege desde 1959.
    D0 Sou um deserto, mas ninguém pensa nisso.
    D0 No verão moram umas 5 mil pessoas em mim, todas a trabalho.
    D0 Já fiz 89 graus negativos.
    M0 Sou maior que o Brasil.
    M0 Em 1911, um norueguês chegou primeiro no meu ponto mais disputado.
    M0 Guardo a maior parte da água doce do mundo.
    M0 Tenho um vulcão ativo.
    M0 No verão, meu sol não se põe.
    F0 Aqui tem foca, baleia e muito pinguim.
    F0 O imperador que mora em mim é um pinguim.
    F0 Nenhum lugar do mundo é mais frio que eu.
    F0 Sou quase toda coberta de gelo.
  `),
  card('ver-o-peso', 'lugar', 'Ver-o-Peso', ['Mercado Ver-o-Peso', 'Veropa'], [
    'https://pt.wikipedia.org/wiki/Ver-o-Peso',
    'https://www.correiobraziliense.com.br/cbradar/mercado-de-ferro-ver-o-peso-belem-europa/',
    'https://diariodopara.com.br/encartes/na-estrada-com-o-diario/ver-o-peso-o-cartao-postal-de-belem-e-da-amazonia/',
    'https://portalamazonia.com/turismo/seis-motivos-para-conhecer-o-mercado-ver-o-peso-em-belem/',
  ], `
    D0 Comecei em 1625, cobrando imposto.
    D1 Minha parte de ferro foi inaugurada em 1901.
    D0 Sou patrimônio tombado desde 1977.
    D1 Tenho quatro torres com escamas de zinco.
    M0 Fico na beira da baía do Guajará.
    M2 Tenho fama de maior feira a céu aberto da América Latina.
    M2 Minhas erveiras têm banho pra tudo.
    M3 Aqui, açaí vem com peixe, e pedir açúcar entrega que você é turista.
    M2 Tenho mais de mil barracas.
    F2 Turista sai de mim com sacola cheia e cheiro de erva.
    F3 Vende-se tucupi, maniva, cupuaçu e castanha.
    F2 Vendo de peixe fresco a remédio de mato.
    F0 Meu nome tem hífen e parece uma ordem.
  `),
]
