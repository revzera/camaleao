// Personalidades do modo Quem Sou Eu — usados só na fonte "sistema + votação"
// (o servidor sugere 3, o grupo vota). Todas as imagens vêm da Wikimedia
// Commons (licença aberta, URL estável — o path "/wikipedia/commons/" é a
// garantia disso, diferente de "/wikipedia/en/" que seria conteúdo de uso
// justo só da Wikipedia em inglês, não reaproveitável aqui). Três categorias:
// (1) gente real (fotos de verdade); (2) personagens de obras em domínio
// público (contos de fada, literatura clássica, desenhos muito antigos) —
// ilustrações de época, não arte oficial moderna; (3) personagens de séries
// live-action (Breaking Bad, Game of Thrones, The Walking Dead, Squid
// Game...) usando a foto real do ator/atriz que interpretou o papel, com o
// nome do personagem no card — funciona porque quem aparece é gente de
// carne e osso, não arte desenhada.
//
// Fora do escopo por decisão explícita: personagens de anime/desenho
// animado (Naruto, Dragon Ball, Bob Esponja, Toy Story etc.) — não existe
// imagem deles com licença livre pra reaproveitar (a arte oficial é toda
// protegida, e o que a Wikipedia usa é "uso justo" válido só lá, não aqui).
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

  // ── Atores e atrizes (cinema/séries) ──
  { name: "Johnny Depp", image: "https://upload.wikimedia.org/wikipedia/commons/2/21/Johnny_Depp_2020.jpg" },
  { name: "Robert Downey Jr.", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/RobertDowneyJr-byPhilipRomano7_%28cropped%29.jpg/500px-RobertDowneyJr-byPhilipRomano7_%28cropped%29.jpg" },
  { name: "Scarlett Johansson", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Scarlett_Johansson-8588.jpg/500px-Scarlett_Johansson-8588.jpg" },
  { name: "Keanu Reeves", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Keanu_Reeves_at_TIFF_2025_02_%28Cropped%29.jpg/500px-Keanu_Reeves_at_TIFF_2025_02_%28Cropped%29.jpg" },
  { name: "Brad Pitt", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Brad_Pitt-69858.jpg/500px-Brad_Pitt-69858.jpg" },
  { name: "Jennifer Lawrence", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Jennifer_Lawrence_in_2018.png/500px-Jennifer_Lawrence_in_2018.png" },
  { name: "Meryl Streep", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Meryl_Streep-_Press_conference_for_the_film_%22The_Devil_Wears_Prada_2%22_-_55194765350_%28cropped1%29.jpg/500px-Meryl_Streep-_Press_conference_for_the_film_%22The_Devil_Wears_Prada_2%22_-_55194765350_%28cropped1%29.jpg" },
  { name: "Denzel Washington", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Denzel_Washington_at_the_2025_Cannes_Film_Festival.jpg/500px-Denzel_Washington_at_the_2025_Cannes_Film_Festival.jpg" },
  { name: "Morgan Freeman", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Morgan_Freeman_at_The_Pentagon_on_2_August_2023_-_230802-D-PM193-3363_%28cropped%29.jpg/500px-Morgan_Freeman_at_The_Pentagon_on_2_August_2023_-_230802-D-PM193-3363_%28cropped%29.jpg" },
  { name: "Samuel L. Jackson", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/SamuelLJackson.jpg/500px-SamuelLJackson.jpg" },
  { name: "Chris Hemsworth", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Chris_Hemsworth_-_Crime_101.jpg/500px-Chris_Hemsworth_-_Crime_101.jpg" },
  { name: "Chris Evans", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Chris_Evans_at_the_2025_Toronto_International_Film_Festival_%28cropped%29.jpg/500px-Chris_Evans_at_the_2025_Toronto_International_Film_Festival_%28cropped%29.jpg" },
  { name: "Emma Watson", image: "https://upload.wikimedia.org/wikipedia/commons/7/7f/Emma_Watson_2013.jpg" },
  { name: "Daniel Radcliffe", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/DanielRadcliffe-byPhilipRomano.jpg/500px-DanielRadcliffe-byPhilipRomano.jpg" },
  { name: "Zendaya", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Zendaya_-_2019_by_Glenn_Francis.jpg/500px-Zendaya_-_2019_by_Glenn_Francis.jpg" },
  { name: "Timothée Chalamet", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Timoth%C3%A9e_Chalamet-63482_%28cropped%29.jpg/500px-Timoth%C3%A9e_Chalamet-63482_%28cropped%29.jpg" },
  { name: "Margot Robbie", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Margot_Robbie_at_29th_Critics%27_Choice_Awards.jpg_%28brightened%29.png/500px-Margot_Robbie_at_29th_Critics%27_Choice_Awards.jpg_%28brightened%29.png" },
  { name: "Ryan Reynolds", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Deadpool_2_Japan_Premiere_Red_Carpet_Ryan_Reynolds_%28cropped%29.jpg/500px-Deadpool_2_Japan_Premiere_Red_Carpet_Ryan_Reynolds_%28cropped%29.jpg" },
  { name: "Dwayne Johnson", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Dwayne_Johnson-1764_%284x5_cropped_with_moderate_headroom%29.jpg/500px-Dwayne_Johnson-1764_%284x5_cropped_with_moderate_headroom%29.jpg" },
  { name: "Jason Statham", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Jason_Statham_2018.jpg/500px-Jason_Statham_2018.jpg" },
  { name: "Tom Cruise", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Tom_Cruise_at_53rd_Saturn_Awards_2026-01.jpg/500px-Tom_Cruise_at_53rd_Saturn_Awards_2026-01.jpg" },
  { name: "Nicolas Cage", image: "https://upload.wikimedia.org/wikipedia/commons/c/c0/Nicolas_Cage_Deauville_2013.jpg" },
  { name: "Al Pacino", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Al_Pacino_2016_%2830401544240%29.jpg/500px-Al_Pacino_2016_%2830401544240%29.jpg" },
  { name: "Robert De Niro", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Robert_de_Niro_Cannes_Film_Festival_%283x4_cropped%29.jpg/500px-Robert_de_Niro_Cannes_Film_Festival_%283x4_cropped%29.jpg" },
  { name: "Jack Nicholson", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Jack_Nicholson_2002.jpg/500px-Jack_Nicholson_2002.jpg" },
  { name: "Harrison Ford", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Harrison_Ford_-_Televerse_2025-03.jpg/500px-Harrison_Ford_-_Televerse_2025-03.jpg" },
  { name: "Sylvester Stallone", image: "https://upload.wikimedia.org/wikipedia/commons/1/12/P20251206DT-0472_%283x4_cropped_on_Stallone_with_moderate_headroom%29.jpg" },
  { name: "Arnold Schwarzenegger", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Arnold_Schwarzenegger_%2833730956438%29_%28cropped%29.jpg/500px-Arnold_Schwarzenegger_%2833730956438%29_%28cropped%29.jpg" },
  { name: "Bruce Willis", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Bruce_Willis_by_Gage_Skidmore_3.jpg/500px-Bruce_Willis_by_Gage_Skidmore_3.jpg" },
  { name: "Matt Damon", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/MattDamon-byPhilipRomano.jpg/500px-MattDamon-byPhilipRomano.jpg" },
  { name: "Ben Affleck", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Ben_Affleck_on_the_Red_Carpet%2C_SXSW_2023_%28cropped%29.jpg/500px-Ben_Affleck_on_the_Red_Carpet%2C_SXSW_2023_%28cropped%29.jpg" },
  { name: "George Clooney", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/George_Clooney_Jay_Kelly-19_%28cropped%29.jpg/500px-George_Clooney_Jay_Kelly-19_%28cropped%29.jpg" },
  { name: "Julia Roberts", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Julia_Roberts_2025.jpg/500px-Julia_Roberts_2025.jpg" },
  { name: "Sandra Bullock", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Sandra_Bullock_at_The_Egyptian_Theatre_2024.jpg/500px-Sandra_Bullock_at_The_Egyptian_Theatre_2024.jpg" },
  { name: "Cameron Diaz", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Cameron_Diaz_at_WWD_Style_Awards_2026-1998.jpg/500px-Cameron_Diaz_at_WWD_Style_Awards_2026-1998.jpg" },
  { name: "Reese Witherspoon", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Reese_Witherspoon_%2829144489784%29_%28cropped%29.jpg/500px-Reese_Witherspoon_%2829144489784%29_%28cropped%29.jpg" },
  { name: "Charlize Theron", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Charlize-theron-IMG_6045.jpg/500px-Charlize-theron-IMG_6045.jpg" },
  { name: "Natalie Portman", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/NataliePortman.jpg/500px-NataliePortman.jpg" },
  { name: "Anne Hathaway", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Anne_Hathaway-_Press_conference_for_the_film_%22The_Devil_Wears_Prada_2%22_-_55194764955_%28cropped%29.jpg/500px-Anne_Hathaway-_Press_conference_for_the_film_%22The_Devil_Wears_Prada_2%22_-_55194764955_%28cropped%29.jpg" },
  { name: "Emma Stone", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Emma_Stone_at_the_2025_Venice_Film_Festival-6313_%28cropped%29.jpg/500px-Emma_Stone_at_the_2025_Venice_Film_Festival-6313_%28cropped%29.jpg" },
  { name: "Jennifer Aniston", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/JenniferAnistonHWoFFeb2012.jpg/500px-JenniferAnistonHWoFFeb2012.jpg" },
  { name: "Courteney Cox", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Courteney_Cox_%2710_PaleyFest.jpg/500px-Courteney_Cox_%2710_PaleyFest.jpg" },
  { name: "Lisa Kudrow", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Lisa_Kudrow_2.jpg/500px-Lisa_Kudrow_2.jpg" },
  { name: "Matthew Perry", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Matthew_Perry_in_support_of_Awareness_on_Drug_Courts_and_Reduced_Substance_Abuse.jpg/500px-Matthew_Perry_in_support_of_Awareness_on_Drug_Courts_and_Reduced_Substance_Abuse.jpg" },
  { name: "David Schwimmer", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/David_Schwimmer_2011.jpg/500px-David_Schwimmer_2011.jpg" },
  { name: "Matt LeBlanc", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Matt_LeBlanc%2C_Arqiva_British_Academy_Television_Awards%2C_2013.jpg/500px-Matt_LeBlanc%2C_Arqiva_British_Academy_Television_Awards%2C_2013.jpg" },
  { name: "Betty White", image: "https://upload.wikimedia.org/wikipedia/commons/6/6a/Betty_White_1988_Emmy_Awards_%28cropped_2%29.jpg" },

  // ── Elenco de universos de super-herói / franquias ──
  { name: "Andrew Garfield", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Andrew_Garfield_82nd_Venice_Film_Festival_%28cropped%29.jpg/500px-Andrew_Garfield_82nd_Venice_Film_Festival_%28cropped%29.jpg" },
  { name: "Anthony Mackie", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Anthony_Mackie_on_the_Green_Carpet_at_the_2025_Zurich_Film_Festival_03_%28cropped%29.jpg/500px-Anthony_Mackie_on_the_Green_Carpet_at_the_2025_Zurich_Film_Festival_03_%28cropped%29.jpg" },
  { name: "Benedict Cumberbatch", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Benedict_Cumberbatch-67555.jpg/500px-Benedict_Cumberbatch-67555.jpg" },
  { name: "Brie Larson", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Captain_Marvel_trailer_at_the_National_Air_and_Space_Museum_4_%28cropped%29.jpg/500px-Captain_Marvel_trailer_at_the_National_Air_and_Space_Museum_4_%28cropped%29.jpg" },
  { name: "Chadwick Boseman", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Chadwick_Boseman_by_Gage_Skidmore_July_2017_%28cropped%29.jpg/500px-Chadwick_Boseman_by_Gage_Skidmore_July_2017_%28cropped%29.jpg" },
  { name: "Chris Pratt", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Chris_Pratt_Jurassic_World_Fallen_Kingdom_Japan_Premiere_Red_Carpet_%283x4_cropped%29.jpg/500px-Chris_Pratt_Jurassic_World_Fallen_Kingdom_Japan_Premiere_Red_Carpet_%283x4_cropped%29.jpg" },
  { name: "Dave Bautista", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Dave_Bautista_Photo_Op_GalaxyCon_Minneapolis_2019.jpg/500px-Dave_Bautista_Photo_Op_GalaxyCon_Minneapolis_2019.jpg" },
  { name: "Elizabeth Olsen", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Elizabeth_Olsen_-_Los_Angeles_Comic_Con_2025.jpg/500px-Elizabeth_Olsen_-_Los_Angeles_Comic_Con_2025.jpg" },
  { name: "Gal Gadot", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Gal_Gadot_by_Gage_Skidmore_3.jpg/500px-Gal_Gadot_by_Gage_Skidmore_3.jpg" },
  { name: "Henry Cavill", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Henry_Cavill_%2848417913146%29_%28cropped%29.jpg/500px-Henry_Cavill_%2848417913146%29_%28cropped%29.jpg" },
  { name: "Hugh Jackman", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Hugh_Jackman_by_Gage_Skidmore_3.jpg/500px-Hugh_Jackman_by_Gage_Skidmore_3.jpg" },
  { name: "Jason Momoa", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Jason_Momoa_%2843055621224%29_%28cropped%29.jpg/500px-Jason_Momoa_%2843055621224%29_%28cropped%29.jpg" },
  { name: "Jeremy Renner", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Jeremy_Renner_at_TIFF_2025_%28cropped%29.jpg/500px-Jeremy_Renner_at_TIFF_2025_%28cropped%29.jpg" },
  { name: "Karen Gillan", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Karen_Gillan_Photo_Op_GalaxyCon_Des_Moines_2025_%28cropped%29.jpg/500px-Karen_Gillan_Photo_Op_GalaxyCon_Des_Moines_2025_%28cropped%29.jpg" },
  { name: "Mark Ruffalo", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Mark_Ruffalo_%2836201774756%29_%28cropped%29.jpg/500px-Mark_Ruffalo_%2836201774756%29_%28cropped%29.jpg" },
  { name: "Paul Rudd", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Paul_Rudd_and_Kate_Mara_at_the_2024_Toronto_International_Film_Festival_8_%28cropped%29.jpg/500px-Paul_Rudd_and_Kate_Mara_at_the_2024_Toronto_International_Film_Festival_8_%28cropped%29.jpg" },
  { name: "Pedro Pascal", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Pedro_Pascal_at_the_2025_Cannes_Film_Festival_04.jpg/500px-Pedro_Pascal_at_the_2025_Cannes_Film_Festival_04.jpg" },
  { name: "Peter Dinklage", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Peter_Dinklage_by_Gage_Skidmore_2.jpg/500px-Peter_Dinklage_by_Gage_Skidmore_2.jpg" },
  { name: "Ryan Gosling", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/GoslingBFI081223_%2822_of_30%29_%2853388157347%29_%28cropped%29.jpg/500px-GoslingBFI081223_%2822_of_30%29_%2853388157347%29_%28cropped%29.jpg" },
  { name: "Tobey Maguire", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Tobey_Maguire_2014.jpg/500px-Tobey_Maguire_2014.jpg" },
  { name: "Tom Hiddleston", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Tom_Hiddleston_at_the_2024_Toronto_International_Film_Festival_%28cropped%29.jpg/500px-Tom_Hiddleston_at_the_2024_Toronto_International_Film_Festival_%28cropped%29.jpg" },
  { name: "Tom Holland", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Tom_Holland_during_pro-am_Wentworth_golf_club_2023-2_%28cropped%29.jpg/500px-Tom_Holland_during_pro-am_Wentworth_golf_club_2023-2_%28cropped%29.jpg" },
  { name: "Vin Diesel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Vin_Diesel_by_Gage_Skidmore_2.jpg/500px-Vin_Diesel_by_Gage_Skidmore_2.jpg" },
  { name: "Idris Elba", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Idris_Elba_A_House_of_Dynamite-21_%28cropped%29.jpg/500px-Idris_Elba_A_House_of_Dynamite-21_%28cropped%29.jpg" },

  // ── Elenco de Game of Thrones e outras séries ──
  { name: "Emilia Clarke", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Emilia_Clarke_at_the_2023_Harper%27s_Bazaar_Women_of_the_Year_Awards.jpg/500px-Emilia_Clarke_at_the_2023_Harper%27s_Bazaar_Women_of_the_Year_Awards.jpg" },
  { name: "Kit Harington", image: "https://upload.wikimedia.org/wikipedia/commons/3/32/Kit_harrington_by_sachyn_mital_%28cropped_2%29.jpg" },
  { name: "Sophie Turner", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Sophie_Turner_at_SXSW_London_June_2025_%28cropped%29.jpg/500px-Sophie_Turner_at_SXSW_London_June_2025_%28cropped%29.jpg" },
  { name: "Maisie Williams", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Maisie_Williams_by_Gage_Skidmore_3.jpg/500px-Maisie_Williams_by_Gage_Skidmore_3.jpg" },
  { name: "Millie Bobby Brown", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Millie_Bobby_Brown_-_MBB_-_4_-_SFM5_-_July_10%2C_2022_at_Stranger_Fan_Meet_5_People_Convention_%28cropped%29.jpg/500px-Millie_Bobby_Brown_-_MBB_-_4_-_SFM5_-_July_10%2C_2022_at_Stranger_Fan_Meet_5_People_Convention_%28cropped%29.jpg" },

  // ── Diretores e criadores ──
  { name: "Steven Spielberg", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/MKr25402_Steven_Spielberg_%28Berlinale_2023%29_%283x4_cropped%29.jpg/500px-MKr25402_Steven_Spielberg_%28Berlinale_2023%29_%283x4_cropped%29.jpg" },
  { name: "Quentin Tarantino", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Quentin_Tarantino_by_Gage_Skidmore.jpg/500px-Quentin_Tarantino_by_Gage_Skidmore.jpg" },
  { name: "James Cameron", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/James_Cameron_at_53rd_Saturn_Awards_2026-01_%28cropped%29.jpg/500px-James_Cameron_at_53rd_Saturn_Awards_2026-01_%28cropped%29.jpg" },
  { name: "Christopher Nolan", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/ChrisNolanBFI150224_%2810_of_12%29_%2853532289710%29_%28cropped2%29.jpg/500px-ChrisNolanBFI150224_%2810_of_12%29_%2853532289710%29_%28cropped2%29.jpg" },
  { name: "Martin Scorsese", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Martin_Scorsese-68749.jpg/500px-Martin_Scorsese-68749.jpg" },
  { name: "George Lucas", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/George_Lucas_by_Gage_Skidmore.jpg/500px-George_Lucas_by_Gage_Skidmore.jpg" },
  { name: "Tim Burton", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Tim_Burton-63605.jpg/500px-Tim_Burton-63605.jpg" },
  { name: "Hayao Miyazaki", image: "https://upload.wikimedia.org/wikipedia/commons/f/ff/HayaoMiyazakiCCJuly09.jpg" },

  // ── Música ──
  { name: "Freddie Mercury", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Freddie_Mercury_performing_in_New_Haven%2C_CT%2C_November_1977.jpg/500px-Freddie_Mercury_performing_in_New_Haven%2C_CT%2C_November_1977.jpg" },
  { name: "Elton John", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/EltonDocBFILFF101024_%284_of_17%29_%28cropped%29.jpg/500px-EltonDocBFILFF101024_%284_of_17%29_%28cropped%29.jpg" },
  { name: "Adele", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Adele_2016.jpg/500px-Adele_2016.jpg" },
  { name: "Ed Sheeran", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Ed_Sheeran-6886_%28cropped_2%29.jpg/500px-Ed_Sheeran-6886_%28cropped_2%29.jpg" },
  { name: "Bruno Mars", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/BrunoMars24KMagicWorldTourLive_%28cropped%29.jpg/500px-BrunoMars24KMagicWorldTourLive_%28cropped%29.jpg" },
  { name: "Justin Bieber", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Justin_Bieber_in_2015.jpg/500px-Justin_Bieber_in_2015.jpg" },
  { name: "Katy Perry", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/KatyPerryWestminst111224_%2881_of_95%29_%2854206733094%29_%28cropped_2%29.jpg/500px-KatyPerryWestminst111224_%2881_of_95%29_%2854206733094%29_%28cropped_2%29.jpg" },
  { name: "Lady Gaga", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Lady_Gaga_at_Joe_Biden%27s_inauguration_%28cropped_5%29.jpg/500px-Lady_Gaga_at_Joe_Biden%27s_inauguration_%28cropped_5%29.jpg" },
  { name: "Shakira", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/2023-11-16_Gala_de_los_Latin_Grammy%2C_03_%28cropped%2902.jpg/500px-2023-11-16_Gala_de_los_Latin_Grammy%2C_03_%28cropped%2902.jpg" },
  { name: "Ariana Grande", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Ariana_Grande_promoting_Wicked_%282024%29.jpg/500px-Ariana_Grande_promoting_Wicked_%282024%29.jpg" },
  { name: "Billie Eilish", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/BillieEilishO2140725-39_-_54665577407_%28cropped%29.jpg/500px-BillieEilishO2140725-39_-_54665577407_%28cropped%29.jpg" },
  { name: "Drake", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Drake_at_The_Carter_Effect_2017_%2836818935200%29_%28cropped%29.jpg/500px-Drake_at_The_Carter_Effect_2017_%2836818935200%29_%28cropped%29.jpg" },
  { name: "Eminem", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Eminem_2021_Color_Corrected.jpg/500px-Eminem_2021_Color_Corrected.jpg" },
  { name: "Jay-Z", image: "https://upload.wikimedia.org/wikipedia/commons/5/55/Jay-Z_meets_with_New_York_Senate_Majority_Leader_in_Albany_%28cropped%29.webp" },
  { name: "Kanye West", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Kanye_West_at_the_2009_Tribeca_Film_Festival_%28crop_2%29.jpg/500px-Kanye_West_at_the_2009_Tribeca_Film_Festival_%28crop_2%29.jpg" },

  // ── Esporte ──
  { name: "Usain Bolt", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Usain_Bolt_smiling_Berlin_2009.JPG/500px-Usain_Bolt_smiling_Berlin_2009.JPG" },
  { name: "LeBron James", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/LeBron_James_%2851959977144%29_%28cropped2%29.jpg/500px-LeBron_James_%2851959977144%29_%28cropped2%29.jpg" },
  { name: "Kobe Bryant", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Kobe_Bryant_Dec_2014.jpg/500px-Kobe_Bryant_Dec_2014.jpg" },
  { name: "Serena Williams", image: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Guests_at_the_2026_Met_Gala_209_%28cropped%29.jpg" },
  { name: "Roger Federer", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Roger_Federer_2015_%28cropped%29.jpg/500px-Roger_Federer_2015_%28cropped%29.jpg" },
  { name: "Rafael Nadal", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Rafael_Nadal_en_2024_%28cropped%29.jpg/500px-Rafael_Nadal_en_2024_%28cropped%29.jpg" },
  { name: "Novak Djokovic", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Novak_Djokovic_Paris_2024_Olympic_Games_%28cropped%29.jpg/500px-Novak_Djokovic_Paris_2024_Olympic_Games_%28cropped%29.jpg" },
  { name: "Tiger Woods", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/President_Donald_Trump_hosts_a_reception_honoring_Black_History_Month_%2854341713089%29_%28cropped%29.jpg/500px-President_Donald_Trump_hosts_a_reception_honoring_Black_History_Month_%2854341713089%29_%28cropped%29.jpg" },
  { name: "Muhammad Ali", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Muhammad_Ali_NYWTS.jpg/500px-Muhammad_Ali_NYWTS.jpg" },

  // ── Ciência e história ──
  { name: "Nikola Tesla", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Tesla_circa_1890.jpeg/500px-Tesla_circa_1890.jpeg" },
  { name: "Galileu Galilei", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Galileo_Galilei_%281564-1642%29_RMG_BHC2700.tiff/lossy-page1-500px-Galileo_Galilei_%281564-1642%29_RMG_BHC2700.tiff.jpg" },

  // ── Personagens clássicos em domínio público (contos de fada, literatura,
  // desenhos muito antigos) — ilustrações de época, não arte oficial moderna. ──
  { name: "Mickey Mouse", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Mickey_Mouse_%28poster_version%29.svg/500px-Mickey_Mouse_%28poster_version%29.svg.png" },
  { name: "Betty Boop", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Betty_Boop%2C_April_1932.svg/500px-Betty_Boop%2C_April_1932.svg.png" },
  { name: "Gato Félix", image: "https://upload.wikimedia.org/wikipedia/commons/7/7c/Felix_the_Cat.webp" },
  { name: "Alice no País das Maravilhas", image: "https://upload.wikimedia.org/wikipedia/commons/6/63/Alice_par_John_Tenniel_04.png" },
  { name: "Peter Pan", image: "https://upload.wikimedia.org/wikipedia/commons/0/05/Peter_pan_1911_pipes_%28cropped%29.jpg" },
  { name: "Pinóquio", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Pinocchio.jpg/500px-Pinocchio.jpg" },
  { name: "Sherlock Holmes", image: "https://upload.wikimedia.org/wikipedia/commons/c/cd/Sherlock_Holmes_Portrait_Paget.jpg" },
  { name: "Tarzan", image: "https://upload.wikimedia.org/wikipedia/commons/4/48/Tarzan_of_the_Apes_in_color.jpg" },
  { name: "Dorothy (Mágico de Oz)", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Dorothy_Gale_with_silver_shoes.jpg/500px-Dorothy_Gale_with_silver_shoes.jpg" },
  { name: "Rei Arthur", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Arth_tapestry2.jpg/500px-Arth_tapestry2.jpg" },
  { name: "Hamlet", image: "https://upload.wikimedia.org/wikipedia/commons/6/6a/Edwin_Booth_Hamlet_1870.jpg" },
  { name: "Cinderela", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Cendrillon.jpg/500px-Cendrillon.jpg" },
  { name: "Capitão Gancho", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Captain_Hook.PNG/500px-Captain_Hook.PNG" },
  { name: "Ebenezer Scrooge", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Marley%27s_Ghost-John_Leech%2C_1843.jpg/500px-Marley%27s_Ghost-John_Leech%2C_1843.jpg" },
  { name: "Conde de Monte Cristo", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Edmond_Dant%C3%A8s.JPG/500px-Edmond_Dant%C3%A8s.JPG" },
  { name: "Huckleberry Finn", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Huckleberry-finn-with-rabbit.jpg/500px-Huckleberry-finn-with-rabbit.jpg" },
  { name: "Chapeuzinho Vermelho", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Little_Red_Riding_Hood_-_J._W._Smith.jpg/500px-Little_Red_Riding_Hood_-_J._W._Smith.jpg" },
  { name: "Corcunda de Notre-Dame", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Quasimodo_%28Livre_I%2C_Chapitre_V%29%2C_2019.3.1.jpg/500px-Quasimodo_%28Livre_I%2C_Chapitre_V%29%2C_2019.3.1.jpg" },
  { name: "Rapunzel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Rapunzel-Paul-Hey.jpg/500px-Rapunzel-Paul-Hey.jpg" },
  { name: "Robin Hood", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Robin_Hood_on_a_Horse.jpg/500px-Robin_Hood_on_a_Horse.jpg" },
  { name: "Branca de Neve", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Snow_White_and_the_Seven_Dwarfs_2.png/500px-Snow_White_and_the_Seven_Dwarfs_2.png" },
  { name: "Tom Sawyer", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Tom_Sawyer_1876_frontispiece.jpg/500px-Tom_Sawyer_1876_frontispiece.jpg" },

  // ── Personagens de séries live-action — a "foto" aqui é do ator/atriz de
  // verdade que interpretou o papel (pessoa real, imagem livre), com o nome
  // do personagem no card. Diferente de anime/desenho animado, dá pra fazer
  // isso porque quem está na tela é gente de carne e osso, não arte
  // desenhada — não tem o mesmo problema de direito autoral de personagem
  // fictício. Anime/desenho ficaram de fora por esse motivo (ver comentário
  // no topo do arquivo). ──
  { name: "Walter White", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/BryanCranston-byPhilipRomano.jpg/500px-BryanCranston-byPhilipRomano.jpg" },
  { name: "Jesse Pinkman", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Aaron_Paul_-_AMC_The_Grove_-_Ash.jpg/500px-Aaron_Paul_-_AMC_The_Grove_-_Ash.jpg" },
  { name: "Skyler White", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Anna_Gunn_by_Gage_Skidmore_3.jpg/500px-Anna_Gunn_by_Gage_Skidmore_3.jpg" },
  { name: "Hank Schrader", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Dean_Norris_by_Gage_Skidmore_4.jpg/500px-Dean_Norris_by_Gage_Skidmore_4.jpg" },
  { name: "Saul Goodman", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Bob_Odenkirk_at_53rd_Saturn_Awards_2026-02.jpg/500px-Bob_Odenkirk_at_53rd_Saturn_Awards_2026-02.jpg" },
  { name: "Gus Fring", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Giancarlo_Esposito_at_Comic_Con_Oakland_2026_-_2_%28cropped%29.jpg/500px-Giancarlo_Esposito_at_Comic_Con_Oakland_2026_-_2_%28cropped%29.jpg" },
  { name: "Rick Grimes", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Andrew_Lincoln_%2842749683025%29_%28cropped%29.jpg/500px-Andrew_Lincoln_%2842749683025%29_%28cropped%29.jpg" },
  { name: "Daryl Dixon", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Norman_Reedus_at_53rd_Saturn_Awards_2026-02.jpg/500px-Norman_Reedus_at_53rd_Saturn_Awards_2026-02.jpg" },
  { name: "Michonne", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Danai_Gurira_%2848411663897%29_%28cropped2%29.jpg/500px-Danai_Gurira_%2848411663897%29_%28cropped2%29.jpg" },
  { name: "Negan", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Jeffrey_Dean_Morgan_by_Gage_Skidmore_3.jpg/500px-Jeffrey_Dean_Morgan_by_Gage_Skidmore_3.jpg" },
  { name: "Carol Peletier", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Melissa_McBride_2019.jpg/500px-Melissa_McBride_2019.jpg" },
  { name: "Seong Gi-hun", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/240305_Lee_Jung-jae_%28cropped%29.jpg/500px-240305_Lee_Jung-jae_%28cropped%29.jpg" },
  { name: "Kang Sae-byeok", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Jung_Ho_Yeon_at_the_2026_Cannes_Film_Festival_%28cropped%29.jpg/500px-Jung_Ho_Yeon_at_the_2026_Cannes_Film_Festival_%28cropped%29.jpg" },
  { name: "Front Man", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Lee_Byung-hun_2025_Toronto_%28cropped%29.jpg/500px-Lee_Byung-hun_2025_Toronto_%28cropped%29.jpg" },
  { name: "Jon Snow", image: "https://upload.wikimedia.org/wikipedia/commons/3/32/Kit_harrington_by_sachyn_mital_%28cropped_2%29.jpg" },
  { name: "Daenerys Targaryen", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Emilia_Clarke_at_the_2023_Harper%27s_Bazaar_Women_of_the_Year_Awards.jpg/500px-Emilia_Clarke_at_the_2023_Harper%27s_Bazaar_Women_of_the_Year_Awards.jpg" },
  { name: "Tyrion Lannister", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Peter_Dinklage_by_Gage_Skidmore_2.jpg/500px-Peter_Dinklage_by_Gage_Skidmore_2.jpg" },
  { name: "Cersei Lannister", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Lena_Headey_%2847086135862%29_%28cropped%29.jpg/500px-Lena_Headey_%2847086135862%29_%28cropped%29.jpg" },
  { name: "Jaime Lannister", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Nikolaj_Coster-Waldau-68363.jpg/500px-Nikolaj_Coster-Waldau-68363.jpg" },
  { name: "Arya Stark", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Maisie_Williams_by_Gage_Skidmore_3.jpg/500px-Maisie_Williams_by_Gage_Skidmore_3.jpg" },
  { name: "Sansa Stark", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Sophie_Turner_at_SXSW_London_June_2025_%28cropped%29.jpg/500px-Sophie_Turner_at_SXSW_London_June_2025_%28cropped%29.jpg" },

  // ── Mais personagens live-action bem populares/reconhecíveis (mesmo
  // esquema: foto real do ator/atriz, nome do personagem no card) ──
  { name: "Ross Geller", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/David_Schwimmer_2011.jpg/500px-David_Schwimmer_2011.jpg" },
  { name: "Rachel Green", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/JenniferAnistonHWoFFeb2012.jpg/500px-JenniferAnistonHWoFFeb2012.jpg" },
  { name: "Monica Geller", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Courteney_Cox_%2710_PaleyFest.jpg/500px-Courteney_Cox_%2710_PaleyFest.jpg" },
  { name: "Chandler Bing", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Matthew_Perry_in_support_of_Awareness_on_Drug_Courts_and_Reduced_Substance_Abuse.jpg/500px-Matthew_Perry_in_support_of_Awareness_on_Drug_Courts_and_Reduced_Substance_Abuse.jpg" },
  { name: "Joey Tribbiani", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Matt_LeBlanc%2C_Arqiva_British_Academy_Television_Awards%2C_2013.jpg/500px-Matt_LeBlanc%2C_Arqiva_British_Academy_Television_Awards%2C_2013.jpg" },
  { name: "Phoebe Buffay", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Lisa_Kudrow_2.jpg/500px-Lisa_Kudrow_2.jpg" },
  { name: "Harry Potter", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/DanielRadcliffe-byPhilipRomano.jpg/500px-DanielRadcliffe-byPhilipRomano.jpg" },
  { name: "Hermione Granger", image: "https://upload.wikimedia.org/wikipedia/commons/7/7f/Emma_Watson_2013.jpg" },
  { name: "Rony Weasley", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Rupert_Grint_at_Berlin_Film_Festival_2026%2C_%28P1230675%29_%28cropped2%29.jpg/500px-Rupert_Grint_at_Berlin_Film_Festival_2026%2C_%28P1230675%29_%28cropped2%29.jpg" },
  { name: "Michael Scott", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Steve_Carell_-_The_40-Year-Old-Virgin.jpg/500px-Steve_Carell_-_The_40-Year-Old-Virgin.jpg" },
  { name: "Jim Halpert", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/John_Krasinski_2022.jpg/500px-John_Krasinski_2022.jpg" },
  { name: "Dwight Schrute", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Rainn_Wilson_Photo_Op_GalaxyCon_Richmond_2025_%28cropped%29.jpg/500px-Rainn_Wilson_Photo_Op_GalaxyCon_Richmond_2025_%28cropped%29.jpg" },
  { name: "Pam Beesly", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Jenna_Fischer_May08_cropped.jpg/500px-Jenna_Fischer_May08_cropped.jpg" },
  { name: "Eleven (Stranger Things)", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Millie_Bobby_Brown_-_MBB_-_4_-_SFM5_-_July_10%2C_2022_at_Stranger_Fan_Meet_5_People_Convention_%28cropped%29.jpg/500px-Millie_Bobby_Brown_-_MBB_-_4_-_SFM5_-_July_10%2C_2022_at_Stranger_Fan_Meet_5_People_Convention_%28cropped%29.jpg" },
  { name: "Dustin Henderson", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Gaten_Matarazzo.jpg/500px-Gaten_Matarazzo.jpg" },
  { name: "Steve Harrington", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Joe_Keery_2025.png/500px-Joe_Keery_2025.png" },
  { name: "Professor (La Casa de Papel)", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/%C3%81lvaro_Morte%2C_2020_%28cropped%29.jpg/500px-%C3%81lvaro_Morte%2C_2020_%28cropped%29.jpg" },
  { name: "Tóquio (La Casa de Papel)", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/%C3%9Arsula_Corber%C3%B3-65339.jpg/500px-%C3%9Arsula_Corber%C3%B3-65339.jpg" },
  { name: "Berlim (La Casa de Papel)", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/HospitalReal01_%28cropped%29.jpg/500px-HospitalReal01_%28cropped%29.jpg" },
  { name: "Luke Skywalker", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Mark_Hamill_by_Gage_Skidmore_4.jpg/500px-Mark_Hamill_by_Gage_Skidmore_4.jpg" },
  { name: "Princesa Leia", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Carrie_Fisher_2013-a_straightened.jpg/500px-Carrie_Fisher_2013-a_straightened.jpg" },
  { name: "Han Solo", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Harrison_Ford_-_Televerse_2025-03.jpg/500px-Harrison_Ford_-_Televerse_2025-03.jpg" },
  { name: "Jack Dawson (Titanic)", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Leonardo_DiCaprio_-_BFI_Southbank.jpg/330px-Leonardo_DiCaprio_-_BFI_Southbank.jpg" },
  { name: "Rose DeWitt Bukater", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/KateWinslet_%28cropped%29.jpg/500px-KateWinslet_%28cropped%29.jpg" },
  { name: "Jack Sparrow", image: "https://upload.wikimedia.org/wikipedia/commons/2/21/Johnny_Depp_2020.jpg" },
  { name: "Harvey Specter", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Gabriel_Macht_3241.jpg/500px-Gabriel_Macht_3241.jpg" },
  { name: "Mike Ross", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Patrick_J_Adams_3486.jpg/500px-Patrick_J_Adams_3486.jpg" },
  { name: "Sheldon Cooper", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/JimParsons-byPhilipRomano.jpg/500px-JimParsons-byPhilipRomano.jpg" },
  { name: "Leonard Hofstadter", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Johnny_Galecki_by_Gage_Skidmore.jpg/500px-Johnny_Galecki_by_Gage_Skidmore.jpg" },
  { name: "Penny (Big Bang Theory)", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Kaley_Cuoco_by_Gage_Skidmore.jpg/500px-Kaley_Cuoco_by_Gage_Skidmore.jpg" },
  { name: "Meredith Grey", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Ellen_Pompeo_LF.JPG/500px-Ellen_Pompeo_LF.JPG" },
  { name: "Dr. House", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Hugh_Laurie%2C_from_a_bit_of_Fry_%26_Laurie%2C_http---en.wikipedia.org-wiki-Hugh_laurie_%289450843901%29_%28cropped%29.jpg/500px-Hugh_Laurie%2C_from_a_bit_of_Fry_%26_Laurie%2C_http---en.wikipedia.org-wiki-Hugh_laurie_%289450843901%29_%28cropped%29.jpg" },
  { name: "Thomas Shelby", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Cillian_Murphy_at_the_London_premier_of_Steve_in_September_2025_%28cropped%29.jpg/500px-Cillian_Murphy_at_the_London_premier_of_Steve_in_September_2025_%28cropped%29.jpg" },
  { name: "Ragnar Lothbrok", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Travis_Fimmel_by_Gage_Skidmore.jpg/500px-Travis_Fimmel_by_Gage_Skidmore.jpg" },
  { name: "Pablo Escobar (Narcos)", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Wagner_Moura-6546_%283x4%29.jpg/500px-Wagner_Moura-6546_%283x4%29.jpg" },
  { name: "Coringa", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Joaquin_Phoenix-64908_%28cropped%29.jpg/500px-Joaquin_Phoenix-64908_%28cropped%29.jpg" },
  { name: "Batman", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Christian_Bale-7837.jpg/500px-Christian_Bale-7837.jpg" },

  // ── Super-heróis Marvel/DC (reaproveitando fotos de atores já na
  // biblioteca, com o nome do herói no card em vez do nome do ator) ──
  { name: "Homem de Ferro", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/RobertDowneyJr-byPhilipRomano7_%28cropped%29.jpg/500px-RobertDowneyJr-byPhilipRomano7_%28cropped%29.jpg" },
  { name: "Capitão América", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Chris_Evans_at_the_2025_Toronto_International_Film_Festival_%28cropped%29.jpg/500px-Chris_Evans_at_the_2025_Toronto_International_Film_Festival_%28cropped%29.jpg" },
  { name: "Thor", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Chris_Hemsworth_-_Crime_101.jpg/500px-Chris_Hemsworth_-_Crime_101.jpg" },
  { name: "Viúva Negra", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Scarlett_Johansson-8588.jpg/500px-Scarlett_Johansson-8588.jpg" },
  { name: "Hulk", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Mark_Ruffalo_%2836201774756%29_%28cropped%29.jpg/500px-Mark_Ruffalo_%2836201774756%29_%28cropped%29.jpg" },
  { name: "Homem-Aranha", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Tom_Holland_during_pro-am_Wentworth_golf_club_2023-2_%28cropped%29.jpg/500px-Tom_Holland_during_pro-am_Wentworth_golf_club_2023-2_%28cropped%29.jpg" },
  { name: "Pantera Negra", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Chadwick_Boseman_by_Gage_Skidmore_July_2017_%28cropped%29.jpg/500px-Chadwick_Boseman_by_Gage_Skidmore_July_2017_%28cropped%29.jpg" },
  { name: "Mulher-Maravilha", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Gal_Gadot_by_Gage_Skidmore_3.jpg/500px-Gal_Gadot_by_Gage_Skidmore_3.jpg" },
  { name: "Aquaman", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Jason_Momoa_%2843055621224%29_%28cropped%29.jpg/500px-Jason_Momoa_%2843055621224%29_%28cropped%29.jpg" },
  { name: "Wolverine", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Hugh_Jackman_by_Gage_Skidmore_3.jpg/500px-Hugh_Jackman_by_Gage_Skidmore_3.jpg" },
  { name: "Deadpool", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Deadpool_2_Japan_Premiere_Red_Carpet_Ryan_Reynolds_%28cropped%29.jpg/500px-Deadpool_2_Japan_Premiere_Red_Carpet_Ryan_Reynolds_%28cropped%29.jpg" },
  { name: "Super-Homem", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Henry_Cavill_%2848417913146%29_%28cropped%29.jpg/500px-Henry_Cavill_%2848417913146%29_%28cropped%29.jpg" },
]

export function drawCandidates(count: number, exclude: string[] = []): WhoAmICharacter[] {
  const pool = whoAmICharacters.filter((c) => !exclude.includes(c.name))
  if (count > pool.length) {
    throw new Error(`Não há personagens suficientes: pedidos ${count}, disponíveis ${pool.length}`)
  }
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}
