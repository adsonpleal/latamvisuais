// Changelog mostrado no app (rodapé → janela "Novidades"). Conteúdo voltado ao
// usuário, em pt-BR — mantenha as entradas curtas e sem jargão técnico. O
// registro técnico detalhado fica em CHANGELOG.md, na raiz do projeto.
//
// A primeira entrada é a versão atual (usada também no rótulo do rodapé).

export type ChangelogEntry = {
  version: string;
  date: string; // AAAA-MM-DD
  changes: string[];
  /** Crédito de quem reportou/ajudou — destacado no fim da entrada. */
  credit?: string;
};

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "0.22.1",
    date: "2026-12-23",
    changes: [
      "A Aura das Maravilhas estava fora do catálogo, e agora está dentro. Procurar pelo nome não achava nada, o que parecia que o visual não existia — ele existe, só não dá para mostrar: é um efeito gráfico, desses que o jogo desliga com /effect, e o cliente não traz o desenho desse efeito. Então a peça aparece na lista com um \"sem prévia\" ao lado, explicando o porquê quando você passa o mouse.",
      "Ela não estava sozinha: outros dez visuais sumiam do catálogo do mesmo jeito e pelo mesmo motivo, e entraram junto. São eles: Borboletas Douradas, Fogo Esmeralda, Luar de Cristal, Gotas da Via Láctea, Ilusões do Tempo, Brilho do Sol, Aura Alaranjada, Aura Laranja do Iniciante, Neve Cintilante e Cerração.",
      "Vale deixar claro o que mudou e o que não: nenhum desses onze passou a ser desenhado no personagem, e equipar qualquer um deles continua não mudando nada na prévia. O que mudou é que dá para achar a peça, ver em que posição ela vai e saber que a falta de desenho é do jogo, não do site. Se um dia o desenho aparecer, eles passam a desenhar sozinhos, sem precisar de atualização aqui.",
    ],
  },
  {
    version: "0.22.0",
    date: "2026-12-22",
    changes: [
      "A linha de personagens salvos não para mais em seis. O + no fim dela adiciona outro, e outro, sem limite. Quando os números não couberem na largura, a linha passa a rolar para o lado — e o +, junto do botão de limpar, fica parado ao lado dela, sempre à mão.",
      "Os personagens que você adicionar são salvos como os seis de sempre e voltam no próximo acesso. O atalho Alt + número continua valendo para os seis primeiros; nos adicionados, a troca é clicando no número.",
      "Ao lado do + aparece um − que tira o último personagem da linha, para desfazer um + a mais. Ele só funciona depois que esse último estiver limpo, então remover um personagem nunca apaga o visual de ninguém sem querer.",
    ],
  },
  {
    version: "0.21.4",
    date: "2026-12-21",
    changes: [
      "O Mercenário masculino ganhou duas cores de roupa, uma azul e uma verde-oliva, que vieram na atualização do cliente desta segunda. São os dois últimos quadradinhos de \"Cor da roupa\".",
      "Três visuais trocaram de nome, porque o jogo trocou: Capuz de Gato Preto agora é Capuz de Gatinho Preto, Gato Lunar Preto para Iniciantes agora é Touca Felina Preta, e Gorro de Leopardo ganhou o [Visual] na frente. É só o nome: nenhum visual entrou, saiu ou mudou de posição, e personagens salvos e links compartilhados continuam valendo.",
    ],
  },
  {
    version: "0.21.3",
    date: "2026-12-16",
    changes: [
      "Novo aviso de cookies: com o seu aceite, o site registra como é usado e os erros que acontecem, para que sejam corrigidos mais rápido. Dá para recusar, e para mudar de ideia em Privacidade e cookies, no topo da página.",
    ],
  },
  {
    version: "0.21.2",
    date: "2026-12-10",
    changes: [
      "O catálogo ganhou 13 visuais, da segunda atualização do cliente em dois dias. De Topo: Vigia de Okolnir. De Meio: Brincos de Poring Azul, Máscara de Zumbi, Orelhas de Ninfa e Presilha de Trevo. De Baixo: Capa Angelical, Cachecol do Eremes (Azul), Gravata-Paletó, Peruca de Miyabi (Rosa) e Peruca Duas Cores. De Capa: Asas Esvoaçantes das Trevas, Meleira e Mochila de Patinha.",
      "Cinco desses 13 são justamente os visuais que, na versão passada, o jogo tinha passado a nomear sem trazer o desenho junto: Orelhas de Ninfa, Vigia de Okolnir, Presilha de Trevo, Meleira e Mochila de Patinha. A atualização de hoje foi quase toda de arte — mais de 1.500 sprites — e a arte dessas cinco veio nela, então elas saíram do limbo e entraram no catálogo.",
      "Um visual trocou de nome porque o jogo trocou: Laçarote Gigantesco agora é [Visual] Laçarote Vermelho. É só o nome, e nenhum visual saiu do catálogo nem mudou de posição: personagens salvos e links compartilhados continuam valendo. A lista de visuais de outros servidores caiu de 1.293 para 1.288 — as cinco que saíram de lá agora dá para conseguir jogando aqui, e são justamente cinco das que entraram no catálogo normal.",
    ],
  },
  {
    version: "0.21.1",
    date: "2026-12-10",
    changes: [
      "O catálogo ganhou 24 visuais, que vieram na atualização do cliente desta quarta. De Topo: Tiara de Flores Silvestres, Coroa de Donzela, Orelhas Peludinhas, Jardim do Éden, Peruca de Alice (Rosa), Cabeça de Vesper, Coroa de Fênix, Repelente Espiral, Doram Curioso e Tiara de Nota Musical. De Meio: Borboletas Dançantes e Máscara de Sussurro Verde. De Baixo: Angeling de Estimação, Cabelo Semi-Longo (Prata), Cabelo Ondulado (Loiro), Cabelo Ondulado (Prata), Aura da Luz e Escuridão e Ventinho Bruto. De Capa: Voo de Baldur, Asa Aracnídea e Mochila Estudantil Roxa. E quatro que ocupam mais de uma posição: Cartola do Comilão (Topo e Baixo), Capuz de Gato Preto e Gato Lunar Preto para Iniciantes (Topo, Meio e Baixo).",
      "Onze visuais que já estavam no catálogo trocaram de nome, porque o jogo trocou: Flores Delicadas virou Lírios Brancos, Florivela virou Coroa Krathong, Orelhas Felpudas virou Orelhas de Cheshire, Mochila do Aluno Esperto virou Mochila Estudantil Preta, e as seis miniaturas se ajeitaram (Mini Navi IA, Mini Agnes, Mini Devries, Mini Elena, Mini Elyumina, Mini Eisen). Nenhum visual saiu do catálogo, e nada mudou de lugar: personagens salvos e links compartilhados continuam valendo.",
      "A lista de visuais de outros servidores caiu de 1.318 para 1.293. Dezenove saíram de lá porque agora dá para conseguir a peça jogando aqui — são justamente as que entraram no catálogo normal. As outras seis o jogo passou a nomear, mas sem trazer a arte junto: o nome existe e o desenho não, então não há o que mostrar.",
    ],
  },
  {
    version: "0.21.0",
    date: "2026-12-03",
    changes: [
      "Dá para escolher a cor dos olhos do personagem, do mesmo jeito que já dava para escolher o tom de pele. A linha nova fica embaixo de \"Tom de pele\": tem os olhos originais, cinco cores prontas (azul, castanho, âmbar, vermelho e violeta) e o quadradinho colorido, que abre o seletor para qualquer cor.",
      "Como o tom de pele, isto é coisa nossa, não do jogo: o Ragnarok não tem escolha de cor dos olhos, e o seu personagem não vai aparecer assim lá dentro. A cor viaja no link compartilhado e fica salva no personagem, junto com o resto do visual.",
      "Vale saber o tamanho da coisa: cada olho é UM pixel no sprite. A mudança é real, mas é pequena — para enxergar direito, abra o sprite completo (a setinha no canto da prévia) e aumente o zoom. Ela aparece nas poses em que o personagem olha para a frente: parado, andando e sentado.",
      "Alguns estilos de cabelo não mostram a cor: nesses, o sprite desenha os olhos só em preto, e não há pixel colorido para trocar. Quando você escolhe um deles, o próprio painel avisa. A cor continua guardada e volta a aparecer nos outros estilos. Doram também não tem — os sprites de Doram nunca desenham esse pixel.",
    ],
  },
  {
    version: "0.20.1",
    date: "2026-11-27",
    changes: [
      "Dois visuais que faltavam no catálogo entraram: a Valsa da Primavera, de Baixo, e o Parafuso de Corda, de Capa. Os dois estavam sendo descartados por engano, porque a checagem que tira do catálogo os visuais que não desenham nada só olhava o personagem de frente, parado, sentado ou morto — e nenhum dos dois aparece aí.",
      "A Valsa da Primavera só aparece quando o personagem anda, e é assim no jogo: as flores e as notas musicais brotam dos pés a cada passo. Escolha \"Andar\" em Ação para ver. Já o Parafuso de Corda fica nas costas, como toda Capa, e de frente o corpo tampa — gire o personagem com as setas ao lado da prévia.",
    ],
  },
  {
    version: "0.20.0",
    date: "2026-11-24",
    changes: [
      "A lista de visuais de outros servidores mais que dobrou: de 514 para 1.318. São 804 visuais que a extração dos clientes já tinha encontrado e que não estavam chegando até aqui. Para ver, abra os Filtros e marque \"Visuais de outros servidores\" — o catálogo normal, o que dá para conseguir jogando, continua igual.",
      "São 740 de cabeça (Topo, Meio ou Baixo) e 64 de Capa. 792 deles aparecem com nome — 543 em inglês, e os outros no idioma do servidor que nomeia a peça. Os 12 que nenhum cliente nomeia aparecem com o nome do arquivo, marcado como tal.",
      "Os botões por servidor continuam valendo: cada visual aparece em todos os servidores que o têm. 17 dos novos não aparecem em nenhum botão e trazem só \"Outro servidor\" — nenhum outro servidor oficial tem essas peças.",
      "Todos os 804 desenham no personagem. As capas novas, como qualquer capa, ficam nas costas: de frente o corpo tampa elas, então use as setas ao lado da prévia para girar o personagem e ver.",
    ],
  },
  {
    version: "0.19.1",
    date: "2026-11-23",
    changes: [
      "O catálogo ganhou 17 visuais novos da última atualização do jogo: seis de Topo (Mitra da Guardiã, Chapéu da Banda Fantasma, Auréola Benevolente, Homem de Neve, Mini-Nabi IA e Chapéu Multiclasse Azul), seis de Meio (Pinguim-Imperador e os cinco Mini — Agnes, Debris, Elena, Elumina e Eisen), dois de Baixo (Estola das Divindades e Patrono Celeste) e três de Capa (Sacola Roubada do Antonio, Sino Espalhafatoso Azul e Magnus Dominus).",
      "Sete visuais apareceram com o nome que o jogo usa hoje: Gorro de Coelho de Inverno agora é Gorro de Eclipse, Elmo do Rei do Norte é Lobo Vagante Elmo, Capa Vermelha de Gatinho é Sobrepeliz Felina Vermelha, Castiçal de Pajem é Castiçal Floral, Asas Encantadas de Rudra é Asas Esvoaçantes de Rudra, Mochila Gigante de Angeling é Angeling Gigante, e Brilho da Lua Minguante ganhou o \"[Visual]\" na frente. É só o nome: o visual continua o mesmo, e seus personagens salvos e links compartilhados não mudam.",
      "O [Visual] Elmo do Rei do Norte agora ocupa só o Topo — o jogo passou a dizer Topo, e não mais Topo e Meio como no mês passado.",
      "Duas Pedras Gráficas novas, as Pedras de Pegada ROStars e Estrela Azul, as duas de Capa. Como as outras pegadas, elas aparecem no chão enquanto o personagem anda; o desenho das duas ainda não foi extraído do jogo, então por enquanto não dá para mostrar.",
      "Três visuais que estavam na lista de outros servidores agora existem aqui e passaram para o catálogo normal: Chapéu Multiclasse Azul, Pinguim-Imperador e Magnus Dominus. E 47 visuais de outros servidores foram para a posição certa — quase todos cabelos e echarpes que estavam listados como Topo e são de Baixo.",
      "Nenhum visual saiu do catálogo. Classes, cabelos e os nomes dos ovos de pet seguem iguais.",
    ],
  },
  {
    version: "0.19.0",
    date: "2026-11-20",
    changes: [
      "O catálogo agora pode mostrar 517 visuais que existem em outros servidores oficiais do Ragnarok: iRO, jRO, kRO, kRO Zero, thRO, twRO e twRO Zero. Eles vêm desligados — para ver, abra os Filtros e marque \"Visuais de outros servidores\".",
      "Dá para vestir e ver esses visuais no personagem, mas não dá para consegui-los jogando aqui. Por isso cada um deles mostra de qual servidor veio, e não tem busca no mercado: o mercado é do LATAM, que é justamente onde a peça não existe.",
      "Com o filtro ligado aparecem botões por servidor, para ver só o que um deles tem. A maior parte (397 dos 517) está em mais de um servidor ao mesmo tempo, e nesse caso aparece em todos.",
      "Os nomes saem em português ou inglês sempre que algum desses clientes nomeia a peça — 328 dos 517 já aparecem em inglês. E o número ao lado do nome é o número de verdade do item: tocar nele abre a página no Divine-Pride, e buscar por ele no campo de busca encontra o visual.",
      "Correção: depois de uma atualização, o site podia continuar mostrando a versão anterior por até uma hora. Agora a versão nova aparece assim que a página é recarregada.",
    ],
    credit: "Obrigado a PazzoLino, que sugeriu mostrar os visuais dos outros servidores.",
  },
  {
    version: "0.18.0",
    date: "2026-11-13",
    changes: [
      "22 visuais que soltam efeito gráfico agora mostram esse efeito, tanto na prévia quanto no mapa. Entre eles estão o Escudo Poenitentia, o Brasão de Midgard, as Pétalas de Rosa, o Manto do Senhor das Trevas, as Asas Carnavalescas e a Tiara da Nevasca. A peça continua sendo desenhada normalmente — o efeito entra por cima dela.",
      "Cinco desses visuais nem apareciam no catálogo, porque são só o efeito e não têm peça para vestir: Aura de Betelgeuse, Holograma Futurista, Mini Geada, Balões de Poring e Cerração. Agora estão na lista e podem ser escolhidos como qualquer outro visual.",
    ],
  },
  {
    version: "0.17.5",
    date: "2026-11-10",
    changes: [
      "O catálogo ganhou seis visuais novos: Véu de Friederike, de Topo; Elmo do Rei do Norte, que ocupa Topo e Meio ao mesmo tempo; Cabelo de Leon, Cabelo de Juncea e Cabelo de Aurelie, de Baixo; e Asas de Juncea, de Capa.",
      "Nenhum visual saiu do catálogo e nenhum trocou de nome ou de lugar. Classes, cabelos, as 29 Pedras Gráficas e os nomes dos ovos de pet seguem iguais.",
    ],
  },
  {
    version: "0.17.4",
    date: "2026-10-29",
    changes: [
      "O catálogo ganhou 21 visuais novos. Entre eles: Poring OVNI e Capuz de Sapo, de Topo; Corvo e Olho do Necromante, de Meio; Manto da Nobreza e Espíritos Felinos, de Baixo; Asas de Monarca Azul e Sexto Sentido Satânico, de Capa — e os disfarces de Rgan e de Nevento, que ocupam Meio e Baixo ao mesmo tempo.",
      "Cinco visuais apareceram com o nome que o jogo usa hoje: Pergaminho Místico agora é Pergaminho Ninja, Chapéu da Guarda Doram é Boina Felina Preta, Batata-doce na Boca é Batata Quente, Chapéu de Sorveja é Copo de Cerveja e Boina Militar é Boina Militar Azul. É só o nome: o visual continua o mesmo, e seus personagens salvos e links compartilhados não mudam.",
      "Nenhum visual saiu do catálogo. Classes, cabelos, as 29 Pedras Gráficas e os nomes dos ovos de pet seguem iguais.",
    ],
  },
  {
    version: "0.17.3",
    date: "2026-10-27",
    changes: [
      "A Pedra Gráfica: Raios Vermelhos agora passa na frente do personagem, envolvendo o corpo, em vez de ficar escondida atrás dele. A diferença é enorme em quem ocupa muito espaço na tela: no Mecânico com o MECHA, a montaria tapava quase todo o efeito.",
      "É assim que o jogo desenha: esse tipo de efeito fica preso ao corpo e aparece por cima. A Pedra Gráfica: Espaço Digital, que o jogo manda para trás do personagem, continua atrás — e as auras e pétalas também, exatamente como antes. Vale na prévia, na tela cheia, na janelinha e na visão de mapa.",
    ],
  },
  {
    version: "0.17.2",
    date: "2026-10-27",
    changes: [
      "A Pedra Gráfica: Raios Vermelhos voltou para o lugar. Ela aparecia bem acima do sprite, flutuando sozinha sobre a cabeça, em vez de envolver o corpo do personagem.",
      "Eram duas alturas somadas onde o jogo usa uma só: a pedra pede para subir até a cabeça e também traz um deslocamento próprio, e o jogo, quando o deslocamento existe, segue só ele. Agora seguimos igual — na prévia, na tela cheia, na janelinha e na visão de mapa, em qualquer classe, gênero ou montaria.",
    ],
  },
  {
    version: "0.17.1",
    date: "2026-10-15",
    changes: [
      "O catálogo ganhou dois visuais: Véu da Llorona, de Topo, e Batata-doce na Boca, de Baixo.",
    ],
  },
  {
    version: "0.17.0",
    date: "2026-10-12",
    changes: [
      "Agora dá para voar com Mestre Taekwon, Mestre Estelar e Sky Emperor! O botão “Voo”, ao lado de “Montaria”, mostra o sprite da União Solar, Lunar e Estelar na prévia, nas ações, no download e na visão de mapa.",
      "O voo fica salvo com cada personagem e acompanha o link de compartilhamento. Ligar a montaria desliga o voo, e vice-versa.",
    ],
    credit: "Zant-",
  },
  {
    version: "0.16.4",
    date: "2026-10-02",
    changes: [
      "A ordem dos visuais na prévia foi corrigida: asas e capas agora cobrem cachecóis quando o personagem está de costas, conforme as camadas do jogo.",
      "Acessórios que devem aparecer sobre a montaria também voltaram a respeitar a ordem do jogo.",
    ],
  },
  {
    version: "0.16.3",
    date: "2026-09-30",
    changes: [
      "O catálogo ganhou 22 visuais, incluindo peças de Halloween, acessórios clássicos e novas capas.",
      "Nomes e posições de alguns visuais foram atualizados conforme o jogo. A pedra Pegadas do Banguela voltou ao catálogo.",
    ],
  },
  {
    version: "0.16.2",
    date: "2026-09-22",
    changes: [
      "Catálogo atualizado com os novos visuais do evento Baby Shark: cabeça, capuzes, Mini Baby Shark e mochilas da família Tubarão.",
      "Também entraram cinco outros visuais recentes do jogo.",
    ],
    credit: "Leite Murphy",
  },
  {
    version: "0.16.1",
    date: "2026-09-16",
    changes: [
      "O serviço de mercado que alimentava os filtros e os preços saiu do ar. Por isso os filtros “Já visto no mercado” e “À venda agora” e os preços da visão em lista foram removidos — a lista continua lá, com nome, ID e posição.",
      "O carrinho voltou a buscar o visual no mercado oficial (ro.gnjoylatam.com), no servidor escolhido na Lista de desejos.",
    ],
  },
  {
    version: "0.16.0",
    date: "2026-09-15",
    changes: [
      "Chegou o MECHA alternativo: Mecânico e Engenheiro ganharam uma terceira opção de montaria, a armadura que se veste no corpo em vez do robô. Ligue a Montaria e escolha entre Rédeas, MECHA e MECHA alternativo — ele aparece na prévia, nos ícones de ação, no download e na visão de mapa.",
      "Os botões de Ação ficaram um pouco mais baixos. Com a montaria ligada, o painel da prévia rolava em telas de 1080p com a escala do Windows em 125%; agora tudo cabe sem rolar.",
    ],
  },
  {
    version: "0.15.2",
    date: "2026-09-15",
    changes: [
      "Catálogo atualizado com a versão mais recente do jogo. Entraram três visuais novos: os Cetros do Mau-Olhado e o Poring Enfermeiro, de Meio, e a Pipoqueira Ornamental, de Capa.",
      "Alguns nomes foram corrigidos, acompanhando o jogo: a Naga Tailandesa agora se chama Naga de Ayothaya, e a Mochila do Doram Aventureiro, as Asas Amaldiçoadas de Valquíria e a Fênix Gloriosa ganharam o \"[Visual]\" no nome, como os demais.",
    ],
  },
  {
    version: "0.15.1",
    date: "2026-09-13",
    changes: [
      "A Cesta de Pitaya Vermelha voltou a ser vermelha no personagem — ela aparecia com a cesta verde em quase todas as classes.",
      "Pelo mesmo motivo, a Prancha de Surf Azul mostrava a Prancha de Surf Poring em algumas classes femininas. Também corrigido.",
      "A Máscara do Alquimista aparecia duas vezes no catálogo, e uma delas ocupava também o Topo. Ficou só a certa, que ocupa Meio e Baixo.",
    ],
    credit: "Obrigado a Tasso, que reportou a Máscara do Alquimista.",
  },
  {
    version: "0.15.0",
    date: "2026-09-09",
    changes: [
      "As auras, brilhos e efeitos agora aparecem na prévia do personagem, não só na visão de mapa. Equipe um visual de efeito ou uma pedra gráfica e ele é desenhado ali mesmo, atrás do personagem, do jeito que o jogo desenha: aos pés, no tamanho certo em relação ao boneco.",
      "Vale para os três lugares em que o personagem aparece — o quadro da prévia, a tela cheia e a janelinha destacável. O botão de pausar segura o efeito junto com o personagem, e girar o corpo ou a cabeça, trocar de ação e usar a lupa continuam funcionando igual.",
      "A Miniatura encolhe o personagem pela metade na prévia também, com os pés no mesmo lugar do chão.",
      "As pegadas continuam só no mapa: o jogo as carimba no chão a cada passo, e na prévia o personagem não anda.",
      "A tela cheia passou a enquadrar o personagem pelos pés em vez de centralizá-lo, então ele para de dar aquele pulinho a cada giro. O download da imagem continua saindo recortado justo, sem sobra em volta.",
      "Sumiu o ícone de mapinha que ficava do lado dos visuais de efeito e das pedras, junto com o balãozinho dele, e o \"?\" do catálogo que explicava que efeito não aparecia na prévia. Os três existiam para avisar de uma coisa que não é mais verdade. No lugar do ícone ficou uma palavra, e só onde ainda há o que avisar: \"pegada\" nas que só aparecem andando pelo mapa, e \"sem prévia\" nas que ninguém consegue desenhar.",
      "A tela cheia agora só aparece depois de saber o tamanho que vai ter. Antes ela abria na hora e ficava um instante toda amassada, com as setas e os botões empilhados em cima uns dos outros.",
      "Na tela cheia, o efeito agora ocupa o quadro inteiro, inclusive atrás das setas e dos botões — ele não faz parte do desenho do personagem e não tem por que ser cortado na borda dele.",
      "E tem um controle de zoom no canto de baixo à direita: − , a porcentagem, +. A porcentagem também serve de botão para voltar ao tamanho normal. O zoom aumenta e diminui o personagem e o efeito juntos, então dá para afastar e ver o efeito inteiro quando ele é maior que o quadro.",
      "A lupa saiu de cena. Ela era um círculo que seguia o mouse mostrando um pedacinho ampliado; o controle de zoom faz a mesma coisa com a imagem inteira, então ter as duas era ter duas respostas para “quero ver de perto”.",
      "E a janelinha destacável agora estica livre: largura e altura de forma independente, cada uma para onde você arrastar. Antes ela mantinha a proporção e o canto fugia do mouse. O personagem continua na proporção certa de qualquer jeito — quem muda o tamanho dele é o zoom, não a janela.",
      "A barrinha do efeito não encolhe mais o quadro do personagem para caber: agora o painel rola, e o personagem fica do tamanho que sempre foi.",
      "Com a prévia pausada, quem tem efeito equipado ganha uma segunda barrinha, a “Efeito”. São duas animações diferentes tocando ao mesmo tempo — a do personagem e a do efeito — e pausar precisa segurar cada uma no lugar por conta própria. A barra do efeito abre já no ponto em que ele estava quando você pausou.",
      "Quem não tem nenhum efeito equipado não baixa nada a mais: a parte 3D só é carregada quando há realmente um efeito para mostrar.",
    ],
  },
  {
    version: "0.14.0",
    date: "2026-09-09",
    changes: [
      "Chegaram as Pedras Gráficas — as 29 pedras de encanto visual da Loja Fashion de Malangdo, das auras e brilhos às pegadas. Elas aparecem no catálogo junto com os visuais e são escolhidas como qualquer outro item.",
      "Cada pedra tem uma linha própria embaixo do visual, em cada posição, porque é isso que ela é no jogo: um encanto que vai DENTRO do visual, não no lugar dele. Dá para ter um Topo equipado e uma pedra de Topo dentro dele ao mesmo tempo, e tirar um sem tirar o outro.",
      "Toda pedra só entra em uma posição, e o próprio jogo escreve isso no nome dela (“Pedra Gráfica: Camélia (Topo)”). Clicando na linha de pedra vazia de uma posição, o catálogo já mostra só as que cabem ali. As pegadas são todas de Capa.",
      "Filtro novo de Tipo, ao lado dos de Posição: “Visuais”, “Pedras gráficas”, ou os dois juntos — que é como vêm por padrão, para dar de achar as pedras sem saber que elas existiam.",
      "As pedras entram no link de compartilhamento junto com os visuais, sem deixá-lo maior, e links antigos continuam abrindo igual. Entram também na lista de desejos, logo abaixo do visual em que vão, cada uma com seu link para o Divine-Pride e para o mercado.",
      "Na visão de mapa, 22 das 29 já aparecem. O efeito de uma pedra nunca sai na prévia 2D: quem desenha é o sistema de efeitos do jogo, não o desenho do personagem.",
      "As seis pegadas aparecem do jeito certo: o jogo não as gruda no personagem, ele carimba uma marca no chão a cada passo e deixa ela para trás. É assim que saem aqui — a marca fica onde o pé pisou, deitada no chão, virada para o lado em que você anda, e some sozinha.",
      "A Miniatura encolhe o personagem pela metade, e os Raios Vermelhos e o Espaço Digital ganharam o desenho deles. Esses três o jogo desenha por conta própria, sem arquivo de efeito — os números saíram das tabelas do próprio cliente, não de chute.",
      "As sete que faltam (Raios Azuis, Aura Verde, Aura Azul, Sombra, Bolha Rosa, Palidez e Ventania) ficam sem prévia, e agora está escrito “sem prévia” no quadrinho delas. São efeitos que vêm dentro do próprio programa do jogo, sem arquivo nenhum para tirar de lá. Continuam na lista, com nome e preço, porque continuam existindo no jogo.",
      "De quebra, duas correções que valem para TODOS os efeitos do mapa, não só para as pedras: as cores voltaram ao lugar (cada camada de um efeito traz a própria cor e o simulador estava ignorando ela — por isso o Espírito de Influência saía sem o vermelho e a Camélia sem o rosa), e sumiram as manchas retangulares que apareciam em volta de alguns efeitos, como se o desenho tivesse uma moldura invisível.",
    ],
    credit: "Obrigado a d.machaado, que reportou as pedras gráficas — inclusive o tamanho e a cor das pegadas.",
  },
  {
    version: "0.13.2",
    date: "2026-09-01",
    changes: [
      "Catálogo atualizado com a versão mais recente do jogo. Entrou um visual novo: as Asas Colossais, de Capa.",
      "Dois visuais trocaram de posição, acompanhando o jogo: o Bebum saiu de Meio para Baixo, e o Gioia Dorminhoco saiu de Baixo para Meio. Nada mais mudou — nenhum visual saiu da lista e nenhum nome foi corrigido.",
    ],
  },
  {
    version: "0.13.1",
    date: "2026-08-30",
    changes: [
      "Três visuais de Capa apareciam como uma Mochila da Aventura nas costas do personagem, em vez do desenho deles: Cetro da Realeza, Foice Maligna e Asas de Sakura. Agora aparecem certos, em qualquer classe.",
      "O motivo era do lado do jogo: cada visual de Capa tem um desenho para cada classe, e o jogo monta esses arquivos copiando os de um visual que já existe — no caso, o da Mochila da Aventura. Nesses três, algumas cópias ficaram para trás sem serem trocadas pelo desenho novo. O jogo ignora as sobras; quem desenha os personagens aqui é que estava pegando as sobras em vez do desenho certo.",
      "A Aura Nevada aparecia duas vezes na lista, e uma delas não mostrava nada na prévia. Ficou só a certa — a que aparece no simulador de mapas, que é onde esse tipo de aura é desenhado.",
    ],
  },
  {
    version: "0.13.0",
    date: "2026-08-29",
    changes: [
      "A prévia ampliada agora pode sair para uma janela flutuante, que fica por cima do site sem prender o resto. No botão de destacar, ao lado do de baixar, a tela para de escurecer e o resto do site volta a funcionar por baixo: dá para trocar de visual e ver o resultado com zoom na hora, sem abrir e fechar a cada peça. A janela se arrasta pela barrinha do topo e se redimensiona pelo canto de baixo, do tamanho que você quiser — inclusive maior que a prévia em tela cheia, se for para olhar de perto.",
      "O catálogo passou a andar com as setas do teclado. Clique em um visual e depois use as setas: na grade valem as quatro (esquerda e direita andam um item, cima e baixo pulam uma linha inteira); na lista, cima e baixo. Cada seta já veste o visual em que ela para, então dá para percorrer a lista inteira sem tirar a mão do teclado. Enquanto você estiver digitando na busca, as setas continuam sendo suas.",
      "As duas coisas juntas são o que dá: destaque a prévia, segure a seta e veja um visual atrás do outro, ampliados, sem clicar mais nada.",
      "Novo filtro: “Só visuais de uma posição”, embaixo dos botões de posição. Alguns visuais ocupam duas posições ao mesmo tempo — um conjunto de Topo + Meio, por exemplo — e equipar um deles tira o que estiver nas outras. Marcando a caixa, eles somem da lista e sobra só o que você combina livremente.",
    ],
    credit:
      "Obrigado a Pazzolino, que sugeriu a janela flutuante e a navegação pelas setas.",
  },
  {
    version: "0.12.1",
    date: "2026-08-23",
    changes: [
      "O visual Katanas do Mestre Tengu voltou ao catálogo. Ele tinha sumido na atualização de 18 de agosto: o jogo apagou o nome e a descrição desse item, mas manteve o desenho — e uma lista que se monta pelos nomes não tem como mostrar um item sem nome.",
      "O nome e a descrição que ele tinha até 23 de julho ficaram guardados aqui, e valem só enquanto o jogo não os devolve. No dia em que devolver — com esse nome ou com outro —, é o do jogo que aparece.",
    ],
  },
  {
    version: "0.12.0",
    date: "2026-08-22",
    changes: [
      "Novo: tom de pele. Antes de mais nada, isto é uma adição feita por fãs — o Ragnarok não tem essa opção. Não existe escolha de tom de pele no jogo, e nenhum sprite oficial vem em mais de um tom: as cores são geradas aqui, a partir da paleta de cada sprite. Dá para ver como ficaria, mas o seu personagem no jogo continua com a pele de sempre.",
      "São quatro tons prontos mais um seletor de cor livre, no painel Personagem, logo abaixo da cor da roupa. A escolha vai junto no link que você compartilha e fica salva no personagem, como todo o resto. Um detalhe: várias cores de roupa do jogo tingem a pele junto com a roupa — escolhendo um tom, quem manda passa a ser o tom. Ainda não funciona para Doram.",
      "A lista de classes agora tem busca: abra o seletor e comece a digitar. Acentos não atrapalham (“runico” acha o Cavaleiro Rúnico), o número da classe também serve, e sobrando uma só o Enter escolhe.",
      "Nas classes que só existem em um gênero — Bardo, Odalisca, Menestrel, Cigana, Trovador, Musa, Kagerou, Oboro e companhia — o seletor de gênero saiu de cena em vez de aparecer com metade desabilitada. O gênero certo já vem escolhido.",
      "O Mestre Estelar e o Ceifador de Almas ganharam a montaria que faltava: os dois montam o Haetae, o leão mítico.",
      "O painel Personagem ficou mais enxuto e sobrou espaço para mais linhas de estilos de cabelo, sem precisar rolar a lista. As explicações do “?” também pararam de sair cortadas na borda do painel.",
    ],
  },
  {
    version: "0.11.4",
    date: "2026-08-21",
    changes: [
      "O visual Fúria dos Shuras entrou no catálogo. Ele faltava porque o jogo desenha esse item de um jeito diferente dos outros: a peça em si é invisível, e o que você vê são as ondas de energia vermelha, animadas à parte. Agora elas aparecem também na prévia daqui.",
    ],
    credit: "Obrigado a Ronjero, que reportou a falta do visual.",
  },
  {
    version: "0.11.3",
    date: "2026-08-18",
    changes: [
      "Catálogo atualizado com a versão do jogo de 18 de agosto. Entraram sete visuais novos — entre eles o Ramo de Cerejeira, a Coroa de Mil Rosas e as Asas de Cupido Rosa — e nove tiveram o nome corrigido para o que o jogo mostra hoje: o Chapéu Floral de Druida, por exemplo, agora é Chapéu Floral de Bruxa.",
      "313 visuais antigos saíram da lista. Não é falha daqui: essa atualização removeu esses itens do jogo, e o que não existe mais no cliente também não aparece mais no catálogo.",
      "O ovo do Cavaleiro do Abismo passou a se chamar Ovo de Cavaleiro do Abismo, como está no jogo.",
    ],
  },
  {
    version: "0.11.2",
    date: "2026-08-16",
    changes: [
      "“Reportar” e “Acompanhar”, no topo da página, agora levam ao novo rastreador de issues das ferramentas do RO LATAM, já filtrado neste projeto. No lugar do formulário e da planilha, você envia o pedido por ali e acompanha o andamento dele na mesma tela — do que ainda não foi visto até o que já está resolvido. O que já tinha sido reportado antes foi migrado para lá.",
    ],
  },
  {
    version: "0.11.1",
    date: "2026-08-11",
    changes: [
      "Os nomes, as posições e as cores de tudo o que aparece aqui — visuais, classes e cabelos — passaram a vir de uma fonte só, a mesma que desenha os personagens na tela. Nada muda no que você vê hoje: é o catálogo ficando em dia mais rápido a cada atualização do jogo.",
    ],
  },
  {
    version: "0.11.0",
    date: "2026-08-10",
    changes: [
      "As classes de 3ª agora podem vestir a roupa alternativa, aquela segunda versão do traje que existe no jogo. O botão “Estilo da roupa” fica ao lado do Gênero, nas classes que têm uma: as treze de 3ª, mais Cardeal, Inquisidor e Magus. As cores mudam junto com o estilo — cada traje tem a sua paleta, e os três de 4ª só vêm nas cores originais mesmo.",
      "Novo botão de limpar ao lado dos números dos personagens: tira tudo o que você escolheu de uma vez (classe, gênero, cabelo, cores, visuais, montaria e mascote) e devolve o espaço em branco. Ele fica apagado quando não há nada para limpar.",
      "As Asas Esvoaçantes de Arcanjo estavam desenhadas fora do lugar no personagem. Já foi corrigido.",
      "O rodapé encolheu quase pela metade: letra menor, duas linhas no lugar de três e só os links que alguém realmente usa. Sobrou mais altura para o personagem e para a lista de visuais.",
      "Dados atualizados com a última versão do jogo: a Mochila de Hatii entrou na lista, e os dois Gorros de Carneirinho agora aparecem também nos filtros de Meio e Baixo, que é onde eles equipam de verdade.",
    ],
    // Uma única string literal: o post-novidades.mjs lê o primeiro literal do
    // campo, então uma concatenação com "+" perderia o resto dos créditos.
    credit: "Obrigado a Kurohitsugi e V, que reportaram as Asas Esvoaçantes de Arcanjo fora de posição; a Gabmid, que pediu o botão de limpar; e a rflazv, que lembrou das roupas alternativas.",
  },
  {
    version: "0.10.0",
    date: "2026-08-10",
    changes: [
      "O catálogo agora sabe o que dá para comprar. Em Filtros você escolhe ver só os visuais que já apareceram no mercado alguma vez, ou só os que estão à venda neste momento. Passe o mouse por cada opção para ver a diferença entre as duas.",
      "Nova visão em lista (o botão ao lado da contagem): cada visual em uma linha, com o nome inteiro, a posição e o preço — por quanto está saindo e em quantas lojas, ou a média do que já foi vendido quando ninguém está vendendo agora. Clique em qualquer parte da linha para provar o visual.",
      "O ID de cada visual virou link para o Divine-Pride, e o carrinho leva direto para a página do item no nosso mercado (mercado.latam-tools.com.br), pelo ID. Antes o carrinho caía numa busca por nome no site oficial, que errava sempre que os nomes não batiam.",
      "Os filtros de posição (Topo, Meio, Baixo, Capa) saíram da linha de botões e foram para dentro do Filtros, junto com a escolha de servidor — sobrou mais espaço para a lista de visuais.",
      "Nome comprido cortado na lista? Passe o mouse para ler ele inteiro.",
    ],
  },
  {
    version: "0.9.8",
    date: "2026-07-30",
    changes: [
      "Dois visuais que sumiram da lista voltaram: o Tao Gunka Flutuante e o Escudo Petulante. Eles equipam na Capa, mas o desenho deles é do tipo que o jogo usa nos chapéus — o simulador pedia do jeito errado e não vinha nada, então achávamos que eram efeitos e tiramos da lista.",
      "O Buquê Gigantesco agora mostra o buquê de verdade: no lugar dele aparecia a Máscara do Fantasma da Ópera, por causa da mesma confusão de desenhos.",
    ],
  },
  {
    version: "0.9.7",
    date: "2026-07-24",
    changes: [
      "As classes expandidas de 4ª agora aparecem com o nome em português: Mestre Celestial, Asceta das Almas, Guerrilheiro e Hiperaprendiz — no lugar dos nomes em inglês que estavam ali de reserva. Shinkiro e Shiranui continuam com o nome original, como no jogo.",
      "Mais um visual na lista: os Cabelos de Betelgeuse já dá pra provar no simulador.",
    ],
  },
  {
    version: "0.9.6",
    date: "2026-07-23",
    changes: [
      "Nova classe: a Animista, a 4ª classe dos Dorams, já aparece no seletor — com troca de cor de roupa e a montaria de Rédeas, como no jogo.",
      "Novos visuais na lista! Os itens que chegaram na última atualização do jogo — como os Óculos Alados, o Leque de Veraneio, o Elmo de Detardeurus, o Capuz de Drops e a Peruca de Petal — já dá pra provar no simulador.",
      "As classes expandidas de 4ª (Sky Emperor, Hyper Novice e companhia) agora mostram o ícone oficial de cada uma no seletor, no lugar do bonequinho que aparecia antes.",
      "Os estilos de cabelo mais novos (do 33 ao 42) agora aceitam todas as cores de tintura, e não só a cor padrão.",
    ],
  },
  {
    version: "0.9.5",
    date: "2026-07-18",
    changes: [
      "A lupa da tela cheia ficou com o dobro do tamanho e uma ampliação mais suave — dá pra ver uma parte bem maior do personagem de uma vez, sem aquele efeito exagerado de perto demais.",
    ],
  },
  {
    version: "0.9.4",
    date: "2026-07-18",
    changes: [
      "Cada ação agora mostra o nome embaixo do bonequinho — não precisa mais passar o mouse pra descobrir qual é qual.",
      "Arrumamos a lista de estilos de cabelo em telas baixas: os cabelos ficavam um por cima do outro e invadiam as cores logo abaixo. Agora a lista encolhe até um tamanho mínimo e, se ainda faltar espaço, o painel inteiro rola.",
    ],
  },
  {
    version: "0.9.3",
    date: "2026-07-12",
    changes: [
      "Mais visuais na lista! Vários itens que o jogo esqueceu de marcar como visual — e por isso não apareciam no simulador — voltaram ao catálogo, como o Quepe do Capitão, o Chapéu de Praia, a Tiara de Randgris e muitos outros.",
    ],
    credit:
      "Obrigado Shummuy, que reportou o [Visual] Quepe do Capitão faltando na lista.",
  },
  {
    version: "0.9.2",
    date: "2026-07-07",
    changes: [
      "Novos visuais na lista! Os itens que chegaram na última atualização do jogo — como o Boneco de Betelgeuse, os Cabelos de Freya, as Asas de Letícia, as Asas Caídas de Freya e as novas Piscadelas — já aparecem no simulador.",
      "Faxina na lista: tiramos alguns visuais que não apareciam no personagem, pra o catálogo mostrar só o que dá pra ver de verdade.",
    ],
  },
  {
    version: "0.9.1",
    date: "2026-06-30",
    changes: [
      "As setas de girar agora aparecem também na tela cheia do personagem — dá pra rodar o corpo e a cabeça sem fechar o zoom.",
    ],
  },
  {
    version: "0.9.0",
    date: "2026-06-30",
    changes: [
      "Os mapas ganharam vida! Agora cada um toca a própria música e mostra os efeitos do cenário como no jogo — tochas acesas, vaga-lumes, bolhas embaixo d'água, fumaça e a névoa de cada lugar.",
      "O mapa que você está explorando agora faz parte do link: compartilhe ou salve o endereço e ele abre direto naquele mapa.",
    ],
  },
  {
    version: "0.8.0",
    date: "2026-06-28",
    changes: [
      "Explore qualquer mapa! A exploração não fica mais presa ao campo de treinamento: um seletor com busca (no canto da tela) lista todos os mapas de Ragnarok — escolha qualquer um e caminhe por ele com seu personagem e sua mascote.",
    ],
  },
  {
    version: "0.7.0",
    date: "2026-06-27",
    changes: [
      "Mascotes no modo mapa! O novo botão “Mascotes” (abaixo da Montaria) abre uma grade com todos os bichinhos de estimação — escolha um e ele aparece ao seu lado e te acompanha andando pelo mapa, como no jogo.",
      "A mascote escolhida fica salva no personagem e vai junto no link de compartilhamento; o ovo dela também aparece na sua Lista de desejos.",
    ],
  },
  {
    version: "0.6.0",
    date: "2026-06-27",
    changes: [
      "Novas classes na lista! As classes expandidas de 4ª — Sky Emperor, Soul Ascetic, Shinkiro, Shiranui, Night Watch e Hyper Novice — já aparecem no seletor, com troca de cor de roupa e o botão de montaria.",
      "Como o LATAM ainda não tem o nome em pt-BR dessas classes, usamos os nomes do iRO (em inglês) por enquanto — serão atualizados assim que saírem por aqui.",
    ],
  },
  {
    version: "0.5.0",
    date: "2026-06-20",
    changes: [
      "Visuais de efeito (auras, pétalas, holofotes, círculos mágicos e afins) voltaram à lista! O personagem não consegue desenhá-los na pré-visualização 2D, então agora eles aparecem ao seu redor no modo mapa (3D). Um ícone de mapa nos espaços equipados marca os visuais que só aparecem por lá.",
    ],
  },
  {
    version: "0.4.0",
    date: "2026-06-19",
    changes: [
      "Novo modo jogável (beta)! Um botão de mapa na pré-visualização leva seu personagem para andar pelo mapa tra_fild em 3D: clique para se mover, gire e dê zoom na câmera. A mesma sprite do simulador, agora caminhando pelo mapa.",
      "Personagens salvos: 6 espaços acima da lista de classes guardam seus visuais montados. Troque com um clique ou Alt+número — cada espaço salva sozinho conforme você monta o visual.",
    ],
  },
  {
    version: "0.3.0",
    date: "2026-06-18",
    changes: [
      "Agora dá para montar! Um botão “Montaria” abaixo da “Ação” coloca o personagem na montaria. Toda classe tem a Rédeas (montaria universal), e classes com montaria própria — Peco Peco, Dragão, Grifo, Worg, MECHA e mais — deixam você escolher entre as duas.",
    ],
  },
  {
    version: "0.2.1",
    date: "2026-06-17",
    changes: [
      "Visuais com animação própria (como as Asas Áureas de Arcanjo e acessórios animados) agora exibem a própria animação ao pausar ou avançar quadro a quadro nas poses Parado e Sentado — antes a cabeça girava no lugar da animação do visual.",
    ],
  },
  {
    version: "0.2.0",
    date: "2026-06-16",
    changes: [
      "Vários visuais que não apareciam no personagem agora são exibidos corretamente (Chapéu de Peru, Kafra Bianca, Cartola da Guarda Real, Asa Mecânica, Brasão de Midgard, Véu Obscuro e muitos outros).",
      "Área de pré-visualização maior: visuais altos e largos (Balão de MVP, Planeta Terra, Deviruchi Inflável, Muralha…) não ficam mais cortados.",
      "Visuais 3D e efeitos (auras, brilhos, climas e afins), que o simulador não consegue exibir em 2D, foram retirados da lista — com um botão “?” explicando o porquê.",
      "Miniaturas que faltavam na lista (Tiaras de Laço, Chapéu Pré-Escolar) voltaram a aparecer.",
    ],
    credit:
      "Obrigado a kharuuldan, que testou o simulador a fundo e reportou os problemas que motivaram esta atualização.",
  },
  {
    version: "0.1.0",
    date: "2026-06-12",
    changes: ["Lançamento inicial do simulador de visuais do Ragnarok Online LATAM."],
  },
];

export const APP_VERSION = CHANGELOG[0].version;
