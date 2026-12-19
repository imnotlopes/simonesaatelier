import { paginaDoQuestionario, type Campo, type Opcao, type Pergunta, type Questionario } from '../lib/questionario'

/**
 * OS TRÊS QUESTIONÁRIOS QUE A SIMONE MANDA PARA AS CLIENTES.
 * ==========================================================
 *
 * As perguntas e as opções são as que ela escreveu. Para mudar um texto, é
 * aqui: a tela, o resumo, o painel e o PDF saem todos deste arquivo.
 *
 * Opção com `croqui` ganha o desenho (ver lib/croquis.ts). Opção com `foto`
 * usa a foto que a Simone escolheu, em public/questionario/, já recortada em
 * 4:5 no detalhe da pergunta: só a noiva tem.
 */

const opcoes = (...textos: string[]): Opcao[] => textos.map((texto) => ({ texto }))

const CONHECEU: Pergunta = {
  id: 'conheceu',
  titulo: 'Você já conhece meu trabalho?',
  resumo: 'Como conheci seu trabalho',
  dica: 'Me conte como chegou até o atelier. Adoro saber quem me indicou.',
  opcoes: opcoes(
    'Já conheço o trabalho da Simone Sá',
    'Foi indicação de alguém',
    'Conheci pelo Instagram',
    'Ainda não conheço, é a primeira vez',
  ),
  campos: [
    {
      id: 'quem-indicou',
      rotulo: 'Quem indicou você?',
      resumo: 'Quem indicou',
      exemplo: 'Ex.: minha amiga Ana',
      quando: 'Foi indicação de alguém',
    },
  ],
}

const NOME: Campo = {
  id: 'nome',
  rotulo: 'Seu nome',
  resumo: 'Nome',
  exemplo: 'Ex.: Maria Clara',
  preencher: 'name',
  falta: 'Escreva seu nome, para eu saber de quem são as respostas.',
}

const TELEFONE: Campo = {
  id: 'telefone',
  rotulo: 'Seu telefone (WhatsApp)',
  resumo: 'Telefone',
  exemplo: 'Ex.: (31) 99999-9999',
  tipo: 'telefone',
  preencher: 'tel',
}

const CIDADE: Campo = {
  id: 'cidade',
  rotulo: 'Cidade onde você mora',
  resumo: 'Cidade onde moro',
  exemplo: 'Ex.: Timóteo, MG',
  preencher: 'address-level2',
}

const naoQuer = (exemplo: string): Pergunta => ({
  id: 'nao-quer',
  titulo: 'O que você não quer de jeito nenhum no vestido?',
  resumo: 'O que não quero de jeito nenhum',
  campos: [
    {
      id: 'nao-quer-texto',
      rotulo: 'Me conte com suas palavras',
      resumo: 'O que não quero de jeito nenhum',
      exemplo,
      tipo: 'longo',
    },
  ],
})

const referencia = (exemplo: string): Pergunta => ({
  id: 'referencia',
  titulo: 'Tem alguma foto de referência que fez seu coração bater mais forte?',
  resumo: 'Referência',
  dica: 'A foto você pode mandar depois, na nossa conversa do WhatsApp.',
  campos: [{ id: 'referencia-texto', rotulo: 'Descreva ou cole o link', resumo: 'Referência', exemplo, tipo: 'longo' }],
})

/* ----------------------------------------------------------------- noiva */

export const questionarioNoiva: Questionario = {
  caminho: '/questionario-noiva',
  titulo: 'Questionário da Noiva',
  abertura:
    'Para a gente desenvolver juntas o vestido do jeitinho que você sonha, me conte suas preferências. É rapidinho, e no final suas respostas chegam direto para mim.',
  despedida: 'Obrigada por confiar seu sonho às minhas mãos. Vai ser uma honra desenvolver o seu vestido juntas.',
  capa: {
    arquivo: '/pecas/isabella-minimalista-contemporaneo1.webp',
    descricao: 'Noiva segurando uma rosa branca, com vestido de ombros caídos feito no atelier',
    foco: '50% 30%',
  },
  vestido: 'branco',
  perguntas: [
    CONHECEU,
    {
      id: 'quem',
      titulo: 'Para começar: quem é você?',
      resumo: 'Sobre você',
      campos: [
        NOME,
        TELEFONE,
        CIDADE,
        { id: 'data', rotulo: 'Data do casamento', resumo: 'Data do casamento', exemplo: 'Ex.: 10 de outubro de 2027' },
        {
          id: 'local',
          rotulo: 'Local do casamento',
          resumo: 'Local do casamento',
          exemplo: 'Ex.: sítio ou igreja, e a cidade',
        },
      ],
    },
    {
      id: 'cor',
      titulo: 'Cor do tecido',
      resumo: 'Cor do tecido',
      sugestao: true,
      opcoes: [
        { texto: 'Branco', cor: '#FFFFFF' },
        { texto: 'Off-white', cor: '#F8F5EC' },
        { texto: 'Marfim', cor: '#F3EAD3' },
        { texto: 'Champanhe bem clarinho', cor: '#EBDCC3' },
      ],
    },
    {
      id: 'brilho',
      titulo: 'Você quer brilho?',
      resumo: 'Brilho',
      sugestao: true,
      opcoes: opcoes(
        'Nenhum brilho, bem natural',
        'Brilho discreto, só nos detalhes',
        'Brilho mais presente, que aparece nas fotos',
      ),
    },
    {
      id: 'renda',
      titulo: 'Renda',
      resumo: 'Renda',
      sugestao: true,
      opcoes: opcoes(
        'Amo renda, quero bastante',
        'Renda só no corpete',
        'Renda só nos detalhes, bem delicada',
        'Não gosto muito de renda',
      ),
    },
    {
      id: 'decote',
      titulo: 'Decote',
      resumo: 'Decote',
      dica: 'Toque no decote de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Coração', foto: 'noiva-decote-coracao' },
        { texto: 'Em V', foto: 'noiva-decote-v' },
        { texto: 'Ombro a ombro', foto: 'noiva-decote-ombro-a-ombro' },
        { texto: 'Fechado, mais comportado', foto: 'noiva-decote-fechado' },
      ],
    },
    {
      id: 'manga',
      titulo: 'Manga',
      resumo: 'Manga',
      dica: 'Toque na manga de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Sem manga, só alças finas', foto: 'noiva-manga-alcas' },
        { texto: 'Manguinha curta de renda', foto: 'noiva-manga-curta-renda' },
        { texto: 'Manga 3/4 leve', foto: 'noiva-manga-tres-quartos' },
        { texto: 'Manga longa de tule bem fininho', foto: 'noiva-manga-longa-tule' },
      ],
    },
    {
      id: 'saia',
      titulo: 'Saia',
      resumo: 'Saia',
      dica: 'Toque na saia de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Bem fluida e soltinha', foto: 'noiva-saia-fluida' },
        { texto: 'Evasê, com um pouco de volume', foto: 'noiva-saia-evase' },
        { texto: 'Princesa, com bastante volume', foto: 'noiva-saia-princesa' },
        { texto: 'Justinha no corpo, sereia', foto: 'noiva-saia-sereia' },
      ],
    },
    {
      id: 'cauda',
      titulo: 'Cauda',
      resumo: 'Cauda',
      dica: 'O vestido visto de costas. Toque na cauda de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Sem cauda', foto: 'noiva-cauda-sem' },
        { texto: 'Cauda curta', foto: 'noiva-cauda-curta' },
        { texto: 'Cauda longa para a cerimônia, removível para a festa', foto: 'noiva-cauda-longa' },
      ],
    },
    {
      id: 'costas',
      titulo: 'Costas',
      resumo: 'Costas',
      sugestao: true,
      opcoes: [
        { texto: 'Fechadas', croqui: 'costas-fechadas' },
        { texto: 'Abertas, com renda', croqui: 'costas-renda' },
        { texto: 'Bem abertas, decotadas', croqui: 'costas-abertas' },
      ],
    },
    {
      id: 'veu',
      titulo: 'Véu',
      resumo: 'Véu',
      dica: 'Toque no que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Véu curto e leve', foto: 'noiva-veu-curto' },
        { texto: 'Véu longo', foto: 'noiva-veu-longo' },
        { texto: 'Sem véu, só flores ou enfeite no cabelo', foto: 'noiva-veu-flores' },
      ],
    },
    naoQuer('Ex.: não quero nada muito justo, nem brilho demais'),
    referencia('Ex.: vi um vestido com renda floral e saia bem leve que amei'),
  ],
}

/* ---------------------------------------------------------- mãe do noivo */

export const questionarioMae: Questionario = {
  caminho: '/questionario-mae',
  titulo: 'Questionário da Mãe do Noivo',
  abertura:
    'Que alegria, seu filho vai casar! Para a gente desenvolver juntas um vestido à altura desse dia, lindo, confortável e com a sua cara, me conte suas preferências. É rapidinho, e no final suas respostas chegam direto para mim.',
  despedida: 'Obrigada pela confiança. Vai ser uma honra vestir você no casamento do seu filho.',
  capa: {
    arquivo: '/pecas/richelli-romantico-e-moderno2.webp',
    descricao: 'Noiva de mãos dadas com uma senhora de vestido vinho, em frente ao bolo do casamento',
    foco: '52% 32%',
  },
  vestido: 'preto',
  perguntas: [
    {
      ...CONHECEU,
      opcoes: opcoes(
        'Já conheço e acompanho seu trabalho',
        'Já fiz vestido com você',
        'Foi indicação de alguém',
        'Conheci pelo Instagram',
        'Ainda não conheço, é a primeira vez',
      ),
    },
    {
      id: 'quem',
      titulo: 'E quem é você?',
      resumo: 'Sobre você',
      campos: [
        { ...NOME, exemplo: 'Ex.: Maria' },
        TELEFONE,
        CIDADE,
        { id: 'noivo', rotulo: 'Nome do noivo (seu filho)', resumo: 'Nome do noivo (meu filho)', exemplo: 'Ex.: João' },
        { id: 'data', rotulo: 'Data do casamento', resumo: 'Data do casamento', exemplo: 'Ex.: 12 de setembro de 2027' },
      ],
    },
    {
      id: 'local',
      titulo: 'Onde será o casamento?',
      resumo: 'Onde será o casamento',
      opcoes: opcoes(
        'Igreja ou templo',
        'Sítio, fazenda ou jardim',
        'Salão de festas',
        'Praia',
        'Outro lugar',
        'Ainda não foi definido',
      ),
      campos: [
        {
          id: 'local-nome',
          rotulo: 'Nome do lugar e cidade, se já souber',
          resumo: 'Lugar e cidade',
          exemplo: 'Ex.: Sítio Recanto, em Timóteo',
        },
      ],
    },
    {
      id: 'horario',
      titulo: 'Em que horário?',
      resumo: 'Horário',
      dica: 'O horário ajuda a escolher tecido, cor e brilho na medida certa.',
      opcoes: opcoes('De manhã', 'À tarde', 'No fim da tarde, com pôr do sol', 'À noite'),
    },
    {
      id: 'cor',
      titulo: 'Qual cor você imagina para o seu vestido?',
      resumo: 'Cor do vestido',
      dica: 'Toque na cor que faz seu coração bater mais forte.',
      sugestao: true,
      opcoes: [
        { texto: 'Azul serenity', cor: '#7B9CC4' },
        { texto: 'Verde sálvia ou oliva', cor: '#829A78' },
        { texto: 'Terracota ou coral', cor: '#CC6B49' },
        { texto: 'Rosé', cor: '#D3A0A5' },
        { texto: 'Marsala ou vinho', cor: '#7A2E3C' },
        { texto: 'Dourado ou champanhe', cor: '#C4A053' },
        { texto: 'Lilás', cor: '#AF9ECB' },
        { texto: 'Outra cor', cor: 'varias' },
        { texto: 'Ainda não sei, quero sua sugestão' },
      ],
      campos: [
        {
          id: 'paleta',
          rotulo: 'A noiva definiu alguma cor ou paleta? E a mãe da noiva, já escolheu a cor dela?',
          resumo: 'Paleta e cor da mãe da noiva',
          exemplo: 'Ex.: madrinhas de verde',
        },
      ],
    },
    {
      id: 'comprimento',
      titulo: 'Comprimento',
      resumo: 'Comprimento',
      sugestao: true,
      opcoes: [
        { texto: 'Longo, até o chão', croqui: 'comprimento-longo' },
        { texto: 'Midi, abaixo do joelho', croqui: 'comprimento-midi' },
        { texto: 'Curto, acima do joelho', croqui: 'comprimento-curto' },
        { texto: 'Aceito sua sugestão' },
      ],
    },
    {
      id: 'decote',
      titulo: 'Decote',
      resumo: 'Decote',
      dica: 'Toque no decote de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Um ombro só', croqui: 'decote-um-ombro' },
        { texto: 'Em V', croqui: 'decote-v' },
        { texto: 'Ombro a ombro', croqui: 'decote-ombro-a-ombro' },
        { texto: 'Fechado, mais comportado', croqui: 'decote-fechado' },
      ],
    },
    {
      id: 'manga',
      titulo: 'Manga',
      resumo: 'Manga',
      dica: 'Toque na manga de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Sem manga', croqui: 'manga-sem' },
        { texto: 'Manguinha curta e soltinha', croqui: 'manga-curta' },
        { texto: 'Manga 3/4', croqui: 'manga-tres-quartos' },
        { texto: 'Manga capa, soltinha sobre os braços', croqui: 'manga-capa' },
      ],
    },
    {
      id: 'modelagem',
      titulo: 'Modelagem',
      resumo: 'Modelagem',
      dica: 'Toque no modelo de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Evasê, abrindo da cintura', croqui: 'saia-evase' },
        { texto: 'Justinha no corpo, sereia', croqui: 'saia-sereia' },
        { texto: 'Plissada, com movimento', croqui: 'saia-plissada' },
        { texto: 'Drapeada, transpassada', croqui: 'saia-drapeada' },
      ],
    },
    {
      id: 'tecido',
      titulo: 'Tecido e caimento',
      resumo: 'Tecido e caimento',
      sugestao: true,
      opcoes: opcoes(
        'Leve e fluido, que balança',
        'Plissado',
        'Cetim, com brilho acetinado',
        'Renda',
        'Mais estruturado, que modela o corpo',
        'Aceito sua sugestão',
      ),
    },
    {
      id: 'brilho',
      titulo: 'Brilho e bordado',
      resumo: 'Brilho e bordado',
      sugestao: true,
      opcoes: opcoes(
        'Sem brilho, bem natural',
        'Brilho discreto, só nos detalhes',
        'Bordado presente',
        'Pedraria, que aparece nas fotos',
      ),
    },
    {
      id: 'fenda',
      titulo: 'Fenda',
      resumo: 'Fenda',
      sugestao: true,
      opcoes: [
        { texto: 'Sem fenda', croqui: 'fenda-sem' },
        { texto: 'Fenda discreta', croqui: 'fenda-discreta' },
        { texto: 'Fenda mais aberta', croqui: 'fenda-marcada' },
      ],
    },
    {
      id: 'costas',
      titulo: 'Costas',
      resumo: 'Costas',
      sugestao: true,
      opcoes: [
        { texto: 'Fechadas', croqui: 'costas-fechadas' },
        { texto: 'Com detalhe de renda', croqui: 'costas-renda' },
        { texto: 'Abertas', croqui: 'costas-abertas' },
      ],
    },
    {
      id: 'conforto',
      titulo: 'Conforto: o que é importante para você?',
      resumo: 'Conforto',
      dica: 'Pode marcar quantos quiser.',
      varias: true,
      opcoes: opcoes(
        'Preciso usar sutiã',
        'Quero cobrir os braços',
        'Não quero que marque a barriga',
        'Quero sentar e dançar bem confortável',
        'Nada apertado no corpo',
      ),
    },
    naoQuer('Ex.: não gosto de ombro à mostra, nem de brilho demais'),
    referencia('Ex.: vi um vestido azul de um ombro só que amei'),
  ],
}

/* --------------------------------------------------------------- cliente */

const SEM_IDEIA: Opcao = { texto: 'Ainda não sei, quero sugestão' }

export const questionarioCliente: Questionario = {
  caminho: '/questionario-cliente',
  titulo: 'Questionário da Cliente',
  abertura:
    'Para a gente desenvolver juntas um vestido à altura desse dia, lindo, confortável e com a sua cara, me conte suas preferências. É rapidinho, e no final suas respostas chegam direto para mim.',
  despedida: 'Obrigada por confiar esse dia às minhas mãos. Vai ser uma honra desenvolver o seu vestido juntas.',
  capa: {
    arquivo: '/pecas/carla-romantico-e-sofisticado.webp',
    descricao: 'Vestido longo de festa terracota, com flores no ombro, feito no atelier',
    foco: '45% 0%',
  },
  vestido: 'preto',
  perguntas: [
    CONHECEU,
    { id: 'quem', titulo: 'Para começar: quem é você?', resumo: 'Sobre você', campos: [NOME, TELEFONE, CIDADE] },
    {
      id: 'ocasiao',
      titulo: 'Para qual ocasião é o vestido?',
      resumo: 'Ocasião',
      opcoes: opcoes(
        'Madrinha',
        'Mãe de noivo ou noiva',
        'Formatura',
        'Debutante (15 anos)',
        'Convidada de casamento',
        'Festa ou aniversário',
        'Outro',
      ),
      campos: [
        {
          id: 'ocasiao-outro',
          rotulo: 'Qual ocasião?',
          resumo: 'Qual ocasião',
          exemplo: 'Ex.: bodas, baile, jantar de formatura',
          quando: 'Outro',
        },
      ],
    },
    {
      id: 'festa',
      titulo: 'Quando e onde será a festa?',
      resumo: 'Sobre a festa',
      dica: 'A data me ajuda a organizar sua agenda com calma, sem correria.',
      campos: [
        { id: 'data', rotulo: 'Data da festa', resumo: 'Data da festa', exemplo: 'Ex.: 10 de outubro de 2027' },
        { id: 'horario', rotulo: 'Horário', resumo: 'Horário', exemplo: 'Ex.: 19h, à noite' },
        {
          id: 'local',
          rotulo: 'Onde será, e em qual cidade',
          resumo: 'Onde será',
          exemplo: 'Ex.: salão de festas em Ipatinga',
        },
      ],
    },
    {
      id: 'cor',
      titulo: 'Cor desejada ou paleta definida',
      resumo: 'Cor ou paleta',
      dica: 'Se a festa ou a noiva já definiu as cores, me conte aqui embaixo.',
      sugestao: true,
      opcoes: opcoes(
        'Já tenho uma cor em mente',
        'A paleta já foi definida pela festa ou pela noiva',
        'Ainda não sei, quero a sugestão da Simone Sá',
      ),
      campos: [
        {
          id: 'cor-qual',
          rotulo: 'Qual cor ou paleta, se já souber',
          resumo: 'Qual cor ou paleta',
          exemplo: 'Ex.: verde esmeralda, tons pastel',
        },
      ],
    },
    {
      id: 'comprimento',
      titulo: 'Comprimento',
      resumo: 'Comprimento',
      sugestao: true,
      opcoes: [
        { texto: 'Longo, até o chão', croqui: 'comprimento-longo' },
        { texto: 'Longo no tornozelo', croqui: 'comprimento-tornozelo' },
        { texto: 'Midi, abaixo do joelho', croqui: 'comprimento-midi' },
        { texto: 'Curto', croqui: 'comprimento-curto' },
        SEM_IDEIA,
      ],
    },
    {
      id: 'decote',
      titulo: 'Decote',
      resumo: 'Decote',
      dica: 'Toque no decote de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Um ombro só', croqui: 'decote-um-ombro' },
        { texto: 'Em V', croqui: 'decote-v' },
        { texto: 'Ombro a ombro', croqui: 'decote-ombro-a-ombro' },
        { texto: 'Fechado, mais comportado', croqui: 'decote-fechado' },
        SEM_IDEIA,
      ],
    },
    {
      id: 'manga',
      titulo: 'Manga',
      resumo: 'Manga',
      dica: 'Toque na manga de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Sem manga', croqui: 'manga-sem' },
        { texto: 'Manguinha curta e soltinha', croqui: 'manga-curta' },
        { texto: 'Manga 3/4 leve', croqui: 'manga-tres-quartos' },
        { texto: 'Manga capa, soltinha sobre os braços', croqui: 'manga-capa' },
        SEM_IDEIA,
      ],
    },
    {
      id: 'modelagem',
      titulo: 'Modelagem e saia',
      resumo: 'Modelagem e saia',
      dica: 'Toque na modelagem de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Evasê, abrindo aos poucos, com movimento', croqui: 'saia-evase' },
        { texto: 'Justinha no corpo, sereia', croqui: 'saia-sereia' },
        { texto: 'Plissado, com preguinhas e movimento', croqui: 'saia-plissada' },
        { texto: 'Drapeado ou transpassado', croqui: 'saia-drapeada' },
        { texto: 'Saia bem soltinha e fluida', croqui: 'saia-fluida' },
        { texto: 'Com mais volume, estilo princesa', croqui: 'saia-princesa' },
        SEM_IDEIA,
      ],
    },
    {
      id: 'tecido',
      titulo: 'Tecido e caimento',
      resumo: 'Tecido e caimento',
      sugestao: true,
      opcoes: [
        ...opcoes(
          'Leve e fluido, com movimento',
          'Mais estruturado, que sustenta a modelagem',
          'Tule bordado',
          'Renda',
          'Cetim ou tecido com brilho suave',
        ),
        SEM_IDEIA,
      ],
    },
    {
      id: 'brilho',
      titulo: 'Brilho e bordado',
      resumo: 'Brilho e bordado',
      sugestao: true,
      opcoes: opcoes(
        'Nenhum brilho, bem natural',
        'Brilho discreto, só nos detalhes',
        'Brilho mais presente, que aparece nas fotos',
        'Bastante bordado e pedraria',
      ),
    },
    {
      id: 'fenda',
      titulo: 'Fenda',
      resumo: 'Fenda',
      dica: 'Toque na fenda de que você mais gostar.',
      sugestao: true,
      opcoes: [
        { texto: 'Sem fenda', croqui: 'fenda-sem' },
        { texto: 'Fenda discreta', croqui: 'fenda-discreta' },
        { texto: 'Fenda mais marcada', croqui: 'fenda-marcada' },
        SEM_IDEIA,
      ],
    },
    {
      id: 'costas',
      titulo: 'Costas',
      resumo: 'Costas',
      sugestao: true,
      opcoes: [
        { texto: 'Fechadas', croqui: 'costas-fechadas' },
        { texto: 'Abertas, com renda ou tule', croqui: 'costas-renda' },
        { texto: 'Bem abertas, decotadas', croqui: 'costas-abertas' },
        SEM_IDEIA,
      ],
    },
    {
      id: 'conforto',
      titulo: 'Conforto: o que é importante para você?',
      resumo: 'Conforto',
      dica: 'Pode marcar mais de uma opção.',
      varias: true,
      opcoes: opcoes(
        'Preciso usar sutiã',
        'Quero cobrir os braços',
        'Quero cobrir os ombros',
        'Não quero que marque a barriga',
        'Quero sentar, andar e dançar confortável',
      ),
    },
    naoQuer('Ex.: não quero nada muito justo, nem brilho demais'),
    referencia('Ex.: vi um vestido verde com manga capa que amei'),
    {
      id: 'investimento',
      titulo: 'Investimento previsto (opcional)',
      resumo: 'Investimento previsto',
      dica: 'Os vestidos sob medida do atelier são a partir de R$ 3.000,00, conforme o modelo, o tecido e o tule. Marcar aqui me ajuda a sugerir o caminho certo para você.',
      opcoes: opcoes(
        'Em torno de R$ 3.000,00',
        'Entre R$ 3.000,00 e R$ 5.000,00',
        'Acima de R$ 5.000,00',
        'Prefiro conversar antes',
      ),
    },
  ],
}

/** Pelo fim do endereço: "noiva", "mae" ou "cliente". */
export function questionarioDaPagina(pagina: string): Questionario | undefined {
  return [questionarioNoiva, questionarioMae, questionarioCliente].find((q) => paginaDoQuestionario(q) === pagina)
}
