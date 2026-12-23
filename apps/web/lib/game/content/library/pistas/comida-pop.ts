import { card } from './card'

export const comidaPop = [
  card('hamburguer', 'comida', 'Hambúrguer', ['Hamburger', 'Burger', 'X-Burguer', 'Cheeseburger'], [
    'https://en.wikipedia.org/wiki/Hamburger',
    'https://en.wikipedia.org/wiki/Big_Mac_Index',
    'https://en.wikipedia.org/wiki/Pulp_Fiction',
    'https://en.wikipedia.org/wiki/Popeye',
    'https://en.wikipedia.org/wiki/Cultured_meat',
  ], `
    D1 Economista me usa pra comparar moeda de país.
    D2 Num filme do Tarantino, um matador me prova antes do serviço.
    D4 Já me fizeram em laboratório, por uma fortuna.
    D3 Um amigo do Popeye me come hoje e promete pagar na terça.
    M0 Meu nome lembra uma cidade alemã, mas fiquei famoso nos Estados Unidos.
    M0 Um palhaço de cabelo vermelho me vendia.
    M0 Tenho versão de grão-de-bico, de soja e até de siri.
    M0 No Brasil, me botam ovo, bacon e milho.
    M0 Gourmet, custo o triplo e venho torto.
    F0 Dois pães e um disco de carne.
    F0 Queijo derretido em mim ganha um X.
    F0 Batata frita é minha companheira.
    F0 Me pegam com as duas mãos e o molho cai.
  `),
  card('batata-frita', 'comida', 'Batata frita', ['Batata', 'Batatinha frita', 'French fries'], [
    'https://en.wikipedia.org/wiki/French_fries',
    'https://en.wikipedia.org/wiki/Freedom_fries',
    'https://en.wikipedia.org/wiki/Squid_Game',
    'https://en.wikipedia.org/wiki/Potato',
  ], `
    D1 Um congresso já trocou meu nome por birra com um país.
    D0 A Bélgica jura que eu nasci lá, não na França.
    D0 No Canadá, me afogam em queijo e molho de carne.
    D3 Meu ingrediente veio dos Andes.
    M2 Numa série coreana, boneca gigante fala de mim em português.
    M0 Na Holanda, gostam de mim com maionese.
    M0 Dois banhos de óleo me deixam melhor.
    M0 No fundo do saquinho sempre tem mais de mim.
    M0 Fico triste e murcha em dez minutos.
    F0 Sou palito, mas não limpo dente.
    F0 Ninguém pede, mas todo mundo rouba uma do prato alheio.
    F0 Ketchup e sal me completam.
    F0 Vou no combo, entre o lanche e o refrigerante.
  `),
  card('sorvete', 'comida', 'Sorvete', ['Gelato', 'Ice cream'], [
    'https://en.wikipedia.org/wiki/Ice_cream',
    'https://en.wikipedia.org/wiki/Ice_cream_cone',
    'https://en.wikipedia.org/wiki/Banana_split',
    'https://en.wikipedia.org/wiki/White_Chicks',
  ], `
    D0 Na China antiga, eu era arroz com leite na neve.
    D1 Minha casquinha ficou famosa numa feira de 1904.
    D0 Já fui luxo de rei, por causa do gelo caro.
    D0 Comer rápido demais dói na testa por minha causa.
    M0 Napolitano é meu trio mais conhecido.
    M2 Deito numa banana cortada e viro sobremesa americana.
    M0 Meu carrinho toca musiquinha na rua.
    M0 Coração partido em filme me come direto do pote.
    M0 O italiano tem menos ar e mais pose.
    F0 Peço pressa no sol.
    F0 Uma bola ou duas?
    F0 Meu pote no congelador às vezes guarda feijão.
    F0 Na casquinha ou no copinho?
  `),
  card('tapioca', 'comida', 'Tapioca', ['Beiju', 'Biju'], [
    'https://pt.wikipedia.org/wiki/Tapioca',
    'https://en.wikipedia.org/wiki/Bubble_tea',
    'https://en.wikipedia.org/wiki/Tapioca',
  ], `
    D1 Na Ásia, viro bolinha preta no fundo de um chá com leite.
    D0 Meu nome vem do tupi.
    D0 Sou patrimônio de Olinda.
    D0 Portugueses me comiam no lugar do pão.
    M0 Sou naturalmente sem glúten.
    M0 Não preciso de óleo na frigideira.
    M0 Coco com leite condensado me deixa feliz.
    M0 Virei queridinha de academia.
    M0 Goma peneirada é minha matéria-prima.
    F0 Pareço panqueca branca dobrada.
    F0 Café da manhã de hotel no Nordeste sempre me tem.
    F0 Saio da mandioca e vou pro prato.
    F0 Queijo coalho dentro de mim é covardia.
  `),
  card('churrasco', 'comida', 'Churrasco', ['Churras', 'Barbecue'], [
    'https://pt.wikipedia.org/wiki/Churrasco',
    'https://en.wikipedia.org/wiki/Churrasco',
    'https://en.wikipedia.org/wiki/Picanha',
  ], `
    D0 Nasci no pampa, com gente que vivia a cavalo.
    D0 Já me fizeram num buraco no chão.
    D2 Meu corte mais amado tem nome ligado à vara de cutucar boi.
    D0 Tenho rodízio, mas não sou pneu.
    M0 Sal grosso é quase tudo que eu preciso.
    M0 Sempre tem um que não larga o pegador.
    M0 Pão de alho chega antes de mim.
    M0 Coração em mim vem no espeto.
    M0 Vegetariano me encara com queijo e abacaxi.
    F0 Sem carvão, eu nem começo.
    F0 Domingo, piscina, pagode e eu.
    F0 Farofa e vinagrete me acompanham.
    F0 Gaúcho me leva muito a sério.
  `),
  card('cachorro-quente', 'comida', 'Cachorro-quente', ['Hot dog', 'Dogão', 'Cachorro quente'], [
    'https://en.wikipedia.org/wiki/Hot_dog',
    'https://en.wikipedia.org/wiki/Nathan%27s_Hot_Dog_Eating_Contest',
    'https://pt.wikipedia.org/wiki/Cachorro-quente',
    'https://en.wikipedia.org/wiki/1939_royal_tour_of_Canada',
  ], `
    D1 Todo 4 de julho, um campeão come dezenas de mim em dez minutos.
    D3 Um rei inglês me provou num piquenique com o presidente americano.
    D0 Frankfurt e Viena brigam pra ver quem começou comigo.
    D0 Um conselho americano discute se eu sou sanduíche.
    M2 Em São Paulo, me cobrem com purê.
    M0 Estádio de beisebol me vende aos montes.
    M0 Mostarda ou ketchup? Tem cidade que proíbe um deles.
    M0 Milho, ervilha e batata palha moram em mim.
    M0 Festa infantil me serve num pãozinho pequeno.
    F0 Meu nome late, mas eu não mordo.
    F0 Carrinho na esquina de madrugada me salva.
    F0 Salsicha é a alma do negócio.
    F0 Pode ser prensado ou completo.
  `),
  card('pipoca', 'comida', 'Pipoca', ['Popcorn'], [
    'https://en.wikipedia.org/wiki/Popcorn',
    'https://en.wikipedia.org/wiki/Microwave_popcorn',
    'https://pt.wikipedia.org/wiki/Obalua%C3%AA',
  ], `
    D0 Acharam restos meus com milhares de anos no Peru.
    D0 Cinema chique me proibia por causa do barulho.
    D0 Viro borboleta ou cogumelo, dizem os especialistas.
    D0 Na crise de 1929, eu era um luxo que cabia no bolso.
    M0 A água presa dentro de mim faz a festa.
    M2 Em terreiro, sou oferenda pra Omolu.
    M0 Já fui o cereal do café da manhã, com leite.
    M0 Meu piruá fica no fundo e quebra dente.
    M0 No cinema, custo mais que o ingresso.
    F0 Salto na panela e faço barulho.
    F0 Doce ou salgada?
    F0 Filme sem mim não tem graça.
    F0 Já fui um grão de milho.
  `),
  card('cafe', 'comida', 'Café', ['Cafezinho', 'Coffee', 'Expresso'], [
    'https://en.wikipedia.org/wiki/Coffee',
    'https://en.wikipedia.org/wiki/Kopi_luwak',
    'https://en.wikipedia.org/wiki/Coffee_Cantata',
    'https://pt.wikipedia.org/wiki/Francisco_de_Melo_Palheta',
  ], `
    D0 Diz a lenda que cabra dançando me descobriu.
    D2 Bach fez uma música sobre uma moça viciada em mim.
    D1 Uma versão caríssima minha passa por dentro de um bicho.
    D3 Cheguei ao Brasil escondido, num presente de uma dama.
    M0 Vim da Etiópia, mas o Brasil é meu maior produtor.
    M0 Sou fruta vermelha antes de ficar escuro.
    M0 Meu barão mandava na política.
    M0 Já fui queimado aos montes pra segurar o preço.
    M0 Italiano me toma em pé e num gole.
    F0 Sem mim, tem gente que não dá bom dia.
    F0 Visita chega, e eu vou pro coador.
    F0 Levo a culpa pela sua insônia.
    F0 Pretinho, quente, com ou sem açúcar.
  `),
  card('coca-cola', 'comida', 'Coca-Cola', ['Coca', 'Coca Cola', 'Coke'], [
    'https://en.wikipedia.org/wiki/Coca-Cola',
    'https://en.wikipedia.org/wiki/New_Coke',
    'https://en.wikipedia.org/wiki/Coca-Cola_formula',
    'https://en.wikipedia.org/wiki/Fanta',
    'https://en.wikipedia.org/wiki/The_Gods_Must_Be_Crazy',
  ], `
    D0 Nasci na farmácia, em 1886, como remédio.
    D4 Num filme, caio do céu e confundo uma tribo na África.
    D1 Mudei de sabor em 1985, e o povo se revoltou.
    D3 Tenho uma irmã laranja que nasceu na Alemanha em guerra.
    M2 Minha receita fica num cofre.
    M0 Urso polar faz propaganda minha.
    M0 Minha garrafa dá pra reconhecer no escuro.
    M0 Com bala de menta, viro chafariz.
    M0 Já botei nome de gente na latinha.
    F0 Minha rival é azul.
    F0 Tenho versão zero e versão normal.
    F0 Pizza de domingo pede uma de dois litros.
    F0 Sou preta, cheia de gás, com rótulo vermelho.
  `),
  card('moqueca', 'comida', 'Moqueca', ['Moqueca baiana', 'Moqueca capixaba', 'Muqueca'], [
    'https://pt.wikipedia.org/wiki/Moqueca',
  ], `
    D0 Dois estados brigam por mim, e um chama o outro de peixada.
    D0 Meu nome pode ter vindo de Angola.
    D0 Indígena me fazia embrulhada em folha, na brasa.
    D0 Numa das versões, urucum dá a minha cor.
    M0 Panela de barro é a minha casa.
    M0 Uma versão leva dendê e leite de coco. A outra acha isso um crime.
    M0 Pimentão, tomate e cebola fazem minha cama.
    M0 Tenho versão de banana-da-terra pra quem não come bicho.
    M0 Pirão nasce do meu caldo.
    F0 Chego borbulhando na mesa.
    F0 Peixe ou camarão, você escolhe.
    F0 Bahia e Espírito Santo não se entendem sobre mim.
    F0 Coentro em mim divide família.
  `),
  card('acaraje', 'comida', 'Acarajé', ['Acaraje'], [
    'https://pt.wikipedia.org/wiki/Acaraj%C3%A9',
  ], `
    D0 Meu nome junta "bola de fogo" e "comer".
    D0 Meu ofício virou patrimônio do Brasil.
    D0 No candomblé, eu sou oferenda antes de ser lanche.
    D0 Sou comida de Iansã.
    M0 Vim da África Ocidental, com gente escravizada.
    M0 Já teve quem me vendesse com outro nome, por religião.
    M0 Meu parente cozido na folha se chama abará.
    M0 Feijão-fradinho é minha massa.
    M0 Dendê fervendo é o meu banho.
    F0 "Quente ou frio?" é pergunta sobre pimenta.
    F0 Vatapá e camarão seco me recheiam.
    F0 Uma baiana de branco me vende na rua.
    F0 Em Salvador, sou lanche de fim de tarde.
  `),
  card('banana', 'comida', 'Banana', ['Banana-prata', 'Banana nanica'], [
    'https://en.wikipedia.org/wiki/Banana',
    'https://en.wikipedia.org/wiki/Comedian_(artwork)',
    'https://en.wikipedia.org/wiki/The_Velvet_Underground_%26_Nico',
    'https://en.wikipedia.org/wiki/Carmen_Miranda',
    'https://en.wikipedia.org/wiki/Dani_Alves',
    'https://en.wikipedia.org/wiki/Minions_(Despicable_Me)',
  ], `
    D1 Colada na parede com fita, fui vendida como arte por milhões.
    D2 Andy Warhol me botou na capa de um disco.
    D4 Um lateral brasileiro me comeu em campo e calou racista.
    D0 Sou um pouquinho radioativa.
    M0 Pra botânica, sou uma baga. O morango, não.
    M3 Uma cantora me usava no chapéu.
    M5 Uns baixinhos amarelos de óculos são loucos por mim.
    M0 Meu nome vem da África Ocidental.
    M0 Dizem que ajudo contra câimbra.
    F0 Escorregar na minha casca é piada antiga.
    F0 Macaco de desenho me adora.
    F0 Sou vendida em penca.
    F0 Fico pintadinha quando passo do ponto.
  `),
  card('maca', 'comida', 'Maçã', ['Maca', 'Maçã do amor', 'Apple'], [
    'https://en.wikipedia.org/wiki/Apple',
    'https://en.wikipedia.org/wiki/Snow_White_and_the_Seven_Dwarfs_(1937_film)',
    'https://en.wikipedia.org/wiki/William_Tell',
    'https://en.wikipedia.org/wiki/Isaac_Newton',
    'https://en.wikipedia.org/wiki/Apple_of_Discord',
    'https://en.wikipedia.org/wiki/Death_Note',
  ], `
    D4 De ouro e jogada numa festa, comecei a briga que deu na Guerra de Troia.
    D2 Um arqueiro suíço me acertou na cabeça do próprio filho.
    D5 Num anime, um deus da morte é viciado em mim.
    D0 Meus parentes selvagens vêm da Ásia Central.
    M3 Dizem que caí perto de um físico, e ele entendeu a gravidade.
    M0 Levo a culpa pelo pecado original, mas a Bíblia nem cita meu nome.
    M0 Mordida, virei marca de celular caro.
    M0 Na festa junina, uso uma casca de açúcar vermelha.
    M0 Boio na água.
    F1 Branca de Neve se deu mal comigo.
    F0 Aluno puxa-saco me dá pra professora.
    F0 Posso ser verde ou vermelha.
    F0 Uma por dia mantém o médico longe.
  `),
  card('miojo', 'comida', 'Miojo', ['Macarrão instantâneo', 'Lámen instantâneo', 'Nissin'], [
    'https://en.wikipedia.org/wiki/Instant_noodles',
    'https://en.wikipedia.org/wiki/Momofuku_Ando',
    'https://en.wikipedia.org/wiki/CupNoodles_Museum',
    'https://en.wikipedia.org/wiki/Prison_commissary',
  ], `
    D1 Um homem falido me inventou num barracão no quintal.
    D1 Já fui pro espaço com um astronauta japonês.
    D0 Uma pesquisa no Japão me elegeu a melhor invenção do século 20.
    D2 Tenho museu só meu.
    M3 Em cadeia americana, sirvo de moeda.
    M0 Sou pré-frito, e quase ninguém sabe.
    M0 Um aluno já escreveu minha receita na redação do Enem.
    M0 Turma da Mônica já estampou meu pacotinho.
    M0 Meu pozinho tem sódio pra semana inteira.
    F0 Três minutos e pronto.
    F0 Sou o jantar oficial do estudante.
    F0 Galinha caipira nunca passou perto de mim.
    F0 Chego quadrado e saio enrolado.
  `),
  card('panetone', 'comida', 'Panetone', ['Panettone', 'Chocotone'], [
    'https://en.wikipedia.org/wiki/Panettone',
    'https://pt.wikipedia.org/wiki/Panetone',
  ], `
    D0 Uma lenda diz que sou o pão do Toni.
    D0 Me penduram de cabeça pra baixo pra não murchar.
    D0 Preciso descansar por dias antes de ir pro forno.
    D0 Nasci em Milão.
    M0 O Peru também é louco por mim.
    M0 Já fui desculpa de político pra explicar dinheiro.
    M0 Sou alto, redondo e fofinho.
    M0 Em janeiro, fico em promoção.
    M0 Venho em caixa com alcinha.
    F0 Uva-passa em mim gera discussão.
    F0 Apareço no mercado já em outubro.
    F0 Firma pão-dura me dá de presente de fim de ano.
    F0 Tenho versão com gotas de cacau pra quem odeia fruta cristalizada.
  `),
  card('espinafre', 'comida', 'Espinafre', ['Spinach'], [
    'https://en.wikipedia.org/wiki/Spinach',
    'https://en.wikipedia.org/wiki/Popeye',
  ], `
    D0 Vim da Pérsia.
    D0 Na China, já me chamaram de verdura persa.
    D1 Uma cidade do Texas fez estátua pro meu garoto-propaganda.
    D0 Exageraram muito a quantidade de ferro que eu tenho.
    M0 Na panela, eu encolho até quase sumir.
    M0 Ricota é minha parceira de recheio.
    M0 "À florentina" quer dizer que eu estou no prato.
    M0 Fico preso no dente, e ninguém te avisa.
    M0 Suco verde vive me usando.
    F1 Um marinheiro me come em lata e vira fortão.
    F0 Criança faz careta pra mim.
    F0 Sou folha verde-escura.
    F1 A Olívia Palito já foi salva por minha causa.
  `),
  card('rosquinha', 'comida', 'Rosquinha', ['Donut', 'Donuts', 'Rosca', 'Doughnut'], [
    'https://en.wikipedia.org/wiki/Doughnut',
    'https://en.wikipedia.org/wiki/Homer_Simpson',
    'https://en.wikipedia.org/wiki/National_Doughnut_Day',
    'https://en.wikipedia.org/wiki/Randy%27s_Donuts',
    'https://en.wikipedia.org/wiki/Treehouse_of_Horror_IV',
  ], `
    D2 Tenho um dia só meu, criado por causa da Primeira Guerra.
    D0 Um marinheiro diz que inventou o meu vazio.
    D3 Uma de mim, gigante, fica no telhado em Los Angeles, e o Homem de Ferro já sentou nela.
    D0 Matemático diz que eu e uma caneca somos a mesma coisa.
    M0 Policial de filme vive comigo na mão.
    M0 Holandês me levou pra América.
    M0 Em Hanukkah, tenho versão com geleia.
    M0 Meu miolo também é vendido, em bolinha.
    M4 Um careca amarelo já vendeu a alma por mim.
    F0 Tenho um buraco no meio, e está tudo certo.
    F0 Cobertura rosa com granulado é minha roupa de festa.
    F0 Sou frita e doce.
    F0 Café americano me acompanha.
  `),
]
