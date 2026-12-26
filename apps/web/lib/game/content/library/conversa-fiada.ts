// Palavras raras e verdadeiras, com definição escrita pra este jogo. Curta e
// simples, do jeito que uma pessoa digitaria: definição caprichada demais se
// entrega no meio das inventadas.
//
// Formato: classe | palavra | definição | jeitos curtos de dizer a mesma coisa.
// O último campo nunca aparece: serve pra reconhecer quem escreveu a verdadeira
// com outras palavras (ver sameAsTruth em modes/conversa-fiada-rules.ts).

export interface FiadaWord {
  id: string
  word: string
  kind: 'substantivo' | 'adjetivo' | 'verbo'
  definition: string
  near: string[]
}

const RAW = `
s | alfarrábio | Livro velho e muito usado | livro velho; livro antigo; livro usado
s | almofariz | Potinho de socar tempero | pilão; pote de socar; amassar tempero
s | alcova | Quarto pequeno de dormir | quarto; quarto pequeno; quarto escondido
s | acepipe | Petisco gostoso | petisco; aperitivo; comida gostosa; tira-gosto
s | algibeira | Bolso costurado na roupa | bolso; bolso da roupa
s | aldrava | Argola de metal pra bater na porta | batedor de porta; argola da porta; bater na porta
s | alforje | Saco duplo que vai no lombo do cavalo | bolsa de cavalo; saco de cavalo; saco duplo
s | alvíssaras | Recompensa pra quem traz boa notícia | boa notícia; recompensa
s | azáfama | Correria de quem tem muito serviço | correria; pressa; muito trabalho
s | azêmola | Animal de carga, tipo mula | animal de carga; mula; besta de carga; burro
s | balaústre | Coluninha que segura o corrimão | coluna do corrimão; coluna pequena; coluna
s | bacamarte | Arma de fogo antiga de cano largo | arma antiga; espingarda; arma de fogo; espingarda antiga
s | barrete | Gorro mole, sem aba | gorro; touca; chapéu; tipo de chapéu
s | bornal | Saco de pano pra levar comida | saco de comida; bolsa de comida; sacola de pano
s | borzeguim | Botina antiga de cadarço | bota; botina; bota antiga; sapato antigo
s | brenha | Mato fechado | mato; mata fechada; floresta fechada; floresta
s | bulício | Barulho de muita gente se mexendo | barulho; agitação; barulho de gente
s | cadafalso | Palco onde executavam os condenados | palco de execução; forca; execução de condenados
s | calhamaço | Livro muito grosso | livro grosso; livro grande; monte de papel
s | caramanchão | Armação de jardim coberta de trepadeira | cobertura de jardim; armação de plantas; pérgola
s | celeuma | Discussão barulhenta | discussão; confusão; briga; polêmica
s | chiste | Piada curta | piada; gracejo; brincadeira
s | cizânia | Briga entre gente que se dava bem | discórdia; desavença; briga de amigos; briga
s | coxia | Parte do teatro que o público não vê | bastidor; bastidores; lateral do palco; atrás do palco; corredor
s | debrum | Fita costurada na beirada do pano | fita de costura; borda do tecido; barra da roupa
s | degredo | Castigo de ser mandado pra fora do país | exílio; expulsão do país
s | enxerga | Cama pobre de palha | cama de palha; cama simples; colchão de palha; cama pobre
s | enxovia | Cela escura debaixo da terra | cela; prisão; masmorra; prisão subterrânea; cadeia
s | escarcéu | Barulho exagerado por pouca coisa | escândalo; gritaria; barulho; confusão
s | escaler | Barco pequeno que vai dentro do navio | barco pequeno; bote; barco do navio
s | esparrela | Armadilha | cilada; golpe; armadilha de caça
s | estro | Inspiração de poeta | inspiração; imaginação; talento de poeta; cio
s | estultice | Burrice | tolice; besteira; estupidez; bobagem
s | farnel | Lanche que se leva na viagem | lanche de viagem; comida de viagem; marmita; lanche
s | fâmulo | Empregado da casa | empregado; criado; servo
s | fanal | Luz que guia os barcos | farol; luz; lanterna; luz de barco
s | filáucia | Amor exagerado por si mesmo | egoísmo; vaidade; amor próprio; egocentrismo
s | fragor | Barulho forte, tipo trovão | barulho forte; estrondo; barulho
s | gáudio | Alegria muito grande | alegria; felicidade
s | garatuja | Desenho ou letra malfeita | rabisco; letra feia; desenho feio; desenho malfeito
s | gazua | Ferro torto que abre fechadura | chave falsa; abrir fechadura; chave de ladrão
s | gládio | Espada curta dos romanos | espada; espada curta; espada romana
s | hausto | Gole grande | gole; trago
s | histrião | Ator que faz o povo rir | palhaço; comediante; ator; ator de comédia
s | jaez | Enfeite que se põe no cavalo | enfeite de cavalo; arreio; tipo; espécie
s | janota | Homem que se arruma demais | homem bem vestido; homem elegante; homem vaidoso
s | labéu | Mancha na fama de alguém | desonra; má fama; mancha na reputação
s | lábaro | Bandeira antiga de exército | bandeira; estandarte
s | latíbulo | Esconderijo | lugar escondido; toca
s | lenitivo | Coisa que alivia a dor | alívio; calmante; alivia a dor; remédio pra dor
s | logro | Golpe pra passar alguém pra trás | enganação; golpe; trapaça
s | louçania | Elegância no jeito de se vestir | elegância; beleza
s | lufada | Vento forte que passa rápido | vento; rajada de vento; ventania; vento forte
s | malogro | Plano que deu errado | fracasso; plano falhou; insucesso
s | mixórdia | Mistura bagunçada | mistura; bagunça; confusão
s | monturo | Monte de lixo | lixo; lixão
s | motejo | Zombaria | deboche; piada; gozação
s | nênia | Canto triste de enterro | canto fúnebre; música de enterro; música triste
s | nesga | Pedaço pequeno de pano ou de terra | pedaço de pano; pedaço pequeno; pedaço de terra
s | nódoa | Mancha | mancha na roupa; sujeira
s | odre | Saco de couro pra guardar vinho | saco de couro; saco de vinho; recipiente de vinho
s | opróbrio | Vergonha na frente de todo mundo | vergonha; humilhação; desonra; vergonha pública
s | ósculo | Beijo | beijo no rosto; beijinho
s | óbice | Coisa que atrapalha o caminho | obstáculo; impedimento; empecilho
s | palimpsesto | Pergaminho apagado pra escrever de novo | pergaminho reutilizado; pergaminho reescrito; pergaminho antigo
s | panaceia | Remédio que serve pra tudo | remédio pra tudo; cura tudo
s | pecúlio | Dinheiro guardado aos poucos | dinheiro guardado; economias; reserva de dinheiro
s | pináculo | Ponto mais alto de um prédio | ponto mais alto; topo; cume
s | pletora | Quantidade grande demais | excesso; abundância; grande quantidade
s | potoca | Mentira | lorota; história inventada
s | prurido | Coceira | coceira na pele
s | pugilo | Punhado | pitada; punhadinho
s | quiproquó | Confusão por causa de mal-entendido | confusão; mal entendido
s | rapapé | Cumprimento exagerado pra agradar | bajulação; puxar saco; cumprimento exagerado
s | regaço | Colo | colo de mãe
s | refrega | Combate rápido | briga; luta; combate; batalha
s | rincão | Lugar bem afastado | lugar afastado; lugar distante; lugar longe
s | sabujo | Cachorro de caça | cão de caça; puxa-saco; bajulador
s | sarabanda | Dança antiga da Europa | dança; dança antiga; bronca
s | sinecura | Emprego que paga bem e dá pouco trabalho | emprego fácil; trabalho fácil
s | solecismo | Erro de gramática | erro de português; erro gramatical
s | tertúlia | Reunião de amigos pra conversar | reunião de amigos; encontro de amigos; roda de conversa; reunião
s | tugúrio | Casa muito pobre | casa pobre; casebre; barraco; cabana
s | truão | Palhaço do rei | palhaço; bobo da corte
s | turíbulo | Vaso de queimar incenso na igreja | incensário; queimar incenso; vaso de incenso
s | urdidura | Fios esticados no tear | fios do tear; trama
s | vau | Parte rasa do rio onde dá pra atravessar | parte rasa do rio; rio raso; trecho raso
s | verve | Graça e entusiasmo pra falar | entusiasmo; inspiração
s | vitualha | Comida guardada na despensa | mantimento; mantimentos; comida; alimento; comida guardada
s | vindita | Vingança | se vingar
s | zagal | Pastor de ovelhas | pastor; menino pastor
s | zoilo | Crítico maldoso e invejoso | crítico; crítico invejoso; crítico maldoso
s | xairel | Pano que vai embaixo da sela | pano da sela; manta de cavalo; capa de cavalo
s | tarimba | Cama de tábua dos soldados | cama dura; cama de soldado; experiência; prática
s | procela | Tempestade no mar | tempestade; tormenta
s | prosápia | Orgulho de quem se acha importante | orgulho; vaidade; arrogância; linhagem; família nobre
s | pachorra | Calma exagerada | calma; lentidão; paciência; preguiça
s | pândega | Farra | festa; brincadeira; folia
s | peta | Mentirinha | mentira; lorota
s | pejo | Vergonha | timidez; pudor
s | nababo | Homem muito rico | homem rico; rico; milionário; ricaço
s | mandrião | Homem preguiçoso | preguiçoso; vagabundo
s | ilharga | Lado do corpo, em cima do quadril | lado do corpo; quadril; cintura; lateral do corpo
s | galhofa | Risada pra debochar de alguém | deboche; brincadeira; zombaria; piada; gozação
s | fímbria | Beirada de um vestido | barra do vestido; franja; borda; beirada
s | escabelo | Banquinho de apoiar os pés | banquinho; banco; apoio pros pés; banco pequeno
s | esbirro | Guarda que prendia gente a mando do juiz | policial; guarda; capanga; carcereiro
s | dossel | Cobertura em cima da cama | teto da cama; cortina da cama; cobertura da cama
s | desídia | Descuido com a obrigação | preguiça; negligência; descuido; desleixo
s | cornucópia | Chifre cheio de frutas e flores | chifre da fartura; chifre com frutas; abundância; fartura
s | corolário | Coisa que vem como consequência | consequência; resultado; conclusão
s | conúbio | Casamento | união; matrimônio
s | cerviz | Nuca | pescoço; parte do pescoço; atrás do pescoço
s | catre | Cama pequena e desconfortável | cama; cama simples; cama pobre; cama ruim
s | cáfila | Bando de camelos | grupo de camelos; caravana; bando
s | brida | Rédea do cavalo | rédea; freio de cavalo
s | botica | Farmácia de antigamente | farmácia; farmácia antiga; loja de remédio
s | azorrague | Chicote de várias tiras | chicote; açoite
s | atalaia | Torre de vigia | vigia; sentinela; guarda
s | arrebol | Vermelhão do céu no fim da tarde | pôr do sol; céu vermelho; nascer do sol
s | arauto | Homem que anunciava as notícias do rei | mensageiro; mensageiro do rei; anunciador
s | aleivosia | Traição | calúnia; deslealdade; mentira
s | alcaide | Governador de castelo antigo | prefeito; governador; governador de castelo
s | acicate | Espora de uma ponta só | espora; estímulo; incentivo
s | adarga | Escudo antigo de couro | escudo; escudo de couro
s | aljava | Bolsa de carregar flechas | bolsa de flechas; porta flechas; estojo de flechas
s | almotolia | Vasilha de óleo com bico fino | vasilha de óleo; lata de óleo; garrafa de óleo
s | bazófia | Mania de contar vantagem | contar vantagem; exibição; vaidade; gabação
s | rábula | Advogado sem diploma | advogado; advogado ruim
a | bisonho | Sem experiência | inexperiente; novato
a | canhestro | Desajeitado | sem jeito; desastrado; atrapalhado
a | capcioso | Feito pra enganar | enganoso; enganador; pegadinha
a | casmurro | Fechado e teimoso | teimoso; calado; fechado; mal-humorado; ranzinza
a | cediço | Velho, que todo mundo já conhece | velho; antigo; estragado; que todo mundo sabe
a | comezinho | Simples, do dia a dia | simples; comum; fácil
a | conspícuo | Fácil de notar | notável; visível; chama a atenção; que chama atenção
a | contumaz | Que insiste no mesmo erro | teimoso; insistente; reincidente
a | deletério | Que faz mal | prejudicial; nocivo; faz mal pra saúde; tóxico
a | diáfano | Que deixa a luz passar | transparente; translúcido
a | empedernido | Que não se comove com nada | insensível; coração duro; coração de pedra
a | escorreito | Sem nenhum defeito | correto; sem defeito; perfeito
a | esquálido | Sujo e malcuidado | sujo; magro; pálido; desnutrido
a | fátuo | Cheio de si | vaidoso; convencido; passageiro
a | fleumático | Que não se abala com nada | calmo; frio; tranquilo
a | frugal | Que se contenta com pouca comida | simples; come pouco; econômico
a | glabro | Sem pelo nenhum | sem pelo; sem pelos; sem barba; careca; liso
a | hirsuto | De pelo comprido e duro | peludo; cabeludo; pelo duro
a | impoluto | Honesto, sem mancha | honesto; limpo; puro; sem mancha
a | inerme | Que está sem arma | desarmado; indefeso; sem defesa
a | jucundo | Alegre | feliz; agradável
a | lauto | Farto, com muita comida | farto; abundante; muita comida
a | lhano | Sincero e simples | sincero; simples; franco; amável
a | lívido | Muito pálido | pálido; branco; roxo
a | lorpa | Fácil de enganar | bobo; ingênuo; tolo
a | macambúzio | Triste e calado | triste; tristonho; mal-humorado
a | madraço | Que foge do trabalho | preguiçoso; vagabundo; não gosta de trabalhar
a | mavioso | Suave de ouvir | suave; doce; agradável; som agradável
a | mendaz | Mentiroso | falso; que mente; que mente muito
a | nédio | Gordo e de pele brilhante | gordo; brilhante; pele brilhante
a | néscio | Que não sabe nada | ignorante; burro; tolo
a | ominoso | Que traz mau agouro | mau agouro; azarento; mau sinal
a | opíparo | Farto e chique, falando de refeição | farto; refeição farta; luxuoso
a | pávido | Morrendo de medo | medroso; assustado; apavorado; com medo
a | perdulário | Que gasta demais | gastador; gasta muito; esbanjador; gasta muito dinheiro
a | pérfido | Traidor | traiçoeiro; falso; maldoso
a | pernóstico | Que fala difícil pra se mostrar | metido; pretensioso; esnobe; que fala difícil
a | pertinaz | Que não desiste | persistente; teimoso; insistente
a | plúmbeo | Da cor do chumbo | cor de chumbo; cinza; de chumbo; pesado
a | probo | Honesto | correto; íntegro; justo
a | pulcro | Bonito | belo; lindo; formoso
a | recôndito | Bem escondido | escondido; oculto; lugar escondido
a | soez | Grosseiro, sem educação | vulgar; grosseiro; grosso; sem educação
a | soturno | Triste e sombrio | sombrio; triste; escuro
a | taciturno | De pouca conversa | calado; quieto; fala pouco; que fala pouco
a | tacanho | De cabeça fechada | mesquinho; mente fechada; pão-duro; avarento
a | tíbio | Meio morno, sem força | morno; fraco; sem força; sem ânimo
a | túrgido | Inchado | cheio; muito inchado
a | vetusto | Muito velho | velho; antigo; muito antigo
a | hirto | Duro, sem se mexer | duro; rígido; imóvel; parado
a | ebúrneo | Da cor do marfim | cor de marfim; de marfim; branco
a | díscolo | Que arruma briga à toa | briguento; encrenqueiro; desobediente
a | bilioso | De mau humor | mal-humorado; irritado; com raiva
v | aquinhoar | Dar a cada um a sua parte | dividir; repartir; distribuir
v | açodar | Apressar | apressar alguém; ter pressa; acelerar
v | açular | Atiçar um cachorro contra alguém | atiçar; provocar; atiçar cachorro; incitar
v | alijar | Jogar carga fora pra aliviar o peso | jogar fora; aliviar o peso; se livrar; jogar carga fora
v | amofinar | Aborrecer | chatear; irritar; incomodar
v | arrefecer | Esfriar | perder calor; esfriar aos poucos
v | aviltar | Humilhar alguém | humilhar; rebaixar; desonrar
v | bruxulear | Brilhar fraquinho e tremendo | brilhar fraco; piscar; luz fraca; tremular
v | cevar | Engordar um bicho | engordar; alimentar; engordar animal
v | claudicar | Mancar | andar mancando; vacilar; falhar
v | coligir | Juntar coisas espalhadas | juntar; reunir; colecionar
v | cotejar | Comparar | comparar duas coisas
v | debelar | Vencer de vez um problema | vencer; combater; acabar; derrotar
v | deblaterar | Reclamar aos gritos | gritar; reclamar; protestar; reclamar gritando
v | defenestrar | Jogar pela janela | jogar janela; atirar pela janela; jogar alguém pela janela
v | dirimir | Tirar uma dúvida de vez | resolver; esclarecer; solucionar; acabar com dúvida
v | enxovalhar | Sujar e amassar | sujar; humilhar; amassar
v | esbulhar | Tomar à força o que é do outro | roubar; tomar à força; saquear
v | escarafunchar | Remexer procurando alguma coisa | remexer; fuçar; cutucar; procurar
v | espicaçar | Provocar até irritar | provocar; cutucar; picar
v | estiolar | Murchar por falta de luz | murchar; definhar; enfraquecer
v | exprobrar | Dar bronca com dureza | repreender; criticar; censurar; dar bronca
v | fenecer | Morrer aos poucos | morrer; murchar; acabar
v | flanar | Passear sem rumo | passear; andar sem rumo; andar à toa
v | imiscuir-se | Se meter no assunto dos outros | se meter; se intrometer; intrometer; se misturar
v | jactar-se | Contar vantagem | se gabar; se exibir; gabar
v | lobrigar | Enxergar com dificuldade | enxergar mal; ver com dificuldade; avistar; ver de longe
v | locupletar | Encher de dinheiro | enriquecer; ficar rico; encher
v | mourejar | Trabalhar sem descanso | trabalhar; trabalhar muito; trabalhar duro
v | obliterar | Apagar até sumir | apagar; destruir; eliminar
v | perscrutar | Examinar com cuidado | examinar; investigar; observar
v | porfiar | Discutir teimando | discutir; teimar; insistir; disputar
v | propalar | Espalhar uma notícia | espalhar; divulgar; espalhar fofoca
v | regougar | Fazer o som da raposa | som da raposa; barulho de raposa; gritar
v | resfolegar | Respirar com barulho e dificuldade | respirar; ofegar; respirar com dificuldade; respirar forte
v | soçobrar | Afundar no mar | afundar; naufragar
v | tanger | Tocar um instrumento ou uma boiada | tocar; tocar instrumento; tocar gado
v | tartamudear | Gaguejar | falar gaguejando
v | ulular | Uivar | gritar; gemer
v | vergastar | Bater com uma vara fina | bater; bater com vara; chicotear; açoitar
v | vituperar | Xingar | insultar; ofender; falar mal
v | zurzir | Dar uma surra | bater; surrar; espancar; açoitar
`

const KINDS = { s: 'substantivo', a: 'adjetivo', v: 'verbo' } as const

export const fiadaWords: FiadaWord[] = RAW.trim().split('\n').map((line) => {
  const [kind, word, definition, near] = line.split('|').map((part) => part.trim())
  return { id: word, word, kind: KINDS[kind as keyof typeof KINDS], definition, near: near.split(';').map((n) => n.trim()) }
})
