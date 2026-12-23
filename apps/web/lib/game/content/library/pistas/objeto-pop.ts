import { card } from './card'

/** Objetos contados pelas cenas em que aparecem. */
export const objetoPop = [
  card('bengala', 'objeto', 'Bengala', ['Cajado'], [
    'https://en.wikipedia.org/wiki/Walking_stick',
    'https://en.wikipedia.org/wiki/Willy_Wonka_%26_the_Chocolate_Factory',
    'https://en.wikipedia.org/wiki/House_(TV_series)',
    'https://en.wikipedia.org/wiki/The_Tramp',
    'https://en.wikipedia.org/wiki/Candy_cane',
    'https://en.wikipedia.org/wiki/White_cane',
    'https://en.wikipedia.org/wiki/Sphinx',
    'https://en.wikipedia.org/wiki/Swordstick',
  ], `
    D1 Apresentei ao mundo o dono de uma fábrica de chocolate, que fingia mancar.
    D2 Um médico genial e grosso não dava um passo sem mim.
    D3 No cinema mudo, fiz trio com um bigodinho e um chapéu-coco.
    D7 Já escondi uma espada dentro de mim.
    M6 Num enigma antigo, sou a terceira perna.
    M5 Quando sou branca, ajudo quem não enxerga.
    M0 Homem elegante me usava até sem precisar.
    M0 Posso ser de madeira ou de metal, com borracha na ponta.
    M0 Fico mais popular depois dos 70.
    F4 No Natal, tenho versão de açúcar, toda listrada.
    F0 Ajudo quem não confia muito na própria perna.
    F0 Vovô me leva pra passear.
    F0 Velhinho bravo de desenho me balança no ar.
  `),
  card('varinha', 'objeto', 'Varinha mágica', ['Varinha', 'Varinha de condão'], [
    'https://en.wikipedia.org/wiki/Wand',
    'https://en.wikipedia.org/wiki/Magical_objects_in_Harry_Potter',
    'https://en.wikipedia.org/wiki/Cinderella_(1950_film)',
    'https://en.wikipedia.org/wiki/The_Fairly_OddParents',
    'https://en.wikipedia.org/wiki/Dowsing',
  ], `
    D2 Com uma ajudinha minha, uma abóbora virou carruagem.
    D1 Dizem que sou eu que escolho o dono, e não o contrário.
    D4 Tenho uma parente que promete achar água debaixo da terra.
    D0 Já tive parente em túmulo egípcio, feito de marfim de hipopótamo.
    M1 Quebrada e remendada, fiz um ruivo cuspir lesma.
    M1 Posso ter pena de fênix por dentro.
    M3 Dois padrinhos de cabelo verde e rosa me usam com estrela na ponta.
    M1 Tem uma de mim, de sabugueiro, que dizem ser imbatível.
    M1 Numa certa escola, sou material obrigatório.
    F0 Na mão errada, sou só um graveto.
    F0 Me apontam pra uma cartola, e sai um coelho.
    F0 Fada não sai de casa sem mim.
    F1 Preciso da palavra certa pra funcionar.
  `),
  card('skate', 'objeto', 'Skate', ['Skateboard', 'Prancha de skate'], [
    'https://en.wikipedia.org/wiki/Skateboarding',
    'https://en.wikipedia.org/wiki/Back_to_the_Future_Part_II',
    'https://en.wikipedia.org/wiki/The_Simpsons_Movie',
    'https://en.wikipedia.org/wiki/Rayssa_Leal',
    'https://en.wikipedia.org/wiki/Tony_Hawk%27s',
    'https://en.wikipedia.org/wiki/Back_to_the_Future',
  ], `
    D1 Num filme de 1989, eu era rosa e flutuava.
    D0 Nasci porque o mar às vezes fica sem onda.
    D0 Minhas rodinhas já foram de argila.
    D2 Um menino amarelo andou pelado em mim no cinema.
    M5 Marty McFly fugiu de valentão comigo.
    M0 Estreei nas Olimpíadas em Tóquio.
    M4 Um atleta chamado Tony virou videogame por minha causa.
    M3 Uma maranhense de 13 anos ganhou prata olímpica em mim.
    M0 Tenho uma lixa em cima, pra ninguém escorregar.
    F0 Sou uma tábua com quatro rodinhas.
    F0 Corrimão e escadaria são meu parquinho.
    F0 Joelho ralado faz parte do pacote.
    F0 Ando nas ruas e nas pistas, sempre com alguém em pé em mim.
  `),
  card('guitarra', 'objeto', 'Guitarra', ['Guitarra elétrica'], [
    'https://en.wikipedia.org/wiki/Electric_guitar',
    'https://en.wikipedia.org/wiki/Monterey_International_Pop_Festival',
    'https://en.wikipedia.org/wiki/Back_to_the_Future',
    'https://pt.wikipedia.org/wiki/Marcha_contra_a_Guitarra_El%C3%A9trica',
    'https://en.wikipedia.org/wiki/Slash_(musician)',
    'https://en.wikipedia.org/wiki/Guitar_Hero',
    'https://en.wikipedia.org/wiki/Red_Special',
    'https://en.wikipedia.org/wiki/Air_guitar',
  ], `
    D3 Teve passeata contra mim em São Paulo, em 1967.
    D1 Botaram fogo em mim no palco, e o público amou.
    D2 Um garoto dos anos 80 me tocou num baile de 1955.
    D0 Uma das minhas primeiras versões tinha apelido de frigideira.
    M6 Um astrofísico fez a dele em casa, com madeira de lareira.
    M4 Um cabeludo de cartola é um dos meus maiores parceiros.
    M5 Num videogame, me trocaram por cinco botões coloridos.
    M0 Sem caixa de som, quase ninguém me escuta.
    M0 Já fui quebrada no palco de propósito.
    F7 Tem gente que me toca no ar, sem ter nada na mão.
    F0 Tenho seis cordas e vivo plugada.
    F0 Na hora do solo, todo mundo olha pra mim.
    F0 Sem mim, o rock perde a graça.
  `),
  card('oculos-escuros', 'objeto', 'Óculos escuros', ['Óculos de sol', 'Ray-Ban'], [
    'https://en.wikipedia.org/wiki/Sunglasses',
    'https://en.wikipedia.org/wiki/Men_in_Black_(1997_film)',
    'https://en.wikipedia.org/wiki/Terminator_2:_Judgment_Day',
    'https://en.wikipedia.org/wiki/Risky_Business',
    'https://en.wikipedia.org/wiki/The_Matrix',
    'https://en.wikipedia.org/wiki/Anna_Wintour',
    'https://en.wikipedia.org/wiki/Aviator_sunglasses',
  ], `
    D1 Dois agentes me colocam antes de apagar a sua memória.
    D0 Juiz chinês me usava pra ninguém saber o que ele pensava.
    D2 Um robô vindo do futuro pega moto, jaqueta e eu.
    D3 Tom Cruise me vendeu mais que muito comercial, em 1983.
    M4 Um hacker de casaco preto briga sem me tirar da cara.
    M0 No gelo, já me fizeram de marfim, com só uma frestinha.
    M6 Um modelo meu nasceu pra piloto de avião.
    M5 A chefona da Vogue quase nunca aparece sem mim.
    M0 Posso ser espelhado, e aí você se vê em mim.
    F0 Escondo olheira e ressaca.
    F0 Na praia, moro no nariz ou na cabeça.
    F0 À noite, só me usa quem quer aparecer.
    F0 Dia nublado, eu fico na gaveta.
  `),
  card('anel', 'objeto', 'Anel', ['Aliança', 'Anel de noivado'], [
    'https://en.wikipedia.org/wiki/Ring_(jewellery)',
    'https://en.wikipedia.org/wiki/The_Lord_of_the_Rings',
    'https://en.wikipedia.org/wiki/Captain_Planet_and_the_Planeteers',
    'https://en.wikipedia.org/wiki/Ring_of_the_Fisherman',
    'https://en.wikipedia.org/wiki/Green_Lantern',
    'https://en.wikipedia.org/wiki/Single_Ladies_(Put_a_Ring_on_It)',
    'https://en.wikipedia.org/wiki/Rings_of_Saturn',
    'https://en.wikipedia.org/wiki/Engagement_ring',
  ], `
    D3 Quando um papa morre, o dele é destruído.
    D2 Cinco de mim, juntos, chamavam um herói contra a poluição.
    D0 Já servi pra carimbar carta de rei.
    D4 Um herói verde me recarrega numa lanterna.
    M1 Um baixinho de pé peludo andou meses só pra me jogar fora.
    M1 Uma criatura magrela me chamava de precioso.
    M6 Saturno tem um monte de mim.
    M5 A Beyoncé avisou: gostou, tinha que ter me colocado.
    M1 Já deixei gente invisível.
    F7 Costumo aparecer com alguém de joelhos.
    F0 Moro no dedo.
    F7 Me tirar pra ir na balada dá divórcio.
    F0 Posso ter brilhante ou ser só uma argolinha.
  `),
  card('vassoura', 'objeto', 'Vassoura', ['Vassourinha'], [
    'https://en.wikipedia.org/wiki/Broom',
    'https://en.wikipedia.org/wiki/Fantasia_(1940_film)',
    'https://pt.wikipedia.org/wiki/J%C3%A2nio_Quadros',
    'https://en.wikipedia.org/wiki/Curling',
    'https://en.wikipedia.org/wiki/Quidditch',
    'https://en.wikipedia.org/wiki/Kiki%27s_Delivery_Service',
  ], `
    D2 Já ajudei a eleger um presidente do Brasil.
    D1 O Mickey me deu vida pra carregar água e se arrependeu.
    D3 Tenho uma prima que trabalha no gelo, nas Olimpíadas de Inverno.
    D5 Uma menina de laço vermelho faz entrega comigo.
    M4 Tem um esporte inteiro jogado em cima de mim.
    M4 O modelo Nimbus 2000 era sonho de consumo.
    M0 Atrás da porta, dizem que eu espanto visita.
    M0 Já fui feita de galho e de palha. Hoje, muito de plástico.
    M0 Me batem no teto pra reclamar do vizinho.
    F0 Minha melhor amiga é a pá.
    F0 Junto poeira, mas não guardo.
    F0 Bruxa que se preze estaciona uma de mim em casa.
    F0 Trabalho em pé, arrastando a cara no chão.
  `),
  card('mascara', 'objeto', 'Máscara', ['Máscaras'], [
    'https://en.wikipedia.org/wiki/Mask',
    'https://en.wikipedia.org/wiki/Michael_Myers_(Halloween)',
    'https://en.wikipedia.org/wiki/Money_Heist',
    'https://en.wikipedia.org/wiki/Jason_Voorhees',
    'https://en.wikipedia.org/wiki/Plague_doctor_costume',
    'https://en.wikipedia.org/wiki/Lucha_libre',
    'https://en.wikipedia.org/wiki/Guy_Fawkes_mask',
    'https://en.wikipedia.org/wiki/The_Mask_(1994_film)',
  ], `
    D1 Um assassino me usa com o rosto do Capitão Kirk pintado de branco.
    D2 Assaltantes espanhóis me escolheram com a cara de um pintor.
    D3 Um maníaco de acampamento só me adotou no terceiro filme.
    D4 Médico já me usou com bico de pássaro.
    M5 No México, lutador que me perde perde a honra.
    M6 Com bigodinho e sorriso, virei a cara de um grupo de hackers.
    M7 Jim Carrey ficou verde por minha causa.
    M0 Já fui de ouro no enterro de um faraó.
    M0 Em 2020, ninguém saía sem mim.
    F0 Super-herói me usa pra ninguém descobrir quem ele é.
    F0 Em baile chique, deixo o flerte mais misterioso.
    F0 Cubro o rosto, inteiro ou pela metade.
    F0 No Carnaval, apareço aos montes.
  `),
  card('fita-cassete', 'objeto', 'Fita cassete', ['Fita K7', 'K7', 'Cassete'], [
    'https://en.wikipedia.org/wiki/Cassette_tape',
    'https://en.wikipedia.org/wiki/Guardians_of_the_Galaxy_(film)',
    'https://en.wikipedia.org/wiki/13_Reasons_Why',
    'https://en.wikipedia.org/wiki/Stranger_Things_season_4',
    'https://en.wikipedia.org/wiki/Mixtape',
    'https://en.wikipedia.org/wiki/Walkman',
  ], `
    D1 Um herói espacial guarda uma de mim, presente da mãe.
    D2 Numa série adolescente, uma caixa cheia de mim conta treze motivos.
    D0 Já guardei programa de computador.
    D0 Nasci em 1963, numa empresa holandesa.
    M3 Uma ruiva escapou de um monstro graças à música que eu tocava.
    M4 Eu era declaração de amor: uma seleção feita à mão.
    M5 O Walkman me levou pra passear.
    M0 O CD me aposentou.
    M0 Tenho lado A e lado B.
    F0 Uma caneta já salvou minha vida.
    F0 Pra ouvir de novo, tem que rebobinar.
    F0 Tenho dois furinhos no meio.
    F0 Gravavam do rádio em mim, torcendo pro locutor calar a boca.
  `),
  card('controle-videogame', 'objeto', 'Controle de videogame', ['Joystick', 'Controle', 'Manete'], [
    'https://en.wikipedia.org/wiki/Game_controller',
    'https://en.wikipedia.org/wiki/Titan_submersible_implosion',
    'https://en.wikipedia.org/wiki/Konami_Code',
    'https://en.wikipedia.org/wiki/Rumble_Pak',
    'https://en.wikipedia.org/wiki/DualShock',
    'https://en.wikipedia.org/wiki/Wii_Remote',
    'https://en.wikipedia.org/wiki/Atari_CX40_joystick',
  ], `
    D1 Um submarino que sumiu em 2023 era pilotado com um de mim.
    D2 Cima, cima, baixo, baixo: em mim, isso virou lenda.
    D3 Nos anos 90, aprendi a tremer.
    D0 Já me usaram até em equipamento militar.
    M4 Xis, bolinha, quadrado e triângulo moram em mim.
    M5 Uma versão minha, branca e fininha, saía voando na TV da sala.
    M6 Já fui só uma alavanca com um botão vermelho.
    M0 Minha pilha acaba bem na hora do chefão.
    M0 Já tive fio, e todo mundo tropeçava.
    F0 O irmão mais novo ganha um de mim desligado.
    F0 Quem perde põe a culpa em mim.
    F0 Seu polegar me conhece bem.
    F0 Às vezes sou arremessado no sofá, de raiva.
  `),
]
