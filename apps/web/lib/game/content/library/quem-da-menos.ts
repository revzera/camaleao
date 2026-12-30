import { slugId } from '../draw'

export const LEILAO_PACKS = {
  dia: { name: 'Do dia a dia', desc: 'Pra aquecer: todo mundo conhece.', emoji: '🏠' },
  brasil: { name: 'Coisa de Brasil', desc: 'De brigadeiro a boleto.', emoji: '🌴' },
  dificil: { name: 'Difícil de explicar', desc: 'Pra quem gosta de sofrer.', emoji: '🤯' },
  misto: { name: 'Misturado', desc: 'Um pouco de cada.', emoji: '🎲' },
} as const
export type LeilaoPack = keyof typeof LEILAO_PACKS
export interface LeilaoWord { id: string; text: string; pack: Exclude<LeilaoPack, 'misto'> }

// Uma palavra só, que dê pra cercar com dicas de uma palavra. Nada que valha por
// dois sentidos muito distantes, nem nome de pessoa ou marca.
const RAW: Record<Exclude<LeilaoPack, 'misto'>, string[]> = {
  dia: [
    'Vulcão', 'Elevador', 'Pinguim', 'Karaokê', 'Dentista', 'Fantasma', 'Guarda-chuva', 'Travesseiro', 'Geladeira', 'Girafa', 'Aeroporto', 'Espelho', 'Pipoca',
    'Bombeiro', 'Tubarão', 'Semáforo', 'Escada', 'Relógio', 'Vampiro', 'Cinema', 'Bicicleta', 'Sorvete', 'Cemitério', 'Astronauta', 'Chuveiro', 'Casamento',
    'Pirata', 'Farmácia', 'Mochila', 'Dragão', 'Cebola', 'Hospital', 'Sereia', 'Tatuagem', 'Avião', 'Palhaço', 'Biblioteca', 'Cacto', 'Pijama', 'Microfone',
    'Abelha', 'Piscina', 'Detetive', 'Queijo', 'Múmia', 'Zoológico', 'Vassoura', 'Óculos', 'Tesoura', 'Aniversário', 'Camelo', 'Cadeado', 'Robô', 'Morcego',
    'Bigode', 'Formiga', 'Lanterna', 'Chiclete', 'Paraquedas', 'Iglu',
  ],
  brasil: [
    'Brigadeiro', 'Boleto', 'Capivara', 'Novela', 'Pastel', 'Churrasco', 'Carnaval', 'Feijoada', 'Rodoviária', 'Chinelo', 'Coxinha', 'Caipirinha', 'Forró',
    'Paçoca', 'Catraca', 'Rodízio', 'Fusca', 'Pamonha', 'Quermesse', 'Rapadura', 'Capoeira', 'Farofa', 'Pagode', 'Mandioca', 'Sinuca', 'Berimbau', 'Tapioca',
    'Açaí', 'Quadrilha', 'Marmita', 'Cafuné', 'Fofoca', 'Vaquinha', 'Lotérica', 'Guaraná', 'Moqueca', 'Trio-elétrico', 'Vuvuzela', 'Padaria', 'Síndico',
    'Cartório', 'Tucano', 'Chimarrão', 'Dominó', 'Sertanejo', 'Pernilongo', 'Garapa', 'Jangada', 'Onça', 'Cocada', 'Botequim', 'Laje', 'Estilingue',
    'Pão-duro', 'Arraial', 'Cangaceiro', 'Ventilador', 'Requeijão', 'Rede', 'Perrengue',
  ],
  dificil: [
    'Saudade', 'Preguiça', 'Ironia', 'Azar', 'Vergonha', 'Ciúme', 'Coincidência', 'Silêncio', 'Segredo', 'Destino', 'Tédio', 'Paciência', 'Promessa', 'Fama',
    'Preconceito', 'Gravidade', 'Inveja', 'Nostalgia', 'Coragem', 'Mentira', 'Liberdade', 'Orgulho', 'Sombra', 'Instinto', 'Milagre', 'Ansiedade', 'Eternidade',
    'Improviso', 'Sarcasmo', 'Vingança', 'Superstição', 'Intuição', 'Teimosia', 'Justiça', 'Insônia', 'Arrependimento', 'Desculpa', 'Gentileza', 'Ressaca',
    'Karma', 'Infância', 'Democracia', 'Personalidade', 'Rotina', 'Burocracia', 'Ilusão', 'Memória', 'Ambição', 'Esperança', 'Suborno', 'Tradição', 'Fuso',
    'Eco', 'Trauma', 'Privacidade', 'Exagero', 'Lealdade', 'Pressa', 'Gorjeta', 'Hipocrisia',
  ],
}

export const leilaoWords: LeilaoWord[] = (Object.entries(RAW) as [LeilaoWord['pack'], string[]][])
  .flatMap(([pack, words]) => words.map((text) => ({ id: slugId(text), text, pack })))

export const wordsOf = (pack: LeilaoPack) => (pack === 'misto' ? leilaoWords : leilaoWords.filter((w) => w.pack === pack))
