/**
 * Quiz "Qual é o padrão?": enunciados curtos, escritos para o Algoky, que
 * descrevem problemas clássicos. O que está entre [colchetes] é o sinal que
 * denuncia o padrão; é destacado depois da resposta.
 */
export interface QuizQuestion {
  id: string;
  text: string;
  pattern: string;
  /** Três padrões plausíveis, mas que não resolvem bem o problema. */
  distractors: [string, string, string];
  /** Por que o padrão certo funciona, em uma ou duas frases. */
  why: string;
}

const q = (
  id: string,
  pattern: string,
  text: string,
  distractors: [string, string, string],
  why: string,
): QuizQuestion => ({ id, pattern, text, distractors, why });

export const QUIZ: QuizQuestion[] = [
  // Arrays & Hashing
  q(
    'duplicados',
    'arrays-hashing',
    'Verifique se um array tem [algum valor repetido], em [tempo linear].',
    ['two-pointers', 'sliding-window', 'binary-search'],
    'Um conjunto guarda o que já apareceu e responde "já vi este valor?" em O(1).',
  ),
  q(
    'anagramas',
    'arrays-hashing',
    'Agrupe uma lista de palavras de forma que [anagramas fiquem juntos].',
    ['trie', 'sliding-window', 'greedy'],
    'A chave do mapa é a palavra com as letras ordenadas (ou a contagem de letras): anagramas caem na mesma chave.',
  ),
  q(
    'sequencia-consecutiva',
    'arrays-hashing',
    'Num array desordenado, ache o tamanho da [maior sequência de números consecutivos], em [O(n)].',
    ['binary-search', 'dp-1d', 'heap'],
    'Com os números num conjunto, só começa a contar quem não tem antecessor; assim cada número é visitado uma vez.',
  ),
  // Two Pointers
  q(
    'palindromo',
    'two-pointers',
    'Diga se uma frase é um [palíndromo], ignorando espaços e pontuação, [sem criar outra string].',
    ['stack', 'sliding-window', 'arrays-hashing'],
    'Um ponteiro em cada ponta, pulando o que não é letra e comparando enquanto andam para o centro.',
  ),
  q(
    'recipiente',
    'two-pointers',
    'Num array de alturas, escolha [duas linhas] que, com o chão, formem o [recipiente com mais água].',
    ['stack', 'binary-search', 'dp-1d'],
    'Comece pelas pontas e mova sempre a linha mais baixa: só trocando ela a área pode aumentar.',
  ),
  q(
    'trios-soma-zero',
    'two-pointers',
    'Liste todos os [trios distintos] de números cuja [soma é zero].',
    ['backtracking', 'prefix-sum', 'heap'],
    'Ordene, fixe o primeiro número e procure o par que completa a soma com dois ponteiros no restante.',
  ),
  // Sliding Window
  q(
    'menor-janela',
    'sliding-window',
    'Encontre a [menor substring] de s que [contém todas as letras] de t.',
    ['prefix-sum', 'dp-2d', 'backtracking'],
    'A direita expande até a janela conter tudo; então a esquerda encolhe enquanto ela continuar válida.',
  ),
  q(
    'maximo-janela',
    'sliding-window',
    'Para cada [janela de tamanho k] que desliza pelo array, informe o [maior valor] dela.',
    ['prefix-sum', 'binary-search', 'dp-1d'],
    'Janela de tamanho fixo; um deque com valores decrescentes deixa o máximo sempre na frente.',
  ),
  q(
    'troca-k-letras',
    'sliding-window',
    'Ache a [maior substring] que fica com todas as letras iguais se você [trocar no máximo k letras].',
    ['dp-1d', 'greedy', 'binary-search'],
    'A janela é válida enquanto tamanho − frequência da letra mais comum ≤ k; quando não é, a esquerda anda.',
  ),
  // Prefix Sum
  q(
    'subarray-soma-k',
    'prefix-sum',
    'Conte quantos [subarrays] têm [soma igual a k]; o array tem [números negativos].',
    ['sliding-window', 'two-pointers', 'dp-1d'],
    'Com negativos a janela não funciona. Conte quantas vezes o prefixo atual − k já apareceu num mapa.',
  ),
  q(
    'consultas-soma',
    'prefix-sum',
    'Responda [milhares de consultas] do tipo "qual a [soma entre os índices i e j]?".',
    ['binary-search', 'heap', 'sliding-window'],
    'Depois de calcular os prefixos em O(n), cada consulta é prefix[j + 1] − prefix[i], em O(1).',
  ),
  q(
    'produto-exceto',
    'prefix-sum',
    'Para cada posição, calcule o [produto de todos os outros] elementos, [sem usar divisão].',
    ['two-pointers', 'greedy', 'stack'],
    'O resultado é o produto de tudo à esquerda vezes o produto de tudo à direita: prefixos e sufixos.',
  ),
  // Stack
  q(
    'parenteses',
    'stack',
    'Diga se uma string de [parênteses, colchetes e chaves] está [bem fechada].',
    ['two-pointers', 'arrays-hashing', 'greedy'],
    'O último que abriu é o primeiro que precisa fechar: exatamente o comportamento de uma pilha.',
  ),
  q(
    'temperaturas',
    'stack',
    'Para cada dia, diga [quantos dias faltam] até uma [temperatura mais alta].',
    ['two-pointers', 'binary-search', 'heap'],
    'Pilha monotônica: os dias que ainda esperam um valor maior ficam empilhados e saem quando ele chega.',
  ),
  q(
    'histograma',
    'stack',
    'Ache a área do [maior retângulo] que cabe dentro de um [histograma].',
    ['two-pointers', 'dp-1d', 'greedy'],
    'Pilha crescente de barras: quando chega uma mais baixa, as mais altas fecham o próprio retângulo.',
  ),
  // Binary Search
  q(
    'array-rotacionado',
    'binary-search',
    'Ache um valor num array [ordenado que foi rotacionado], em [O(log n)].',
    ['two-pointers', 'arrays-hashing', 'heap'],
    'Sempre uma das metades está ordenada; veja se o alvo está nela e descarte a outra.',
  ),
  q(
    'velocidade-minima',
    'binary-search',
    'Alguém come pilhas de bananas a uma velocidade fixa por hora. Ache a [menor velocidade] que termina [em até h horas].',
    ['greedy', 'dp-1d', 'heap'],
    'Busca binária na resposta: se uma velocidade funciona, qualquer maior também funciona.',
  ),
  q(
    'mediana-dois-arrays',
    'binary-search',
    'Encontre a [mediana de dois arrays ordenados] em [O(log(m + n))].',
    ['heap', 'two-pointers', 'prefix-sum'],
    'Busque, no array menor, o ponto de corte que divide os dois em metades com os mesmos tamanhos.',
  ),
  // Linked List
  q(
    'ciclo-lista',
    'linked-list',
    'Diga se uma lista ligada tem um [ciclo], usando [memória O(1)].',
    ['arrays-hashing', 'stack', 'union-find'],
    'Um ponteiro rápido e um lento: se houver ciclo, o rápido alcança o lento.',
  ),
  q(
    'inverter-lista',
    'linked-list',
    '[Inverta] uma lista ligada [sem criar nós novos].',
    ['stack', 'trees-dfs', 'arrays-hashing'],
    'Três ponteiros (anterior, atual, próximo) viram uma seta por vez.',
  ),
  q(
    'remover-do-fim',
    'linked-list',
    'Remova o [n-ésimo nó a partir do fim] de uma lista ligada, em [uma única passada].',
    ['stack', 'arrays-hashing', 'sliding-window'],
    'Um ponteiro sai n passos na frente; quando ele chega ao fim, o outro está logo antes do nó a remover.',
  ),
  // Árvores: DFS
  q(
    'diametro',
    'trees-dfs',
    'Calcule o [maior caminho entre dois nós quaisquer] de uma [árvore binária].',
    ['heap', 'trees-bfs', 'greedy'],
    'Cada nó soma as alturas dos filhos para atualizar a resposta global e devolve a própria altura ao pai.',
  ),
  q(
    'bst-valida',
    'trees-dfs',
    'Verifique se uma árvore é uma [árvore binária de busca válida].',
    ['trees-bfs', 'binary-search', 'heap'],
    'Uma DFS que passa para baixo os limites (mínimo e máximo) que cada subárvore precisa respeitar.',
  ),
  q(
    'ancestral-bst',
    'trees-dfs',
    'Ache o [menor ancestral comum] de dois nós numa [árvore binária de busca].',
    ['union-find', 'trees-bfs', 'graphs'],
    'Desça a partir da raiz: se os dois valores estão do mesmo lado, siga para ele; se não, achou.',
  ),
  // Árvores: BFS
  q(
    'por-niveis',
    'trees-bfs',
    'Devolva os valores de uma árvore binária [nível por nível], de cima para baixo.',
    ['trees-dfs', 'stack', 'heap'],
    'Uma fila, processando a cada rodada exatamente os nós que estavam nela: um nível.',
  ),
  q(
    'visao-direita',
    'trees-bfs',
    'Liste os nós que se vê olhando uma árvore [pelo lado direito], [um por nível].',
    ['stack', 'heap', 'two-pointers'],
    'Percorra por níveis e pegue o último nó de cada um.',
  ),
  // Heap
  q(
    'k-esimo-maior',
    'heap',
    'Encontre o [k-ésimo maior] elemento de um array [sem ordenar tudo].',
    ['binary-search', 'two-pointers', 'sliding-window'],
    'Uma heap mínima com k elementos: no fim, o topo é o k-ésimo maior.',
  ),
  q(
    'mediana-fluxo',
    'heap',
    'Mantenha a [mediana] de um [fluxo de números] que chega aos poucos.',
    ['binary-search', 'sliding-window', 'prefix-sum'],
    'Duas heaps: uma máxima com a metade menor e uma mínima com a metade maior; a mediana está nos topos.',
  ),
  q(
    'juntar-k-listas',
    'heap',
    'Junte [k listas ordenadas] numa única lista ordenada.',
    ['stack', 'trie', 'greedy'],
    'Uma heap com a cabeça de cada lista: tire sempre a menor e coloque o próximo da mesma lista.',
  ),
  // Intervals
  q(
    'juntar-intervalos',
    'intervals',
    '[Junte] todos os [intervalos que se sobrepõem] numa lista de intervalos.',
    ['union-find', 'heap', 'sliding-window'],
    'Ordene pelo início e estenda o último intervalo enquanto o próximo começar antes de ele terminar.',
  ),
  q(
    'remover-sobreposicoes',
    'intervals',
    'Remova o [menor número de intervalos] para que os restantes [não se sobreponham].',
    ['dp-1d', 'heap', 'binary-search'],
    'Ordene pelo fim e fique sempre com o intervalo que termina antes: ele deixa mais espaço para os próximos.',
  ),
  q(
    'inserir-intervalo',
    'intervals',
    '[Insira um intervalo novo] numa [lista ordenada de intervalos] sem sobreposição, juntando o que for preciso.',
    ['binary-search', 'stack', 'heap'],
    'Copie os que terminam antes, una com o novo todos os que se cruzam com ele e copie o resto.',
  ),
  // Backtracking
  q(
    'subconjuntos',
    'backtracking',
    'Gere [todos os subconjuntos] de um conjunto de números distintos.',
    ['dp-1d', 'greedy', 'trees-bfs'],
    'Para cada elemento, decida incluir ou não, e desfaça a escolha ao voltar da recursão.',
  ),
  q(
    'combinacoes-soma',
    'backtracking',
    '[Liste todas as combinações] de números que [somam um alvo], podendo repetir números.',
    ['dp-1d', 'greedy', 'two-pointers'],
    'Pedir a lista de combinações exige explorar cada uma; DP serviria para contar, não para listar.',
  ),
  q(
    'n-rainhas',
    'backtracking',
    'Posicione [n rainhas] num tabuleiro n × n sem que [nenhuma ataque outra] e liste [todas as soluções].',
    ['graphs', 'dp-2d', 'greedy'],
    'Coloque uma rainha por linha e volte assim que não houver coluna segura.',
  ),
  // Graphs
  q(
    'ilhas',
    'graphs',
    'Conte quantas [ilhas] existem numa [grade] de terra e água.',
    ['dp-2d', 'matrix-math', 'sliding-window'],
    'Cada terra ainda não visitada começa uma busca (DFS ou BFS) que marca a ilha inteira.',
  ),
  q(
    'laranjas',
    'graphs',
    'Numa grade, laranjas podres [estragam as vizinhas a cada minuto]. Quanto [tempo até todas estragarem]?',
    ['dp-2d', 'trees-bfs', 'heap'],
    'BFS com várias origens ao mesmo tempo: cada nível da busca é um minuto.',
  ),
  q(
    'escada-de-palavras',
    'graphs',
    'Transforme uma palavra em outra [trocando uma letra por vez], só com palavras de um dicionário, no [menor número de passos].',
    ['dp-2d', 'backtracking', 'trie'],
    'Palavras são nós e diferenças de uma letra são arestas; menor caminho sem pesos é uma BFS.',
  ),
  // Topological Sort
  q(
    'cursos',
    'topological-sort',
    'Dada a lista de [cursos e seus pré-requisitos], é possível [concluir todos]?',
    ['union-find', 'trees-dfs', 'greedy'],
    'Só dá se não houver ciclo de dependências: o algoritmo de Kahn vai tirando quem não tem pendências.',
  ),
  q(
    'alfabeto',
    'topological-sort',
    'Descubra a [ordem das letras] de uma língua desconhecida a partir de uma [lista de palavras já ordenada].',
    ['trie', 'arrays-hashing', 'greedy'],
    'Cada par de palavras vizinhas revela que uma letra vem antes de outra; a ordem final é topológica.',
  ),
  // Union-Find
  q(
    'aresta-redundante',
    'union-find',
    'Num grafo que era uma árvore, foi adicionada [uma aresta a mais]. Ache a aresta que [fecha um ciclo].',
    ['topological-sort', 'trees-dfs', 'heap'],
    'Una as pontas de cada aresta; a primeira cujas pontas já estão no mesmo conjunto fecha o ciclo.',
  ),
  q(
    'juntar-contas',
    'union-find',
    'Contas que têm [algum e-mail em comum] são da mesma pessoa. [Junte as contas] de cada pessoa.',
    ['arrays-hashing', 'trie', 'intervals'],
    'Cada conta une os próprios e-mails num conjunto; no fim, cada conjunto é uma pessoa.',
  ),
  // Trie
  q(
    'autocompletar',
    'trie',
    'Implemente um [autocompletar]: dado um [prefixo], diga se alguma palavra guardada começa com ele.',
    ['arrays-hashing', 'heap', 'stack'],
    'Uma árvore de prefixos: cada nó é uma letra, e seguir o prefixo leva a todas as palavras que começam com ele.',
  ),
  q(
    'palavras-no-tabuleiro',
    'trie',
    'Encontre [todas as palavras de um dicionário] que dá para formar num [tabuleiro de letras].',
    ['dp-2d', 'graphs', 'sliding-window'],
    'Percorra o tabuleiro guiado por uma trie com as palavras: ela corta na hora os caminhos que não são prefixo.',
  ),
  // Greedy
  q(
    'pulos',
    'greedy',
    'Cada posição diz o [tamanho máximo do pulo] a partir dela. Dá para [chegar ao fim]?',
    ['backtracking', 'binary-search', 'stack'],
    'Guarde só o ponto mais distante alcançável; se a posição atual passar dele, não dá.',
  ),
  q(
    'maior-soma',
    'greedy',
    'Encontre o [subarray contíguo] com a [maior soma]; há [números negativos].',
    ['sliding-window', 'binary-search', 'heap'],
    'Se a soma acumulada ficar negativa, ela só atrapalha: recomece do próximo elemento (Kadane).',
  ),
  q(
    'postos',
    'greedy',
    'Num circuito de postos, cada um dá gasolina e o trecho até o próximo gasta outra. Ache o [posto de partida] que [completa a volta].',
    ['graphs', 'binary-search', 'heap'],
    'Se o tanque fica negativo, nenhum posto até ali serve de partida: recomece do seguinte.',
  ),
  // DP 1D
  q(
    'escada',
    'dp-1d',
    'De [quantas maneiras] dá para subir n degraus [dando 1 ou 2 passos] por vez?',
    ['backtracking', 'greedy', 'bit-manipulation'],
    'maneiras(n) = maneiras(n − 1) + maneiras(n − 2): cada resposta reaproveita as duas anteriores.',
  ),
  q(
    'ladrao',
    'dp-1d',
    'Roube casas numa rua [sem pegar duas vizinhas], com o [maior total] possível.',
    ['greedy', 'sliding-window', 'two-pointers'],
    'dp[i] = max(dp[i − 1], dp[i − 2] + casa[i]): pular a casa ou roubá-la depois de pular a anterior.',
  ),
  q(
    'moedas',
    'dp-1d',
    'Ache o [menor número de moedas] que forma um valor, com moedas de [valores quaisquer].',
    ['greedy', 'backtracking', 'binary-search'],
    'dp[v] = 1 + o menor dp[v − moeda]. Pegar sempre a maior moeda falha com moedas como 1, 3 e 4.',
  ),
  // DP 2D
  q(
    'lcs',
    'dp-2d',
    'Ache o tamanho da [maior subsequência comum] entre [duas strings].',
    ['two-pointers', 'sliding-window', 'trie'],
    'dp[i][j] olha a diagonal quando as letras batem e o maior vizinho quando não batem.',
  ),
  q(
    'caminhos-grade',
    'dp-2d',
    'Quantos [caminhos diferentes] um robô faz numa [grade], andando só [para a direita ou para baixo]?',
    ['graphs', 'backtracking', 'greedy'],
    'Os caminhos até uma célula são os que chegam de cima mais os que chegam da esquerda.',
  ),
  q(
    'distancia-edicao',
    'dp-2d',
    'Calcule o [menor número de edições] (inserir, remover ou trocar letra) para transformar [uma palavra em outra].',
    ['graphs', 'greedy', 'two-pointers'],
    'dp[i][j] escolhe a mais barata das três operações sobre prefixos menores das duas palavras.',
  ),
  // Bit Manipulation
  q(
    'numero-unico',
    'bit-manipulation',
    'Todo número aparece [duas vezes], menos um. Ache-o com [memória O(1)].',
    ['arrays-hashing', 'two-pointers', 'binary-search'],
    'O XOR de tudo anula os pares (x ^ x = 0) e sobra o número sozinho.',
  ),
  q(
    'somar-sem-mais',
    'bit-manipulation',
    'Some dois inteiros [sem usar os operadores + e −].',
    ['matrix-math', 'dp-1d', 'greedy'],
    'O XOR soma sem o "vai um"; o AND deslocado uma casa à esquerda é o "vai um". Repita até ele zerar.',
  ),
  // Matrix & Math
  q(
    'girar-imagem',
    'matrix-math',
    '[Gire uma imagem] n × n em 90 graus, [sem usar outra matriz].',
    ['dp-2d', 'graphs', 'stack'],
    'Transponha a matriz (troque linhas por colunas) e depois inverta cada linha.',
  ),
  q(
    'espiral',
    'matrix-math',
    'Devolva os elementos de uma matriz [em espiral], de fora para dentro.',
    ['graphs', 'trees-bfs', 'dp-2d'],
    'Quatro limites (cima, baixo, esquerda, direita) que se fecham a cada volta.',
  ),
  q(
    'potencia',
    'matrix-math',
    'Calcule x elevado a n, com [n na casa dos bilhões].',
    ['dp-1d', 'greedy', 'heap'],
    'Exponenciação rápida: x^n = (x^(n/2))², com O(log n) multiplicações.',
  ),
];

export const QUIZ_SIZE = 10;

export interface QuizRound {
  question: QuizQuestion;
  /** As quatro alternativas, já embaralhadas. */
  options: string[];
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * Sorteia uma rodada: no máximo uma pergunta por padrão, e alternativas embaralhadas.
 * Com `patterns`, só sorteia perguntas desses padrões (ex.: os já estudados).
 */
export function buildQuiz(
  size = QUIZ_SIZE,
  rand: () => number = Math.random,
  patterns?: ReadonlySet<string>,
): QuizRound[] {
  const pool = patterns ? QUIZ.filter((x) => patterns.has(x.pattern)) : QUIZ;
  const seen = new Set<string>();
  const picked: QuizQuestion[] = [];
  for (const question of shuffle(pool, rand)) {
    if (picked.length === size) break;
    if (seen.has(question.pattern)) continue;
    seen.add(question.pattern);
    picked.push(question);
  }
  return picked.map((question) => ({
    question,
    options: shuffle([question.pattern, ...question.distractors], rand),
  }));
}
