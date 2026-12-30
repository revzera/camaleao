import { slugId } from '../draw'

/** `{nome}` vira o apelido de quem está na berlinda, ou "você" na tela dela. */
export interface RankQuestion {
  id: string
  text: string
  /** O que quer dizer ficar em 1º e em 5º. */
  top: string
  bottom: string
  /** Mais que cinco: a cada rodada saem cinco. */
  items: string[]
}

// Boa pergunta não tem resposta certa, e as coisas precisam competir de verdade.
// Nada de aparência, corpo, origem ou crença. Itens sem "dele" nem "dela": serve pra qualquer pessoa.
const RAW: [text: string, top: string, bottom: string, items: string[]][] = [
  ['Pelo que {nome} compraria briga?', 'Briga feia', 'Deixa pra lá', ['O último pedaço de pizza', 'A janela do avião', 'O controle da TV', 'A vaga do shopping', 'Cantar primeiro no karaokê', 'Dividir a conta certinho', 'Furarem a fila']],
  ['O que mais estraga o rolê pra {nome}?', 'Acabou a noite', 'Nem percebe', ['Celular em 3%', 'Ex na mesma festa', 'Alguém achou um violão', 'Chuva no churrasco', 'Fila do banheiro', 'Acabou o gelo', 'Todo mundo no celular']],
  ['O que {nome} não perdoa?', 'Imperdoável', 'Passa batido', ['Spoiler do último episódio', 'Roubar batata do prato', 'Postar foto ruim e marcar', 'Chegar com uma hora de atraso', 'Dormir no meio da conversa', 'Visualizar e não responder', 'Pegar roupa sem pedir']],
  ['O que {nome} levaria pra uma ilha deserta?', 'Primeira coisa na mala', 'Fica em casa', ['Uma caixa de som', 'Um travesseiro bom', 'Uma pessoa pra reclamar junto', 'Desodorante', 'Um baralho', 'Café pra um ano', 'Protetor solar']],
  ['O que {nome} esqueceria mais fácil?', 'Já esqueceu', 'Nunca na vida', ['O aniversário de namoro', 'A panela no fogo', 'O nome do chefe', 'Onde parou o carro', 'O amigo no banheiro da balada', 'A senha do banco', 'O próprio aniversário']],
  ['Em qual emprego {nome} duraria mais?', 'Aposenta lá', 'Demissão no primeiro dia', ['Telemarketing', 'Cuidar de gêmeos', 'Apitar futebol', 'Servir mesa em rodízio', 'Segurança de balada', 'Guia de turismo', 'Dar aula pra quinta série']],
  ['Que vacilo faria {nome} largar um date no meio?', 'Levanta na hora', 'Fica até a sobremesa', ['Falar do ex por uma hora', 'Tratar mal o garçom', 'Mascar chiclete de boca aberta', 'Mostrar a planilha de gastos', 'Levar a mãe junto', 'Chamar de "bebê" em dez minutos', 'Gravar tudo pros stories']],
  ['Em que {nome} gastaria mais dinheiro sem culpa?', 'Passa no débito', 'Nem com desconto', ['Comida por aplicativo', 'Ingresso de show', 'Tênis', 'Viagem de última hora', 'Presente pro pet', 'Joguinho de celular', 'Vela cheirosa']],
  ['Qual fofoca {nome} espalharia mais rápido?', 'Em cinco minutos', 'Leva pro túmulo', ['O chefe foi demitido', 'O casal perfeito terminou', 'Alguém ganhou na loteria', 'O vizinho foi preso', 'A amiga voltou com o ex', 'O casamento foi cancelado', 'Fulano mentiu a idade']],
  ['Qual tarefa de casa {nome} mais enrola pra fazer?', 'Só com ameaça', 'Faz cantando', ['Lavar a louça', 'Limpar o banheiro', 'Dobrar roupa', 'Tirar o lixo', 'Trocar a roupa de cama', 'Limpar a geladeira', 'Passar pano']],
  ['O que {nome} faria com uma folga surpresa?', 'Primeira opção', 'Só se obrigarem', ['Dormir até o meio-dia', 'Chamar a galera pra beber', 'Maratonar uma série', 'Arrumar o armário', 'Ir à praia sem avisar', 'Fazer exercício', 'Trabalhar mesmo assim']],
  ['Quem {nome} salvaria primeiro num apocalipse zumbi?', 'Volta pra buscar', 'Vira isca', ['O cachorro', 'O melhor amigo', 'O chefe', 'O vizinho que cozinha bem', 'O ex', 'O cunhado', 'O moço da pizzaria']],
  ['Qual superpoder {nome} usaria do pior jeito?', 'Um perigo pra todos', 'Usaria direitinho', ['Ficar invisível', 'Ler pensamentos', 'Parar o tempo', 'Voltar no passado', 'Voar', 'Trocar de corpo', 'Mandar em qualquer pessoa']],
  ['Do que {nome} mais se gaba?', 'Conta toda semana', 'Nunca comentou', ['De cozinhar bem', 'De ter bom gosto musical', 'De nunca ficar de ressaca', 'De dirigir bem', 'De conhecer gente famosa', 'De ter tirado boas notas', 'De acordar cedo']],
  ['Qual mentira {nome} conta com mais facilidade?', 'Mente sem piscar', 'Gagueja na hora', ['"Já estou chegando"', '"Adorei o presente"', '"Li os termos de uso"', '"Não vi sua mensagem"', '"Só vou ficar um pouquinho"', '"Não estou com raiva"', '"Segunda eu começo"']],
  ['O que não deixaria {nome} dormir?', 'Noite inteira', 'Dorme igual pedra', ['Uma mensagem estranha do chefe', 'Um barulho na cozinha', 'Um episódio que acaba no suspense', 'Uma briga mal resolvida', 'Uma viagem no dia seguinte', 'Um mico de dez anos atrás', 'Um pernilongo']],
  ['Em qual reality {nome} iria mais longe?', 'Leva o prêmio', 'Sai na primeira semana', ['Casa cheia de câmeras', 'Cozinha sob pressão', 'Sobreviver na selva', 'Namoro às cegas', 'Show de calouros', 'Reforma de casa', 'Corrida pelo mundo']],
  ['O que {nome} mais demora pra responder?', 'Semana que vem', 'Na mesma hora', ['Grupo da família', 'Áudio de cinco minutos', 'Mensagem do chefe', 'Cobrança de Pix', '"Oi, sumido"', 'Convite de aniversário', '"Posso te ligar?"']],
  ['Qual mico {nome} nunca superaria?', 'Muda de cidade', 'Ri junto', ['Cair no palco', 'Mandar print pra pessoa do print', 'Chamar a professora de mãe', 'Rasgar a calça em público', 'Esquecer o nome de quem beijou', 'Dar tchau pra quem não era', 'Curtir foto de anos atrás']],
  ['Qual comida {nome} defenderia no tribunal?', 'Advoga de graça', 'Pode condenar', ['Coentro', 'Pizza com ketchup', 'Uva-passa no arroz', 'Pizza de abacaxi', 'Feijão por cima do arroz', 'Miojo cru', 'Açaí com leite condensado']],
  ['O que {nome} faria primeiro com um milhão?', 'No mesmo dia', 'Nem com dois milhões', ['Pedir demissão', 'Comprar uma casa', 'Sumir por um ano', 'Pagar as dívidas da família', 'Fazer uma festa absurda', 'Investir tudo', 'Não contar pra ninguém']],
  ['Em qual situação {nome} choraria primeiro?', 'Lágrima na hora', 'Olho seco', ['Final de filme de cachorro', 'Casamento de amigo', 'Discussão boba', 'Propaganda de Natal', 'Conta do cartão', 'Derrota do time', 'Bronca do chefe']],
  ['O que {nome} jamais dividiria?', 'Tira a mão', 'Pode levar', ['A sobremesa', 'A senha do celular', 'O carregador', 'A cama', 'A senha do streaming', 'O guarda-chuva', 'O segredo da receita']],
  ['Quem {nome} imitaria melhor?', 'Idêntico', 'Vergonha alheia', ['Um narrador de futebol', 'A própria mãe brava', 'Um pombo', 'Um vilão de novela', 'Um professor cansado', 'Um bebê com sono', 'Um político em campanha']],
  ['Qual convite {nome} recusaria mais rápido?', 'Nem termina de ler', 'Já está na porta', ['Trilha às cinco da manhã', 'Festa infantil', 'Ajudar na mudança de amigo', 'Aula de dança', 'Jantar com gente do trabalho', 'Acampamento sem banheiro', 'Karaokê numa segunda']],
  ['O que faz {nome} perder a paciência mais rápido?', 'Em dois segundos', 'Nem liga', ['Internet lenta', 'Gente que anda devagar', 'Barulho de mastigar', 'Música sem fone no ônibus', 'Fila que não anda', 'Pergunta repetida', 'Senha errada pela terceira vez']],
  ['O que levaria {nome} pra cadeia?', 'Mandado já saiu', 'Impossível', ['Roubar a marmita do trabalho', 'Desacato no trânsito', 'Festa barulhenta', 'Libertar os bichos do zoológico', 'Entrar em show sem ingresso', 'Pirataria', 'Matar aula com atestado falso']],
  ['Em que {nome} é pior do que pensa?', 'Alguém avisa', 'Manda bem mesmo', ['Cantar', 'Dançar', 'Dar conselho', 'Estacionar', 'Contar piada', 'Guardar segredo', 'Tirar foto dos outros']],
  ['O que {nome} mais faria escondido?', 'Fez ontem', 'Não teria coragem', ['Comer no banheiro', 'Olhar o celular de alguém', 'Voltar pro ex', 'Ver o episódio sem esperar ninguém', 'Comprar e dizer que ganhou', 'Fingir que saiu', 'Chorar no trabalho']],
  ['Qual bronca {nome} mais merece?', 'Toda semana', 'Injustiça', ['"Você nunca escuta"', '"Larga esse celular"', '"Você só reclama"', '"Já era pra ter saído"', '"De novo gastando?"', '"Isso é hora de chegar?"', '"Você sumiu"']],
  ['Qual animal {nome} encararia sem gritar?', 'Leva pra casa', 'Grito no bairro', ['Barata voadora', 'Lagartixa no quarto', 'Cachorro bravo', 'Ganso', 'Sapo no banheiro', 'Aranha', 'Rato na cozinha']],
  ['O que faria {nome} mudar de fila no mercado?', 'Corre com o carrinho', 'Continua ali', ['Uma conversa sobre a vida', 'Alguém contando moedas', 'Criança chutando a perna', 'Carrinho lotado na frente', 'Alguém discutindo o preço', 'Caixa em treinamento', 'Cheiro de peixe']],
  ['Com qual presente {nome} fingiria mais alegria?', 'Atuação de Oscar', 'Reclama na cara', ['Meia', 'Uma foto de quem deu o presente', 'Livro de autoajuda', 'Um quadro pintado pelo amigo', 'Vale-abraço', 'Perfume forte', 'Um peixe vivo']],
  ['Qual desculpa {nome} mais usa?', 'Marca registrada', 'Nunca usou', ['Trânsito', 'Bateria acabou', 'Caí no sono', 'Achei que era amanhã', 'Dor de cabeça', 'Tenho que acordar cedo', 'Meu cachorro passou mal']],
  ['Do que {nome} sentiria mais falta sem internet?', 'Surta em uma hora', 'Nem notaria', ['Ver vídeos antes de dormir', 'Pedir comida', 'Falar com os amigos', 'Ouvir música', 'Olhar a vida dos outros', 'O mapa pra chegar nos lugares', 'Jogar online']],
  ['Que papel {nome} teria num assalto a banco?', 'Nasceu pra isso', 'Não serve nem pra isso', ['Cérebro do plano', 'Motorista da fuga', 'Quem distrai o guarda', 'Hacker', 'Quem desiste na véspera', 'Quem abre o cofre', 'Quem posta sem querer']],
  ['Com o que {nome} mais se atrasa?', 'Uma hora fácil', 'Não perde nem um minuto', ['Escolher a roupa', 'Só mais um episódio', 'Achar a chave', 'Banho demorado', 'Conversa na porta', 'Só mais cinco minutinhos', 'Voltar pra ver se trancou']],
  ['Qual coisa pequena deixa {nome} feliz?', 'Dia ganho', 'Tanto faz', ['Achar dinheiro no bolso', 'Elogio de desconhecido', 'Ônibus vazio', 'Reunião cancelada', 'Comida grátis', 'Todo semáforo verde', 'Um cachorro vindo cumprimentar']],
  ['Onde {nome} mais passaria vergonha?', 'Vídeo no grupo da família', 'Sai por cima', ['Pista de dança', 'Jantar chique', 'Academia', 'Entrevista ao vivo', 'Casamento', 'Reunião com a câmera ligada', 'Pista de patinação']],
  ['O que {nome} nunca admitiria?', 'Nega com foto', 'Conta rindo', ['Que errou', 'Que chorou com uma novela', 'Que ainda olha o ex', 'Que não entendeu a piada', 'Que quebrou o copo', 'Que tem ciúme', 'Que esqueceu o nome de alguém']],
  ['Qual conselho {nome} mais ignora?', 'Faz exatamente o contrário', 'Segue à risca', ['Durma cedo', 'Beba água', 'Não mande mensagem agora', 'Guarde dinheiro', 'Leve um casaco', 'Leia antes de assinar', 'Não vá ao mercado com fome']],
  ['Qual aposta {nome} perderia primeiro?', 'No primeiro dia', 'Ganha fácil', ['Um dia sem celular', 'Uma semana sem doce', 'Uma hora sem falar', 'Um mês sem reclamar', 'Uma noite sem sair', 'Um dia sem mentir', 'Uma semana sem comprar nada']],
  ['Qual título {nome} ganharia na firma?', 'Já tem o troféu', 'Nem indicado', ['Mais cafezinhos por dia', 'Primeiro lugar em ir embora', 'Fofoca do ano', 'Destaque do mês', 'Dorme de olho aberto', 'Caneca que ninguém pode usar', 'Responde e-mail à meia-noite']],
  ['Qual competição {nome} levaria a sério demais?', 'Final de Copa', 'Está ali pela comida', ['Jogo de tabuleiro', 'Karaokê', 'Gincana de família', 'Quiz de bar', 'Corrida de saco', 'Videogame', 'Quem come mais pizza']],
  ['Qual viagem combina mais com {nome}?', 'Já comprou a passagem', 'Só amarrado', ['Mochilão sem roteiro', 'Resort sem sair da piscina', 'Museu o dia inteiro', 'Praia deserta', 'Compras com lista', 'Parque de diversões', 'Casa de vó no interior']],
  ['Qual medo {nome} mais esconderia?', 'Disfarça suando', 'Assume rindo', ['Altura', 'Escuro', 'Palhaço', 'Falar em público', 'Dentista', 'Ficar de fora do grupo', 'Bicho com muitas pernas']],
  ['Com quem {nome} jamais dividiria o quarto?', 'Dorme na rua', 'Assina o contrato', ['Quem ronca', 'Quem toca bateria', 'Quem não lava a louça', 'Quem fala de manhã', 'Quem leva visita todo dia', 'Quem come a comida dos outros', 'Quem usa a toalha dos outros']],
  ['O que {nome} faria pela fama?', 'Amanhã mesmo', 'Prefere o anonimato', ['Dançar na internet', 'Brigar num reality', 'Lançar um funk', 'Inventar um boato', 'Quebrar um recorde inútil', 'Namorar alguém famoso', 'Virar meme de propósito']],
  ['Qual elogio {nome} mais queria ouvir?', 'Emoldura', 'Nem escuta', ['"Você me faz rir"', '"Que inteligente"', '"Você cozinha demais"', '"Que estilo"', '"Dá pra confiar em você"', '"Você faz falta"', '"Você tinha razão"']],
  ['Que parte de um casamento {nome} prefere?', 'Vai só por isso', 'Fica no celular', ['Os docinhos', 'A pista de dança', 'A cerimônia', 'A fofoca da mesa', 'A bebida liberada', 'As fotos', 'Ir embora cedo']],
  ['Qual regra {nome} quebraria sem dó?', 'Quebra todo dia', 'Segue certinho', ['Não correr na piscina', 'Uma pessoa por vez', 'Proibido comer aqui', 'Silêncio na biblioteca', 'Não pisar na grama', 'Devolver o carrinho', 'Só dez itens no caixa rápido']],
  ['O que {nome} ainda vai jogar na cara de alguém?', 'Em toda discussão', 'Já esqueceu', ['O favor de três anos atrás', 'Os dez reais emprestados', 'Que avisou antes', 'A carona de madrugada', 'O aniversário esquecido', 'O conselho ignorado', 'O bolo que levou']],
  ['Como {nome} reagiria a um fantasma em casa?', 'Certeza', 'Jamais', ['Cobraria aluguel', 'Mudaria de casa', 'Viraria amigo', 'Gravaria um vídeo', 'Fingiria que não viu', 'Chamaria a mãe', 'Culparia pela bagunça']],
  ['O que {nome} apagaria do mundo?', 'Fim imediato', 'Pode ficar', ['Segunda-feira', 'Reunião que podia ser e-mail', 'Ligação sem avisar', 'Pernilongo', 'Fila', 'Grupo da família', 'Gente que fala no cinema']],
  ['Qual mensagem faria {nome} gelar?', 'Coração para', 'Responde "ok"', ['"Precisamos conversar"', '"Quem é essa pessoa?"', '"Sua mãe contou tudo"', '"Vem na minha sala"', '"Achei um print seu"', '"Seu cartão foi recusado"', '"Estou na porta"']],
  ['Qual negócio {nome} levaria à falência primeiro?', 'Fecha em um mês', 'Fica rico', ['Bar', 'Pet shop', 'Agência de viagens', 'Loja de roupa', 'Academia', 'Food truck', 'Escola de dança']],
]

export const rankQuestions: RankQuestion[] = RAW.map(([text, top, bottom, items]) => ({ id: slugId(text), text, top, bottom, items }))
