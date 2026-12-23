import { card } from './card'

/** Objetos contados pelas cenas em que aparecem. */
export const objetoMais = [
  card('chapeu', 'objeto', 'Chapéu', ['Cartola'], [
    'https://en.wikipedia.org/wiki/Hat',
    'https://en.wikipedia.org/wiki/Indiana_Jones',
    'https://en.wikipedia.org/wiki/Monkey_D._Luffy',
    'https://en.wikipedia.org/wiki/Oddjob',
    'https://en.wikipedia.org/wiki/The_Little_Prince',
  ], `
    D1 Um arqueólogo arrisca o braço, mas não me deixa pra trás.
    D3 Um capanga de vilão do 007 me jogava pra matar.
    D4 Num livro famoso, adulto olha uma jiboia e acha que sou eu.
    D2 Um pirata de borracha me guarda como tesouro.
    M0 Mágico tira coelho de dentro de mim.
    M0 Pessoa educada me tira pra cumprimentar.
    M0 Rei no baralho e no trono usa outra coisa no meu lugar.
    M0 Um louco me usa enquanto toma chá com a Alice.
    M0 Posso ser de palha, de couro ou de feltro.
    F0 Artista de rua me deixa no chão pra ganhar moeda.
    F0 Caubói não sai sem mim.
    F0 Vento forte é meu pesadelo.
    F0 Na festa junina, fico na cabeça de todo mundo.
  `),
  card('piano', 'objeto', 'Piano', ['Piano de cauda'], [
    'https://en.wikipedia.org/wiki/Piano',
    'https://en.wikipedia.org/wiki/Big_(film)',
    'https://en.wikipedia.org/wiki/Casablanca_(film)',
    'https://en.wikipedia.org/wiki/La_La_Land',
    'https://en.wikipedia.org/wiki/Imagine_(John_Lennon_song)',
  ], `
    D1 Num filme, Tom Hanks me toca com os pés.
    D2 "Toque de novo" virou frase por causa de um bar com um de mim.
    D0 Meu nome completo quer dizer "suave e forte" em italiano.
    D0 Tenho mais de duzentas cordas, mas ninguém me chama de instrumento de corda.
    M4 John Lennon me pintou de branco num clipe.
    M3 Ryan Gosling passou meses comigo por causa de um filme.
    M0 Beethoven me batia tão forte que me quebrava.
    M0 Em desenho animado, caio na cabeça de alguém.
    M0 Mudar de casa comigo é um inferno.
    F0 Tenho 88 teclas.
    F0 Preto e branco, e não sou zebra.
    F0 "Dó, ré, mi, fá" é a primeira coisa que fazem em mim.
    F0 Fico chique na sala, mesmo sem ninguém saber me tocar.
  `),
  card('martelo', 'objeto', 'Martelo', ['Marreta', 'Mjolnir'], [
    'https://en.wikipedia.org/wiki/Hammer',
    'https://en.wikipedia.org/wiki/Mjolnir_(comics)',
    'https://en.wikipedia.org/wiki/The_Shawshank_Redemption',
    'https://en.wikipedia.org/wiki/Hammer_and_sickle',
    'https://en.wikipedia.org/wiki/Donkey_Kong_(arcade_game)',
    'https://en.wikipedia.org/wiki/Oldboy_(2003_film)',
  ], `
    D2 Escondido numa Bíblia, ajudei um banqueiro a fugir da cadeia.
    D5 Num filme coreano, um homem enfrenta um corredor inteiro comigo.
    D3 Já fui parar em bandeira, cruzado com uma foice.
    D4 Num fliperama antigo, eu acabava com barril.
    M1 Só quem é digno consegue me levantar.
    M0 Juiz de filme me bate pra pedir silêncio.
    M0 Médico usa um de mim no seu joelho.
    M0 Leiloeiro me bate, e o quadro está vendido.
    M0 Existo desde a Idade da Pedra.
    F0 Já acertei muito dedo sem querer.
    F0 Minha cabeça é de ferro.
    F0 O prego não gosta de mim.
    F0 Vizinho me usa domingo às oito da manhã.
  `),
  card('relogio', 'objeto', 'Relógio', ['Relógio de pulso', 'Relógio de bolso'], [
    'https://en.wikipedia.org/wiki/Clock',
    'https://en.wikipedia.org/wiki/Pulp_Fiction',
    'https://en.wikipedia.org/wiki/Ben_10',
    'https://en.wikipedia.org/wiki/The_Persistence_of_Memory',
    'https://en.wikipedia.org/wiki/White_Rabbit',
    'https://en.wikipedia.org/wiki/Captain_Hook',
  ], `
    D1 Um boxeador volta pra buscar o que era do pai, e dá tudo errado.
    D3 Um pintor de bigode me derreteu num galho.
    D5 Um crocodilo me engoliu, e um pirata treme só de me ouvir.
    D2 Um menino de 10 anos vira alienígena por minha causa.
    M4 Um coelho apressado não me larga.
    M0 Já fui de sol, de água e de areia.
    M0 A Suíça tem orgulho de me fazer.
    M0 Duas vezes por dia, até quebrado eu acerto.
    M0 No Ano-Novo, todo mundo olha pra mim.
    F0 Tenho ponteiro, mas não aponto pra ninguém.
    F0 De manhã, você me odeia.
    F0 Em aula chata, eu ando devagar.
    F0 Posso ficar no braço ou na parede.
  `),
  card('baralho', 'objeto', 'Baralho', ['Cartas de baralho', 'Cartas', 'Jogo de cartas'], [
    'https://en.wikipedia.org/wiki/Playing_card',
    'https://en.wikipedia.org/wiki/Gambit_(Marvel_Comics)',
    'https://en.wikipedia.org/wiki/Queen_of_Hearts_(Alice%27s_Adventures_in_Wonderland)',
    'https://en.wikipedia.org/wiki/Now_You_See_Me_(film)',
    'https://en.wikipedia.org/wiki/House_of_cards',
  ], `
    D1 Um mutante de Nova Orleans me explode na cara dos outros.
    D2 Num país das maravilhas, eu sou um exército.
    D3 Ladrões mágicos me usam pra distrair todo mundo.
    D0 Nasci na China, faz mais de mil anos.
    M4 Com paciência, viro castelo. Com vento, acabo.
    M0 Tenho quatro reis e nenhum país.
    M0 Cigana diz que lê o futuro em mim.
    M0 Embaralhar bonito impressiona mais que ganhar.
    M0 Tenho um palhaço que quase ninguém usa.
    F0 Truco e buraco dependem de mim.
    F0 Tenho 52 partes, fora o curinga.
    F0 Ouros, copas, espadas e paus.
    F0 Um ás na manga é trapaça comigo.
  `),
  card('espada', 'objeto', 'Espada', ['Katana', 'Excalibur'], [
    'https://en.wikipedia.org/wiki/Sword',
    'https://en.wikipedia.org/wiki/Excalibur',
    'https://en.wikipedia.org/wiki/Kill_Bill:_Volume_1',
    'https://en.wikipedia.org/wiki/Sword_of_Damocles',
    'https://en.wikipedia.org/wiki/Zorro',
    'https://en.wikipedia.org/wiki/He-Man',
    'https://en.wikipedia.org/wiki/Fencing',
  ], `
    D2 Uma noiva de macacão amarelo atravessou o Japão atrás de uma de mim.
    D3 Fiquei pendurada por um fio sobre a cabeça de um bajulador.
    D4 Um mascarado me usa pra assinar com uma letra só.
    D1 Uma moça que mora num lago já cuidou de mim.
    M1 Só o rei certo me tirou da pedra.
    M5 "Eu tenho a força!", grita alguém me levantando.
    M6 Virei esporte olímpico, com roupa branca e fio.
    M0 Samurai me tratava como parte da alma.
    M0 Rainha me encosta no seu ombro, e você vira cavaleiro.
    F0 Tenho cabo, lâmina e muita história.
    F0 Minha parceira é a bainha.
    F0 Pirata, ninja e mosqueteiro brigam comigo.
    F0 Escudo é o melhor jeito de me parar.
  `),
  card('balao', 'objeto', 'Balão', ['Bexiga'], [
    'https://en.wikipedia.org/wiki/Balloon',
    'https://en.wikipedia.org/wiki/Up_(2009_film)',
    'https://en.wikipedia.org/wiki/It_(2017_film)',
    'https://en.wikipedia.org/wiki/Girl_with_Balloon',
    'https://en.wikipedia.org/wiki/99_Luftballons',
    'https://en.wikipedia.org/wiki/Winnie-the-Pooh_(book)',
  ], `
    D1 Um viúvo amarrou milhares de mim no telhado e foi embora de casa.
    D3 Num muro de Londres, escapo da mão de uma menina.
    D4 Noventa e nove de mim quase começaram uma guerra, numa música alemã.
    D5 Um urso me usou pra roubar mel.
    M2 Vermelho e perto de um bueiro, sou mau sinal.
    M0 Já fui feito com parte de dentro de bicho.
    M0 O gás que me faz subir também deixa a voz fina.
    M0 Mágico de festa me torce até virar cachorro.
    M0 Agulha é meu fim.
    F0 Vivo em festa de aniversário.
    F0 Se me encher demais, leva susto.
    F0 Criança chora quando eu fujo pro céu.
    F0 No dia seguinte, estou murcho no canto da sala.
  `),
  card('urso-pelucia', 'objeto', 'Urso de pelúcia', ['Ursinho de pelúcia', 'Teddy Bear', 'Ursinho'], [
    'https://en.wikipedia.org/wiki/Teddy_bear',
    'https://en.wikipedia.org/wiki/Ted_(film)',
    'https://en.wikipedia.org/wiki/Toy_Story_3',
    'https://en.wikipedia.org/wiki/Mr._Bean',
    'https://en.wikipedia.org/wiki/Lots-O%27-Huggin%27_Bear',
  ], `
    D0 Ganhei apelido de presidente porque ele não quis atirar num bicho.
    D1 Num filme, falo palavrão e moro com o meu dono adulto.
    D3 Um inglês atrapalhado e quase mudo me leva pra todo lugar.
    D4 Já fui vilão de creche, com cheiro de morango.
    M0 Nasci quase ao mesmo tempo na Alemanha e nos Estados Unidos.
    M0 Um de mim, bem antigo, vale carro em leilão.
    M0 Olho de botão é charme meu.
    M0 Bombeiro e policial às vezes me dão pra acalmar criança.
    M0 Máquina de garra vive me deixando cair.
    F0 Sou presente clássico de Dia dos Namorados.
    F0 Durmo abraçado toda noite.
    F0 Meu recheio é puro algodão ou espuma.
    F0 Pareço bravo na floresta, mas aqui só dou carinho.
  `),
  card('orelhao', 'objeto', 'Orelhão', ['Telefone público', 'Cabine telefônica'], [
    'https://pt.wikipedia.org/wiki/Orelh%C3%A3o',
    'https://en.wikipedia.org/wiki/Telephone_booth',
    'https://en.wikipedia.org/wiki/The_Matrix',
  ], `
    D0 Uma arquiteta nascida em Xangai me desenhou.
    D0 Meu formato foi inspirado num ovo.
    D0 Cheguei às ruas do Rio e de São Paulo em 1972.
    D1 Um super-herói trocava de roupa num parente meu.
    M2 Num filme, gente foge da simulação pelo meu fio.
    M0 Já funcionei com ficha, depois com cartão.
    M0 Colecionador guardava o cartãozinho que eu usava.
    M0 Trote era diversão de criança comigo.
    M0 Quase sumi da rua.
    F0 "Chamada a cobrar, para aceitá-la..."
    F0 Pareço um capacete gigante na calçada.
    F0 O celular me aposentou.
    F0 Pra falar com privacidade, enfie a cabeça em mim.
  `),
  card('batom', 'objeto', 'Batom', ['Baton'], [
    'https://en.wikipedia.org/wiki/Lipstick',
    'https://en.wikipedia.org/wiki/Elizabeth_Arden',
    'https://en.wikipedia.org/wiki/Lipstick_effect',
  ], `
    D0 Na Segunda Guerra, me usar era quase um dever.
    D0 No século 19, mulher de respeito não me usava.
    D0 Já me fizeram com besouro esmagado.
    D1 Sufragistas me usavam como sinal de coragem.
    M0 Rainha da Inglaterra já teve uma cor só dela.
    M0 Já fui guardado em papel de seda, antes de ganhar tubo.
    M0 Ladra de filme escreve recado no espelho comigo.
    M2 Na crise, dizem que eu vendo mais.
    M0 Meu tubo que gira tem uns cem anos.
    F0 Mancho gola de camisa e estrago casamento.
    F0 No dente, eu passo vergonha.
    F0 Vermelho é a minha cor mais famosa.
    F0 Depois do almoço, precisa me retocar.
  `),
  card('camera', 'objeto', 'Câmera fotográfica', ['Câmera', 'Máquina fotográfica', 'Máquina de fotografia'], [
    'https://en.wikipedia.org/wiki/Camera',
    'https://en.wikipedia.org/wiki/Spider-Man',
    'https://en.wikipedia.org/wiki/View_from_the_Window_at_Le_Gras',
    'https://en.wikipedia.org/wiki/Instant_camera',
    'https://en.wikipedia.org/wiki/Hasselblad',
    'https://en.wikipedia.org/wiki/Rear_Window',
  ], `
    D4 Doze de mim ficaram na Lua, pra aliviar o peso.
    D5 Num filme de Hitchcock, um homem de perna quebrada espia vizinho comigo.
    D2 Meu primeiro trabalho que sobrou levou horas pra ficar pronto.
    D1 Um super-herói me usa pra pagar o aluguel.
    M3 Tenho uma versão que cospe o resultado na hora.
    M0 Antigamente, ninguém sorria pra mim: demorava demais.
    M0 Eu tinha 36 chances e nenhuma borracha.
    M0 Já fui do tamanho de um quarto inteiro.
    M0 Paparazzo vive pendurado em mim.
    F0 Todo mundo fala "xis" pra mim.
    F0 Turista me usa no pescoço.
    F0 O celular tomou meu lugar no bolso.
    F0 Meu olho é de vidro e pisca com um clique.
  `),
  card('lego', 'objeto', 'Lego', ['Blocos de montar', 'Peças de Lego', 'Bloquinhos de montar'], [
    'https://en.wikipedia.org/wiki/Lego',
    'https://en.wikipedia.org/wiki/The_Lego_Movie',
    'https://en.wikipedia.org/wiki/Lego_minifigure',
  ], `
    D0 Meu nome vem de "brinque bem", em dinamarquês.
    D0 Comecei numa oficina de carpinteiro.
    D0 Uma fábrica minha faz mais pneu que marca de carro.
    D0 Meu encaixe de hoje é o mesmo desde 1958.
    M1 No cinema, tudo é incrível comigo.
    M2 Meus bonecos têm mão em forma de C.
    M0 Já fizeram casa de verdade só com pedaços de mim.
    M0 Tenho parque de diversões com meu nome.
    M0 Batman, Star Wars e Harry Potter já têm versão minha.
    F0 Pisar em mim descalço é tortura.
    F0 Sou colorido e cheio de pininhos.
    F0 Vem com manual, mas a graça é inventar.
    F0 Sempre some uma peça debaixo do sofá.
  `),
  card('celular', 'objeto', 'Celular', ['Telefone celular', 'Smartphone', 'Iphone'], [
    'https://en.wikipedia.org/wiki/Mobile_phone',
    'https://en.wikipedia.org/wiki/Motorola_DynaTAC',
    'https://en.wikipedia.org/wiki/Snake_(1998_video_game)',
    'https://en.wikipedia.org/wiki/Scream_(1996_film)',
    'https://en.wikipedia.org/wiki/IPhone_(1st_generation)',
  ], `
    D1 Na primeira vez que funcionei, foi pra provocar um concorrente.
    D1 Eu pesava mais de um quilo e custava quase 4 mil dólares.
    D2 Uma cobrinha comendo pontinho foi meu primeiro vício.
    D0 Já fui tijolo e já fui flip.
    M4 Em 2007, um homem de gola alta me apresentou de novo ao mundo.
    M0 No cinema, pedem pra me desligar.
    M0 No avião, eu tenho um modo só meu.
    M0 Mergulho no vaso sanitário é um clássico meu.
    M0 Já serviram arroz pra me salvar.
    F0 Acordo você e durmo do seu lado.
    F0 1% de bateria dá desespero.
    F0 Minha tela vive trincada.
    F0 Me procuram com a lanterna acesa, e eu estou na mão.
  `),
  card('chave', 'objeto', 'Chave', ['Molho de chaves'], [
    'https://en.wikipedia.org/wiki/Lock_and_key',
    'https://en.wikipedia.org/wiki/Coraline',
    'https://en.wikipedia.org/wiki/Bluebeard',
    'https://en.wikipedia.org/wiki/Saint_Peter',
    'https://en.wikipedia.org/wiki/Benjamin_Franklin',
    'https://en.wikipedia.org/wiki/Key_to_the_City',
  ], `
    D4 Dizem que voei numa pipa, no meio de um raio.
    D1 Uma menina de cabelo azul me usa e acha outra mãe.
    D2 Num conto antigo, um marido de barba azul avisa: essa, não use.
    D3 Um santo porteiro me carrega no céu.
    M0 Já fui de madeira, no tempo do Egito antigo.
    M0 Rei Momo ganha uma de mim, enorme, no Carnaval.
    M0 Sirvo pra casa, carro e coração, nas músicas.
    M0 Debaixo do tapete é o pior lugar pra me esconder.
    M0 Hotel me trocou por cartão.
    F0 Sumo bem na hora de sair.
    F0 Tenho dente e não mordo.
    F0 Se eu quebrar lá dentro, chama alguém.
    F0 Cadeado sem mim não serve pra nada.
  `),
  card('vela', 'objeto', 'Vela', ['Vela de aniversário', 'Velas'], [
    'https://en.wikipedia.org/wiki/Candle',
    'https://en.wikipedia.org/wiki/Beauty_and_the_Beast_(1991_film)',
    'https://en.wikipedia.org/wiki/Hocus_Pocus_(1993_film)',
    'https://en.wikipedia.org/wiki/Birthday_cake',
  ], `
    D2 Três bruxas voltaram porque um garoto me acendeu.
    D1 Num castelo da Disney, eu canto, danço e falo francês.
    D0 Já fui feita com gordura de baleia.
    D0 Antes do despertador, eu ajudava a contar as horas.
    M3 Me sopram, e eu tenho que realizar pedido.
    M0 Em jantar romântico, eu crio o clima.
    M0 Abelha ajuda a me fabricar.
    M0 No terreiro e na igreja, eu trabalho muito.
    M0 Tem versão com cheiro de baunilha.
    F0 Quando cai a luz, todo mundo me procura.
    F0 Fico menor enquanto trabalho.
    F0 Todo ano aumenta uma no seu bolo.
    F0 Quem sai com casal faz o meu papel.
  `),
  card('lampada', 'objeto', 'Lâmpada', ['Lâmpada mágica', 'Lâmpada elétrica'], [
    'https://en.wikipedia.org/wiki/Incandescent_light_bulb',
    'https://en.wikipedia.org/wiki/Centennial_Light',
    'https://en.wikipedia.org/wiki/Aladdin_(1992_Disney_film)',
    'https://en.wikipedia.org/wiki/Stranger_Things_season_1',
    'https://en.wikipedia.org/wiki/Pixar',
  ], `
    D1 Uma irmã minha funciona num quartel há mais de cem anos.
    D3 Uma mãe desesperada conversou com o filho sumido por mim.
    D4 Um parente meu pula em cima de uma letra antes de todo filme.
    D0 Thomas Edison ficou com a fama, mas não me inventou sozinho.
    M2 Uma versão antiga minha guarda um gênio azul.
    M0 Em desenho, apareço quando alguém tem uma ideia.
    M0 Já fui quente. Hoje sou de LED.
    M0 Quando queimo, ninguém quer subir na escada.
    M0 "Quantas pessoas pra me trocar?" é piada velha.
    F0 Moro no teto.
    F0 Mosquito me adora.
    F0 Um clique na parede, e eu trabalho.
    F0 Pai reclama quando me deixam ligada à toa.
  `),
  card('tesoura', 'objeto', 'Tesoura', ['Tesourinha'], [
    'https://en.wikipedia.org/wiki/Scissors',
    'https://en.wikipedia.org/wiki/Edward_Scissorhands',
    'https://en.wikipedia.org/wiki/Rock_paper_scissors',
    'https://en.wikipedia.org/wiki/Us_(2019_film)',
    'https://en.wikipedia.org/wiki/Samson',
  ], `
    D1 Um rapaz pálido tem um monte de mim no lugar dos dedos.
    D3 Num terror, gente de macacão vermelho carrega uma dourada.
    D0 Já existia algo como eu há mais de três mil anos.
    D0 Quase nunca penso em quem é canhoto.
    M2 Ganho do papel e perco da pedra.
    M0 Prefeito adora me usar em fita vermelha.
    M0 Dizem que me deixar aberta dá azar.
    M0 Na escola, minha ponta é redonda.
    M0 Tenho dois olhos e não enxergo.
    F0 Correr comigo na mão dá bronca.
    F0 Cabeleireiro depende de mim.
    F0 Franja feita em casa é culpa minha.
    F0 Costureira esconde uma só pra tecido.
  `),
  card('moeda', 'objeto', 'Moeda', ['Moedinha', 'Moeda de um real'], [
    'https://en.wikipedia.org/wiki/Coin',
    'https://en.wikipedia.org/wiki/Two-Face',
    'https://en.wikipedia.org/wiki/Trevi_Fountain',
    'https://en.wikipedia.org/wiki/No_Country_for_Old_Men',
    'https://en.wikipedia.org/wiki/Scrooge_McDuck',
    'https://en.wikipedia.org/wiki/Charon%27s_obol',
  ], `
    D1 Um vilão de rosto dividido deixa tudo na minha mão.
    D3 Num posto de gasolina, um assassino manda escolher um lado meu.
    D5 Na Grécia antiga, me botavam na boca do morto.
    D4 Um pato milionário guarda a primeira que ganhou.
    M2 Jogam milhares de mim por dia numa fonte de Roma.
    M0 Encanador de videogame me pega batendo a cabeça.
    M0 Começo jogo de futebol voando.
    M0 Mágico me acha atrás da sua orelha.
    M0 Tem gente que me coleciona.
    F0 Tenho cara, mas não tenho corpo.
    F0 Moro no porquinho.
    F0 Padaria nunca tem uma de mim pra troco.
    F0 Me acham no sofá e ficam ricos por um minuto.
  `),
  card('travesseiro', 'objeto', 'Travesseiro', ['Almofada'], [
    'https://en.wikipedia.org/wiki/Pillow',
    'https://en.wikipedia.org/wiki/Tooth_fairy',
    'https://en.wikipedia.org/wiki/Pillow_fight',
    'https://en.wikipedia.org/wiki/One_Flew_Over_the_Cuckoo%27s_Nest_(film)',
    'https://en.wikipedia.org/wiki/Dakimakura',
  ], `
    D0 No Egito antigo, eu era de pedra.
    D4 No Japão, tenho versão comprida com estampa de personagem de desenho.
    D3 Fui a arma no final triste de um filme de hospício.
    D0 Na China antiga, me faziam de porcelana.
    M1 Uma fada passa por baixo de mim atrás de dente.
    M2 Existe um dia mundial pra bater nos outros comigo.
    M0 Já fui de pena de ganso. Hoje, quase sempre de espuma.
    M0 Meu lado gelado é o mais disputado.
    M0 Em hotel, chego em dupla.
    F0 Eu sei quem baba.
    F0 Já ouvi muito choro escondido.
    F0 Uso fronha.
    F0 Consulte a mim antes de tomar uma decisão.
  `),
  card('pipa', 'objeto', 'Pipa', ['Papagaio', 'Pandorga', 'Arraia'], [
    'https://en.wikipedia.org/wiki/Kite',
    'https://en.wikipedia.org/wiki/The_Kite_Runner',
    'https://en.wikipedia.org/wiki/Mary_Poppins_(film)',
    'https://pt.wikipedia.org/wiki/Pipa_(brinquedo)',
    'https://en.wikipedia.org/wiki/Marco_Polo',
  ], `
    D0 Já servi pra mandar sinal em guerra na China.
    D1 Um livro sobre o Afeganistão começa com menino correndo atrás de mim.
    D2 Uma babá mágica termina o filme comigo no céu.
    D0 Ajudei cientista a estudar o clima.
    M3 Mudo de nome em cada canto do Brasil.
    M0 Bambu, papel de seda e cola: nasci.
    M3 Rabo eu tenho, bicho não sou.
    M0 Fio de luz é o meu cemitério.
    M0 Um esporte de praia usa uma prima minha pra puxar gente na água.
    F3 Cerol em mim é proibido e perigoso.
    F0 Sem vento, eu nem levanto.
    F3 Férias de julho, e o céu fica cheio de mim.
    F0 Menino sai correndo quando me cortam.
  `),
]
