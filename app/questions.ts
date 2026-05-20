export interface Question {
  id: number;
  question: string;
  options: string[];
  answer: number; // Index of the correct option (0-3)
  explanation: string; // Fun educational tip by Lalo
}

export interface QuizData {
  facil: Question[];
  medio: Question[];
  dificil: Question[];
}

export const quizQuestions: QuizData = {
  facil: [
    {
      id: 1,
      question: "Qual desses objetos usamos para mexer e clicar na setinha da tela do computador?",
      options: ["O Teclado", "O Mouse", "A Impressora", "O Carregador"],
      answer: 1,
      explanation: "O mouse (que significa 'rato' em inglês!) serve para deslizar pela tela e clicar em tudo com facilidade!"
    },
    {
      id: 2,
      question: "Onde ficam os botões com as letras e números que usamos para escrever?",
      options: ["No Monitor", "No Mouse", "No Teclado", "Nos Fones de Ouvido"],
      answer: 2,
      explanation: "O teclado tem todas as letras do abecedário, números e símbolos para conversarmos e jogarmos!"
    },
    {
      id: 3,
      question: "Qual parte do computador parece uma televisão e mostra as fotos, vídeos e jogos?",
      options: ["O Monitor (ou Tela)", "O Gabinete", "A Câmera", "O Estabilizador"],
      answer: 0,
      explanation: "O monitor ou tela acende milhares de luzinhas coloridas para você ver tudo o que está acontecendo!"
    },
    {
      id: 4,
      question: "Para que serve a internet?",
      options: [
        "Apenas para carregar a bateria do celular",
        "Para conectar computadores do mundo todo e conversar ou aprender",
        "Para limpar a tela do computador por dentro",
        "Para jogar videogame sem usar energia elétrica"
      ],
      answer: 1,
      explanation: "A internet é como uma teia gigante invisível que liga computadores, celulares e tablets no mundo inteiro!"
    },
    {
      id: 5,
      question: "Se você quer fechar uma janela ou jogo no computador, qual botão você clica?",
      options: ["No botão com um sinal de mais (+)", "No botão com uma casinha", "No botão vermelho com um 'X'", "No botão de interrogação (?)"],
      answer: 2,
      explanation: "O botão com 'X' (normalmente vermelho ou no cantinho) serve para fechar as janelas que não estamos mais usando."
    },
    {
      id: 6,
      question: "Qual destes é um videogame que você pode levar para qualquer lugar e jogar na mão?",
      options: ["PlayStation 5", "Computador de Mesa", "Nintendo Switch", "Televisão"],
      answer: 2,
      explanation: "O Nintendo Switch e outros portáteis têm bateria própria e tela integrada para você jogar onde quiser!"
    },
    {
      id: 7,
      question: "O que você deve fazer se encontrar algo estranho ou assustador na internet?",
      options: [
        "Chamar um adulto de confiança para te ajudar",
        "Esconder o computador embaixo da cama",
        "Clicar em todos os botões que aparecerem",
        "Ficar triste e não contar para ninguém"
      ],
      answer: 0,
      explanation: "Sempre que ver algo esquisito, avise o papai, a mamãe ou um responsável. Eles sabem como te proteger!"
    },
    {
      id: 8,
      question: "Como se chama o 'cérebro' do computador que faz todas as contas e comandos?",
      options: ["A Memória RAM", "O Processador (CPU)", "O Cooler", "A Placa de Som"],
      answer: 1,
      explanation: "O processador (ou CPU) pensa super rápido, fazendo bilhões de continhas por segundo para o computador funcionar!"
    }
  ],
  medio: [
    {
      id: 1,
      question: "O que é o Wi-Fi?",
      options: [
        "Um cabo azul muito longo",
        "Uma conexão de internet sem fio que usa ondas de rádio",
        "Um botão que desliga o computador",
        "Um jogo de corrida espacial"
      ],
      answer: 1,
      explanation: "O Wi-Fi envia as informações pelo ar através de ondas invisíveis, para você não precisar de cabos!"
    },
    {
      id: 2,
      question: "O que é um 'Navegador' (ou Browser) de internet, como o Google Chrome?",
      options: [
        "Um robô que limpa poeira espacial",
        "Um programa para desenhar e pintar figuras",
        "Um aplicativo usado para acessar e abrir sites na web",
        "Um jogo de navio pirata"
      ],
      answer: 2,
      explanation: "Os navegadores (Safari, Chrome, Firefox) traduzem os códigos dos sites para você ver textos, fotos e vídeos!"
    },
    {
      id: 3,
      question: "O que são os 'pixels' que ficam na tela do celular ou computador?",
      options: [
        "Pequenos bichinhos que comem vírus",
        "Micro pontinhos de luz que se juntam para formar as imagens",
        "Os botões físicos do teclado",
        "Cabos elétricos coloridos"
      ],
      answer: 1,
      explanation: "Se você olhar bem de perto na tela (com uma lupa!), verá milhares de quadradinhos coloridos. Cada um é um pixel!"
    },
    {
      id: 4,
      question: "Qual é o nome do sistema operacional do robô verde que roda em muitos celulares?",
      options: ["Windows", "iOS", "macOS", "Android"],
      answer: 3,
      explanation: "O Android é o sistema do Google! O mascote dele é um robozinho verde super fofo chamado Bugdroid."
    },
    {
      id: 5,
      question: "O que significa fazer um 'Download'?",
      options: [
        "Trazer ou baixar um arquivo da internet para o seu celular ou computador",
        "Subir uma foto para as redes sociais",
        "Desligar o monitor por 5 minutos",
        "Mudar a cor de fundo do Windows"
      ],
      answer: 0,
      explanation: "Fazer download é 'baixar' dados de um servidor distante na internet diretamente para a memória do seu aparelho."
    },
    {
      id: 6,
      question: "Qual é a principal função de um programa Antivírus?",
      options: [
        "Deixar os jogos mais rápidos",
        "Limpar o teclado com álcool gel",
        "Proteger o computador contra arquivos maliciosos e invasões",
        "Mudar o idioma do computador para inglês"
      ],
      answer: 2,
      explanation: "O antivírus é como o sistema de defesa do computador, bloqueando programas invasores chilenos ('vírus')!"
    },
    {
      id: 7,
      question: "Qual dessas linguagens de programação tem como logo uma xícara de café quentinho?",
      options: ["Python", "Java", "Scratch", "HTML"],
      answer: 1,
      explanation: "O Java foi criado por programadores que adoravam beber café! Daí surgiu o desenho da xícara."
    },
    {
      id: 8,
      question: "Quando um site começa com 'https://' e tem um cadeado fechado, o que isso significa?",
      options: [
        "Que o site está quebrado e não abre",
        "Que a sua internet acabou",
        "Que o site protege seus dados com segurança usando criptografia",
        "Que é um site apenas para adultos"
      ],
      answer: 2,
      explanation: "O cadeado indica segurança! Ele avisa que as informações enviadas ali são embaralhadas para ninguém roubar no caminho."
    }
  ],
  dificil: [
    {
      id: 1,
      question: "O que significa a sigla HTML, usada na criação de sites?",
      options: [
        "HyperText Markup Language (Linguagem de Marcação de Hipertexto)",
        "High Technology Machine Language",
        "Hot Mail Transfer Link",
        "Hyper Transfer Mode Loop"
      ],
      answer: 0,
      explanation: "O HTML não é uma linguagem de programação, mas sim de marcação! Ele serve para estruturar os textos, imagens e seções de um site."
    },
    {
      id: 2,
      question: "Quem é considerada a primeira pessoa a escrever um programa de computador na história?",
      options: ["Bill Gates", "Ada Lovelace", "Alan Turing", "Steve Jobs"],
      answer: 1,
      explanation: "Ada Lovelace criou o primeiro algoritmo para ser lido por uma máquina em 1843! Ela é a mãe da programação!"
    },
    {
      id: 3,
      question: "Para que serve um 'Banco de Dados' no mundo da tecnologia?",
      options: [
        "Para guardar moedas e dinheiro virtual",
        "Para organizar e armazenar grandes quantidades de informações de forma rápida",
        "Para carregar as baterias de servidores",
        "Para conectar computadores via bluetooth"
      ],
      answer: 1,
      explanation: "Um banco de dados (como MySQL ou PostgreSQL) é como uma super estante mágica onde o computador guarda dados organizados."
    },
    {
      id: 4,
      question: "O que é um 'Algoritmo'?",
      options: [
        "Um tipo de calculadora bem antiga",
        "Um vírus de computador super potente",
        "Uma sequência lógica de passos ou instruções para resolver um problema",
        "O nome do criador da internet"
      ],
      answer: 2,
      explanation: "Uma receita de bolo é um algoritmo! Ela tem o passo a passo ordenado que você deve seguir para conseguir o resultado esperado."
    },
    {
      id: 5,
      question: "Qual destas ferramentas os programadores usam para controlar as versões do seu código e trabalhar em equipe?",
      options: ["Photoshop", "Git", "Excel", "Spotify"],
      answer: 1,
      explanation: "O Git salva o histórico do código para que várias pessoas possam mexer no projeto sem estragar o trabalho dos outros!"
    },
    {
      id: 6,
      question: "O que é Inteligência Artificial (IA)?",
      options: [
        "Um robô de brinquedo que anda de rodinhas",
        "Sistemas ou computadores que simulam a inteligência humana para aprender e resolver problemas",
        "Uma tela de computador que nunca desliga",
        "A internet que funciona embaixo d'água"
      ],
      answer: 1,
      explanation: "IAs usam matemática avançada para aprender com exemplos anteriores e tomar decisões, como no reconhecimento de imagens!"
    },
    {
      id: 7,
      question: "Qual componente do computador guarda os arquivos, fotos e jogos mesmo quando desligamos o aparelho?",
      options: ["Memória RAM", "Processador", "Disco Rígido (HD / SSD)", "Fonte de Energia"],
      answer: 2,
      explanation: "O HD ou SSD guarda as informações de forma permanente em chips ou discos magnéticos, diferente da RAM que se apaga ao desligar."
    },
    {
      id: 8,
      question: "O que significa o termo 'Código Aberto' (Open Source)?",
      options: [
        "Um código de computador que qualquer pessoa pode ver, modificar e distribuir de graça",
        "Um código de barras que foi rasgado",
        "Um site que não precisa de senha para entrar",
        "Um computador que fica aberto sem a tampa lateral"
      ],
      answer: 0,
      explanation: "Softwares de código aberto (como Linux ou Android) permitem que programadores de todo o mundo colaborem e melhorem o sistema juntos!"
    }
  ]
};
