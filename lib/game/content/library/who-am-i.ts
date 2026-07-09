// Personalidades do modo Quem Sou Eu — usados só na fonte "sistema + votação"
// (o servidor sugere 3, o grupo vota). Só gente real, com foto sourced da
// Wikimedia Commons (licença aberta, URL estável) — nada de personagem
// fictício aqui, pra evitar problema de direito autoral de arte oficial.
export interface WhoAmICharacter {
  name: string
  image: string
}

export const whoAmICharacters: WhoAmICharacter[] = [
  { name: "Cristiano Ronaldo", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Cristiano_Ronaldo_2275_%28cropped%29.jpg/330px-Cristiano_Ronaldo_2275_%28cropped%29.jpg" },
  { name: "Neymar", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Neymar_Junior_Brazil_V_Morocco_13_June_2026-40.jpg/330px-Neymar_Junior_Brazil_V_Morocco_13_June_2026-40.jpg" },
  { name: "Anitta", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Anitta_for_Attractive_Mindset_podcast_02.jpg/330px-Anitta_for_Attractive_Mindset_podcast_02.jpg" },
  { name: "Xuxa", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Xuxa_no_Bar_do_Gog%C3%B3_em_2024.png/330px-Xuxa_no_Bar_do_Gog%C3%B3_em_2024.png" },
  { name: "Silvio Santos", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Silvio_Santos_em_maio_de_2019.jpg/330px-Silvio_Santos_em_maio_de_2019.jpg" },
  { name: "Ivete Sangalo", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Ivete_Sangalo_SAM_0058_%2854481946217%29_%28cropped%29.jpg/330px-Ivete_Sangalo_SAM_0058_%2854481946217%29_%28cropped%29.jpg" },
  { name: "Michael Jackson", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Michael_Jackson_1983_%283x4_cropped%29_%28contrast%29.jpg/330px-Michael_Jackson_1983_%283x4_cropped%29_%28contrast%29.jpg" },
  { name: "Beyoncé", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Beyonc%C3%A9_-_Tottenham_Hotspur_Stadium_-_1st_June_2023_%285_of_118%29_%2852945900006%29_%28cropped%29.jpg/330px-Beyonc%C3%A9_-_Tottenham_Hotspur_Stadium_-_1st_June_2023_%285_of_118%29_%2852945900006%29_%28cropped%29.jpg" },
  { name: "Taylor Swift", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_%283%29.png/330px-Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_%283%29.png" },
  { name: "Elon Musk", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/The_White_House_-_54409525537_%28cropped%29.jpg/330px-The_White_House_-_54409525537_%28cropped%29.jpg" },
  { name: "Albert Einstein", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Einstein_1921_by_F_Schmutzer_-_restoration.jpg/330px-Einstein_1921_by_F_Schmutzer_-_restoration.jpg" },
  { name: "Steve Jobs", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Steve_Jobs_Headshot_2010_%28cropped_4%29.jpg/330px-Steve_Jobs_Headshot_2010_%28cropped_4%29.jpg" },
  { name: "Ayrton Senna", image: "https://upload.wikimedia.org/wikipedia/commons/9/9f/Ayrton_Senna_Pesawat_RC_Cropped.jpg" },
  { name: "Pelé", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Pele_con_brasil_%28cropped%29.jpg/330px-Pele_con_brasil_%28cropped%29.jpg" },
  { name: "Frida Kahlo", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Frida_Kahlo%2C_by_Guillermo_Kahlo.jpg/330px-Frida_Kahlo%2C_by_Guillermo_Kahlo.jpg" },
  { name: "Cleópatra", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Kleopatra-VII.-Altes-Museum-Berlin1.jpg/330px-Kleopatra-VII.-Altes-Museum-Berlin1.jpg" },
  { name: "Napoleão Bonaparte", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project.jpg/330px-Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project.jpg" },
  { name: "Charles Chaplin", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Charlie_Chaplin_portrait_Getty_1739411952.jpg/330px-Charlie_Chaplin_portrait_Getty_1739411952.jpg" },
  { name: "Michael Jordan", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Michael_Jordan_at_the_White_House_%28cropped%29.jpg/330px-Michael_Jordan_at_the_White_House_%28cropped%29.jpg" },
  { name: "Roberto Carlos", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Roberto_Carlos_Credicard_Hall_%2842626066250%29.jpg/330px-Roberto_Carlos_Credicard_Hall_%2842626066250%29.jpg" },
  { name: "Gisele Bündchen", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/Arezzo_Fim_de_Ano_2018_com_Gisele_B%C3%BCndchen_05.jpg/500px-Arezzo_Fim_de_Ano_2018_com_Gisele_B%C3%BCndchen_05.jpg" },
  { name: "Whindersson Nunes", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Whindersson_2021.png/500px-Whindersson_2021.png" },
  { name: "Felipe Neto", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Felipe_Neto_at_the_Lady_Night_in_2022_%2801%29.png/500px-Felipe_Neto_at_the_Lady_Night_in_2022_%2801%29.png" },
  { name: "Larissa Manoela", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Larissa_Manoela_-_Te_Vejo_no_After_2023.png/330px-Larissa_Manoela_-_Te_Vejo_no_After_2023.png" },
  { name: "Sabrina Carpenter", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Sabrina_Carpenter_-_O2_Arena_2025_-_086_%28cropped_2%29.jpg/330px-Sabrina_Carpenter_-_O2_Arena_2025_-_086_%28cropped_2%29.jpg" },
  { name: "Barack Obama", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/President_Barack_Obama.jpg/330px-President_Barack_Obama.jpg" },
  { name: "Rainha Elizabeth II", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Queen_Elizabeth_II_in_March_2015.jpg/500px-Queen_Elizabeth_II_in_March_2015.jpg" },
  { name: "Madre Teresa de Calcutá", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Mother_Teresa_1.jpg/500px-Mother_Teresa_1.jpg" },
  { name: "Leonardo da Vinci", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Francesco_Melzi_-_Portrait_of_Leonardo.png/330px-Francesco_Melzi_-_Portrait_of_Leonardo.png" },
  { name: "Ronaldinho Gaúcho", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/2019_-_Press_conferences_-_Day_1_ENX_6950_%2849019873887%29_%28cropped%29.jpg/500px-2019_-_Press_conferences_-_Day_1_ENX_6950_%2849019873887%29_%28cropped%29.jpg" },
  { name: "Lionel Messi", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-055.jpg/330px-Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-055.jpg" },
  { name: "Madonna", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/MadonnaO2171023_%28125_of_133%29_%2853270844239%29_%28cropped%29.jpg/500px-MadonnaO2171023_%28125_of_133%29_%2853270844239%29_%28cropped%29.jpg" },
  { name: "Rihanna", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Rihanna_Fenty_2018.png/330px-Rihanna_Fenty_2018.png" },
  { name: "Will Smith", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/TechCrunch_Disrupt_2019_%2848834434641%29_%28cropped%29.jpg/500px-TechCrunch_Disrupt_2019_%2848834434641%29_%28cropped%29.jpg" },
  { name: "Leonardo DiCaprio", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Leonardo_DiCaprio_-_BFI_Southbank.jpg/330px-Leonardo_DiCaprio_-_BFI_Southbank.jpg" },
  { name: "Angelina Jolie", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/JolieMariaBFILFF181024_%2818_of_28%29_%2854081064591%29_%28cropped%29.jpg/500px-JolieMariaBFILFF181024_%2818_of_28%29_%2854081064591%29_%28cropped%29.jpg" },
  { name: "Tom Hanks", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/TomHanks-byPhilipRomano.jpg/500px-TomHanks-byPhilipRomano.jpg" },
  { name: "Oprah Winfrey", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Oprah_Winfrey_2016.jpg/330px-Oprah_Winfrey_2016.jpg" },
  { name: "Mahatma Gandhi", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Mahatma-Gandhi%2C_studio%2C_1931.jpg/500px-Mahatma-Gandhi%2C_studio%2C_1931.jpg" },
  { name: "Martin Luther King Jr.", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Martin_Luther_King%2C_Jr..jpg/500px-Martin_Luther_King%2C_Jr..jpg" },
  { name: "Nelson Mandela", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Nelson_Mandela_1994.jpg/500px-Nelson_Mandela_1994.jpg" },
  { name: "Marilyn Monroe", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Monroecirca1953.jpg/330px-Monroecirca1953.jpg" },
  { name: "Elvis Presley", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Elvis_Presley_promoting_Jailhouse_Rock.jpg/500px-Elvis_Presley_promoting_Jailhouse_Rock.jpg" },
  { name: "Bob Marley", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Bob_Marley_1976_press_photo.jpg/500px-Bob_Marley_1976_press_photo.jpg" },
  { name: "Stephen Hawking", image: "https://upload.wikimedia.org/wikipedia/commons/e/eb/Stephen_Hawking.StarChild.jpg" },
  { name: "Isaac Newton", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg/500px-Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg" },
  { name: "Charles Darwin", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Charles_Darwin_seated_crop.jpg/500px-Charles_Darwin_seated_crop.jpg" },
  { name: "Marie Curie", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Marie_Curie_c._1920s.jpg/330px-Marie_Curie_c._1920s.jpg" },
  { name: "Pablo Picasso", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Pablo_picasso_1.jpg/330px-Pablo_picasso_1.jpg" },
  { name: "Walt Disney", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Walt_Disney_1946.JPG/330px-Walt_Disney_1946.JPG" },
]

export function drawCandidates(count: number, exclude: string[] = []): WhoAmICharacter[] {
  const pool = whoAmICharacters.filter((c) => !exclude.includes(c.name))
  if (count > pool.length) {
    throw new Error(`Não há personagens suficientes: pedidos ${count}, disponíveis ${pool.length}`)
  }
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}
