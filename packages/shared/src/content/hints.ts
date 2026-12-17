/**
 * Dicas progressivas por problema (texto original, não copiado do LeetCode).
 * A ordem importa: 1) a observação que destrava, 2) a técnica, 3) o detalhe
 * que costuma derrubar a solução. Aceitam `código inline`.
 */
export const PROBLEM_HINTS: Readonly<Record<string, readonly string[]>> = {
  // Arrays & Hashing
  'two-sum': [
    'Para cada número `x`, o par que você procura é exatamente `alvo - x`. A pergunta vira: "já vi esse valor antes?"',
    'Guarde num hash map cada valor já visto com seu índice. Procurar no mapa custa O(1).',
    'Consulte o complemento antes de inserir o número atual: assim você nunca usa o mesmo elemento duas vezes.',
  ],
  'contains-duplicate': [
    'Você só precisa saber se algum valor aparece de novo, não onde.',
    'Um conjunto (set) responde "já vi?" em O(1). Percorra e pare no primeiro repetido.',
    'Alternativa sem memória extra: ordenar e comparar vizinhos, em O(n log n).',
  ],
  'valid-anagram': [
    'Duas palavras são anagramas quando usam as mesmas letras nas mesmas quantidades.',
    'Conte as letras da primeira (somando) e da segunda (subtraindo) no mesmo contador.',
    'Se os tamanhos forem diferentes, a resposta já é falsa. No fim, todos os contadores devem ser zero.',
  ],
  'group-anagrams': [
    'Anagramas viram a mesma coisa quando você normaliza a palavra. Qual normalização serve de chave?',
    'Use como chave a palavra com as letras ordenadas (ou a contagem das 26 letras) e agrupe num hash map de listas.',
    'Com chave por contagem, cada palavra custa O(k) em vez de O(k log k). Lembre de transformar a contagem em algo hasheável (tupla ou string).',
  ],
  'top-k-frequent-elements': [
    'Primeiro conte a frequência de cada número com um hash map.',
    'Para pegar os k mais frequentes sem ordenar tudo: um min-heap de tamanho k, ou "bucket sort" pela frequência.',
    'No bucket sort, o índice do balde é a frequência (de 1 a n). Percorra os baldes do maior para o menor até juntar k números: O(n).',
  ],
  'product-of-array-except-self': [
    'A resposta de `i` é (produto de tudo à esquerda de i) × (produto de tudo à direita de i).',
    'Faça uma passada da esquerda guardando o prefixo e outra da direita acumulando o sufixo.',
    'Dá para usar o próprio array de saída para o prefixo e uma variável para o sufixo: O(1) de espaço extra, sem divisão.',
  ],
  'longest-consecutive-sequence': [
    'Ordenar resolve em O(n log n), mas dá para fazer em O(n) com um set.',
    'Uma sequência só começa em `x` se `x - 1` não estiver no conjunto. Só a partir desses inícios você conta para frente.',
    'Cada número é visitado no máximo duas vezes (uma ao testar início, uma ao contar), por isso o total é O(n).',
  ],

  // Two Pointers
  'valid-palindrome': [
    'Ignore tudo que não for letra ou dígito e compare sem diferenciar maiúsculas.',
    'Um ponteiro no começo e outro no fim: pule caracteres inválidos e compare os dois.',
    'Não precisa montar uma string limpa: pular no lugar mantém o espaço em O(1).',
  ],
  'two-sum-ii-input-array-is-sorted': [
    'O array está ordenado: use isso em vez de um hash map.',
    'L no início, R no fim. Soma pequena demais? L avança. Grande demais? R recua.',
    'Cada passo descarta um elemento que não pode fazer parte de nenhum par, por isso nada se perde. Os índices da resposta começam em 1.',
  ],
  '3sum': [
    'Fixe um número e o problema vira um Two Sum no restante do array.',
    'Ordene; para cada `i`, rode dois ponteiros em `i+1..fim` buscando soma `-nums[i]`.',
    'Para evitar trincas repetidas, pule valores iguais ao anterior tanto no `i` quanto nos ponteiros depois de achar uma trinca.',
  ],
  'container-with-most-water': [
    'A área é limitada pela linha mais baixa das duas.',
    'Comece com as linhas das pontas (maior largura) e vá estreitando.',
    'Mova sempre o ponteiro da linha mais baixa: mover a mais alta nunca aumenta a área, porque a altura continua presa na baixa.',
  ],
  'trapping-rain-water': [
    'Em cada posição, a água acumulada é `min(maior à esquerda, maior à direita) - altura`.',
    'Pré-calcular os máximos de cada lado funciona em O(n) de espaço. Dá para fazer com dois ponteiros e O(1).',
    'Com dois ponteiros, avance o lado com o máximo menor: aquele lado já sabe qual é o seu limite, porque o outro lado tem uma parede pelo menos tão alta.',
  ],

  // Sliding Window
  'best-time-to-buy-and-sell-stock': [
    'Você vende num dia e precisa ter comprado antes. Para cada dia de venda, qual seria a melhor compra?',
    'Guarde o menor preço visto até agora e calcule o lucro de vender hoje.',
    'Uma passada, duas variáveis: menor preço e melhor lucro. Se o preço só cai, a resposta é 0.',
  ],
  'longest-substring-without-repeating-characters': [
    'Mantenha uma janela que nunca tem caracteres repetidos.',
    'Expanda a direita; quando o novo caractere já estiver na janela, encolha a esquerda até ele sair.',
    'Guardando a última posição de cada caractere, a esquerda pode pular direto para `última + 1` (só se isso avançar a esquerda).',
  ],
  'longest-repeating-character-replacement': [
    'Numa janela, o número de trocas necessárias é `tamanho - (frequência da letra mais comum)`.',
    'Expanda a janela enquanto as trocas cabem em `k`; quando passar, avance a esquerda.',
    'Não precisa recalcular a frequência máxima ao encolher: um máximo desatualizado nunca deixa a resposta crescer errado.',
  ],
  'permutation-in-string': [
    'Uma permutação de `s1` é qualquer trecho de `s2` com as mesmas contagens de letras.',
    'Deslize uma janela de tamanho fixo `len(s1)` sobre `s2`, atualizando as contagens ao entrar e sair.',
    'Para comparar em O(1), mantenha quantas das 26 letras já batem entre as duas contagens.',
  ],
  'minimum-window-substring': [
    'Expanda até a janela conter tudo de `t`; depois encolha para achar a menor possível.',
    'Conte o que falta: um mapa de necessidades e um contador de letras ainda não satisfeitas.',
    'Atualize a melhor resposta enquanto a janela é válida, antes de remover a letra da esquerda. Cuidado com letras repetidas em `t`.',
  ],

  // Prefix Sum
  'range-sum-query-immutable': [
    'Muitas consultas no mesmo array: vale pré-processar uma vez.',
    'Guarde `prefixo[i]` = soma dos `i` primeiros elementos.',
    'A soma de `[l, r]` é `prefixo[r + 1] - prefixo[l]`. Um prefixo com um 0 na frente elimina casos especiais.',
  ],
  'find-pivot-index': [
    'No pivô, a soma à esquerda é igual à soma à direita.',
    'Calcule o total uma vez. A soma à direita de `i` é `total - esquerda - nums[i]`.',
    'Atualize a soma da esquerda só depois de testar o índice atual. Retorne o primeiro pivô encontrado.',
  ],
  'subarray-sum-equals-k': [
    'Com negativos, janela deslizante não funciona: a soma não cresce de forma monótona.',
    'Um subarray `(j, i]` soma `k` quando `prefixo[i] - prefixo[j] = k`, ou seja, `prefixo[j] = prefixo[i] - k`.',
    'Conte num hash map quantas vezes cada prefixo apareceu, começando com `{0: 1}` para os subarrays que começam no índice 0.',
  ],
  'contiguous-array': [
    'Troque cada 0 por -1: um trecho com o mesmo número de 0s e 1s passa a ter soma 0.',
    'Soma zero entre dois pontos significa prefixos iguais nesses pontos.',
    'Guarde só a primeira vez que cada prefixo aparece (para maximizar o comprimento), com o prefixo 0 no índice -1.',
  ],

  // Stack
  'valid-parentheses': [
    'O último parêntese aberto é o primeiro que precisa ser fechado.',
    'Empilhe os de abertura; ao ver um de fechamento, o topo tem que ser o par correspondente.',
    'Falha se a pilha estiver vazia num fechamento ou sobrar algo no fim.',
  ],
  'min-stack': [
    'O mínimo muda quando você empilha um valor menor e volta ao anterior quando ele sai.',
    'Guarde junto de cada elemento o mínimo da pilha até ele (ou use uma segunda pilha de mínimos).',
    'Assim `getMin` só olha o topo: todas as operações ficam O(1).',
  ],
  'evaluate-reverse-polish-notation': [
    'Na notação polonesa reversa, cada operador usa os dois valores mais recentes.',
    'Números vão para a pilha; um operador desempilha dois, calcula e empilha o resultado.',
    'A ordem importa: o primeiro desempilhado é o operando da direita. A divisão trunca em direção ao zero.',
  ],
  'daily-temperatures': [
    'Para cada dia, você quer o próximo dia mais quente: é o "próximo elemento maior".',
    'Mantenha uma pilha de índices com temperaturas decrescentes, ainda sem resposta.',
    'Quando chega um dia mais quente, desempilhe todos os mais frios: a resposta de cada um é a diferença de índices.',
  ],
  'largest-rectangle-in-histogram': [
    'Para cada barra como altura mínima, o retângulo vai até a primeira barra menor de cada lado.',
    'Uma pilha monotônica crescente acha esses limites: ao desempilhar uma barra, a barra atual é o limite direito e o novo topo, o esquerdo.',
    'Adicione uma barra de altura 0 no fim para esvaziar a pilha e calcular o que sobrou.',
  ],

  // Binary Search
  'binary-search': [
    'Array ordenado: compare com o meio e descarte metade a cada passo.',
    'Mantenha `lo` e `hi`; se o meio for menor que o alvo, `lo = meio + 1`, senão `hi = meio - 1`.',
    'Use `lo <= hi` como condição e calcule o meio como `lo + (hi - lo) / 2` para evitar estouro.',
  ],
  'search-a-2d-matrix': [
    'Lida linha após linha, a matriz é um único array ordenado.',
    'Faça uma busca binária em `0..m*n - 1` e converta o índice: linha `i / n`, coluna `i % n`.',
    'Alternativa: uma busca binária para achar a linha e outra dentro dela. As duas são O(log(m·n)).',
  ],
  'koko-eating-bananas': [
    'Se uma velocidade dá conta, qualquer velocidade maior também dá: a resposta é monótona.',
    'Busque binariamente a velocidade entre 1 e o maior monte, testando se ela termina em `h` horas.',
    'As horas para um monte são `ceil(monte / k)`, ou `(monte + k - 1) // k` em inteiros. Procure a menor velocidade que funciona.',
  ],
  'find-minimum-in-rotated-sorted-array': [
    'O mínimo é o ponto onde a rotação "quebra" a ordem.',
    'Compare o meio com o elemento da direita: se `meio > direita`, o mínimo está à direita do meio.',
    'Senão, o mínimo está no meio ou à esquerda: `hi = meio` (não `meio - 1`). Pare quando `lo == hi`.',
  ],
  'search-in-rotated-sorted-array': [
    'Em qualquer corte, pelo menos uma das metades está ordenada.',
    'Descubra qual metade está ordenada comparando `nums[lo]` com `nums[meio]`.',
    'Se o alvo cabe no intervalo da metade ordenada, vá para ela; senão, vá para a outra.',
  ],

  // Linked List
  'reverse-linked-list': [
    'Cada nó só precisa passar a apontar para o anterior.',
    'Use três ponteiros: `prev`, `curr` e `next`. Guarde o próximo antes de mudar `curr.next`.',
    'No fim, `prev` é a nova cabeça. A versão recursiva também existe, mas usa O(n) de pilha.',
  ],
  'merge-two-sorted-lists': [
    'Compare as duas cabeças: a menor entra na resposta.',
    'Um nó sentinela (dummy) no início evita tratar a cabeça como caso especial.',
    'Quando uma lista acabar, ligue o resto da outra de uma vez.',
  ],
  'linked-list-cycle': [
    'Guardar nós visitados num set funciona, mas usa O(n) de memória.',
    'Dois ponteiros: o lento anda 1, o rápido anda 2. Se houver ciclo, eles se encontram.',
    'Confira `fast` e `fast.next` antes de avançar, senão você acessa null.',
  ],
  'reorder-list': [
    'A nova ordem intercala a primeira metade com a segunda metade invertida.',
    'Três passos: ache o meio (lento/rápido), inverta a segunda metade, intercale as duas.',
    'Corte a ligação no meio (`slow.next = null`) antes de inverter, senão a lista vira um ciclo.',
  ],
  'remove-nth-node-from-end-of-list': [
    'Dá para fazer em uma passada se um ponteiro estiver n nós à frente do outro.',
    'Avance o primeiro n passos; depois mova os dois juntos até o primeiro chegar ao fim.',
    'Comece os dois num nó sentinela antes da cabeça: assim remover a própria cabeça funciona igual.',
  ],
  'lru-cache': [
    'Você precisa de acesso por chave em O(1) e de saber qual chave foi usada há mais tempo.',
    'Combine um hash map (chave → nó) com uma lista duplamente ligada na ordem de uso.',
    'Em cada `get` ou `put`, mova o nó para a frente; ao estourar a capacidade, remova o do fim (e do mapa). Nós sentinela nas pontas simplificam.',
  ],

  // Trees: DFS
  'invert-binary-tree': [
    'Inverter a árvore é trocar os filhos de cada nó.',
    'Recursão: inverta as subárvores e troque esquerda com direita.',
    'Caso base: nó nulo retorna nulo. Qualquer ordem de visita funciona, desde que todos os nós sejam trocados uma vez.',
  ],
  'maximum-depth-of-binary-tree': [
    'A profundidade de um nó depende só da profundidade dos filhos.',
    '`profundidade(nó) = 1 + max(profundidade(esq), profundidade(dir))`.',
    'Nó nulo tem profundidade 0. Uma BFS contando níveis também resolve.',
  ],
  'same-tree': [
    'Duas árvores são iguais se as raízes são iguais e as subárvores também.',
    'Compare recursivamente: valores e os pares (esq, esq) e (dir, dir).',
    'Trate os nulos primeiro: dois nulos são iguais; só um nulo, diferentes.',
  ],
  'diameter-of-binary-tree': [
    'O maior caminho passando por um nó é a altura da esquerda mais a altura da direita.',
    'Faça uma DFS que retorna a altura e, no caminho, atualiza uma resposta global com `esq + dir`.',
    'O diâmetro conta arestas, não nós. E ele nem sempre passa pela raiz, por isso a resposta é global.',
  ],
  'lowest-common-ancestor-of-a-binary-search-tree': [
    'Use a propriedade da BST: menores à esquerda, maiores à direita.',
    'Se os dois valores forem menores que o nó, desça para a esquerda; se forem maiores, para a direita.',
    'No primeiro nó em que eles se separam (ou que é um deles), está o ancestral comum. Não precisa de recursão.',
  ],
  'validate-binary-search-tree': [
    'Comparar só com os filhos diretos não basta: a regra vale para toda a subárvore.',
    'Desça levando o intervalo válido `(mín, máx)`; à esquerda, o máximo vira o valor do nó; à direita, o mínimo.',
    'Alternativa: a travessia in-order de uma BST é estritamente crescente. Cuidado com valores iguais e com os limites do tipo inteiro.',
  ],
  'kth-smallest-element-in-a-bst': [
    'A travessia in-order de uma BST visita os valores em ordem crescente.',
    'Faça a in-order contando os nós visitados; o k-ésimo é a resposta.',
    'Com uma pilha iterativa, você para assim que chegar ao k-ésimo, sem percorrer o resto.',
  ],
  'binary-tree-maximum-path-sum': [
    'Um caminho "dobra" em no máximo um nó; a partir dele, desce por um lado de cada vez.',
    'A DFS retorna o melhor ganho descendo por um lado só: `nó + max(0, esq, dir)`. A resposta global testa `nó + max(0, esq) + max(0, dir)`.',
    'Ignore ganhos negativos (use 0). Comece a resposta global com menos infinito: a árvore pode ser toda negativa.',
  ],

  // Trees: BFS
  'binary-tree-level-order-traversal': [
    'Visitar por níveis é exatamente o que uma fila faz.',
    'BFS a partir da raiz, enfileirando os filhos de cada nó.',
    'Para separar os níveis, anote o tamanho da fila no começo de cada nível e processe exatamente essa quantidade.',
  ],
  'binary-tree-right-side-view': [
    'Olhando pela direita, você vê um nó por nível: o último dele.',
    'Faça a BFS por níveis e guarde o último nó de cada um.',
    'Alternativa em DFS: visite a direita antes da esquerda e guarde o primeiro nó de cada profundidade.',
  ],

  // Heap
  'kth-largest-element-in-a-stream': [
    'Você só precisa dos k maiores vistos até agora.',
    'Mantenha um min-heap de tamanho k: o topo é o k-ésimo maior.',
    'Ao adicionar, insira e, se passar de k, remova o topo. Cada operação custa O(log k).',
  ],
  'last-stone-weight': [
    'A cada rodada você precisa das duas maiores pedras.',
    'Um max-heap entrega a maior em O(log n). Em linguagens com min-heap, guarde os valores negativos.',
    'Se as duas forem diferentes, a diferença volta para o heap. Pare quando sobrar no máximo uma pedra.',
  ],
  'k-closest-points-to-origin': [
    'Para comparar distâncias, não precisa da raiz quadrada: `x² + y²` basta.',
    'Mantenha um max-heap de tamanho k pela distância: se um ponto novo for mais perto que o topo, ele entra.',
    'Isso custa O(n log k). Quickselect resolve em O(n) em média.',
  ],
  'kth-largest-element-in-an-array': [
    'Ordenar resolve em O(n log n). Dá para fazer melhor.',
    'Min-heap de tamanho k: no fim, o topo é o k-ésimo maior, em O(n log k).',
    'Quickselect particiona como o quicksort, mas segue só o lado que contém a posição `n - k`: O(n) em média. Escolha o pivô aleatório.',
  ],
  'find-median-from-data-stream': [
    'A mediana separa a metade menor da metade maior.',
    'Dois heaps: um max-heap com a metade menor e um min-heap com a metade maior.',
    'Depois de cada inserção, rebalanceie para que os tamanhos difiram no máximo em 1. A mediana sai dos topos.',
  ],

  // Intervals
  'merge-intervals': [
    'Ordenados pelo início, só o último intervalo mesclado pode se sobrepor ao próximo.',
    'Ordene; se o início do atual for ≤ fim do último na resposta, estenda o fim; senão, abra um novo.',
    'Ao estender, use `max` dos fins: o novo intervalo pode estar inteiro dentro do anterior.',
  ],
  'insert-interval': [
    'A lista já está ordenada e sem sobreposição: dá para fazer em uma passada.',
    'Três fases: copie os que terminam antes do novo, mescle os que se sobrepõem a ele, copie o resto.',
    'Na fase de mescla, o novo intervalo cresce com `min` dos inícios e `max` dos fins.',
  ],
  'non-overlapping-intervals': [
    'Remover o mínimo é o mesmo que manter o máximo de intervalos sem sobreposição.',
    'Ordene pelo fim e escolha gulosamente o que termina primeiro: ele deixa mais espaço para os próximos.',
    'Conte os que começam antes do fim do último escolhido: esses são os removidos. Intervalos que só se tocam não se sobrepõem.',
  ],

  // Backtracking
  subsets: [
    'Cada elemento tem duas escolhas: entra ou não entra.',
    'Backtracking: a partir do índice `i`, adicione `nums[i]`, recurse com `i + 1`, depois remova (desfaça a escolha).',
    'Guarde uma cópia do subconjunto atual em cada chamada (não a referência). São 2ⁿ subconjuntos.',
  ],
  permutations: [
    'Uma permutação escolhe, em cada posição, um elemento ainda não usado.',
    'Backtracking com um array de usados: marque, recurse, desmarque.',
    'Quando o caminho tiver o tamanho do array, copie-o para a resposta. São n! permutações.',
  ],
  'combination-sum': [
    'Cada número pode ser usado várias vezes, mas a ordem não importa.',
    'Recurse a partir de um índice `inicio`: tente cada `candidatos[i]` com `i >= inicio`, passando `i` de novo (pode repetir).',
    'Ordene e pare o laço quando o candidato passar do que falta: poda grande.',
  ],
  'generate-parentheses': [
    'Uma sequência é válida se você nunca fecha mais do que abriu.',
    'Recurse adicionando "(" se ainda houver aberturas sobrando, e ")" se `fechados < abertos`.',
    'Pare quando usar os n pares. Assim você só gera sequências válidas, sem filtrar depois.',
  ],
  'letter-combinations-of-a-phone-number': [
    'Cada dígito oferece 3 ou 4 letras; a resposta é o produto dessas escolhas.',
    'Recurse dígito a dígito, tentando cada letra e voltando.',
    'Entrada vazia deve retornar lista vazia, não `[""]`.',
  ],
  'word-search': [
    'De cada célula que bate com a primeira letra, tente seguir a palavra pelos vizinhos.',
    'DFS com backtracking: marque a célula como visitada, explore as 4 direções, desmarque ao voltar.',
    'Pare cedo quando a letra não bate. Marcar no próprio tabuleiro (ex.: trocar por "#") economiza memória.',
  ],

  // Graphs
  'flood-fill': [
    'Pinte a região conectada que tem a mesma cor do pixel inicial.',
    'DFS ou BFS a partir do pixel, visitando vizinhos com a cor original.',
    'Se a cor nova for igual à original, retorne direto: senão a busca nunca termina.',
  ],
  'number-of-islands': [
    'Cada ilha é um componente conectado de "1"s.',
    'Percorra a grade; ao achar terra não visitada, conte uma ilha e afunde toda ela com DFS/BFS.',
    'Afundar (trocar por "0") serve como marca de visitado sem memória extra.',
  ],
  'clone-graph': [
    'O grafo pode ter ciclos: você precisa lembrar quem já foi copiado.',
    'Mapa de nó original → cópia. Ao visitar um nó, crie a cópia e depois ligue as cópias dos vizinhos.',
    'Registre a cópia no mapa antes de visitar os vizinhos, senão um ciclo cria cópias duplicadas.',
  ],
  'rotting-oranges': [
    'A podridão se espalha em ondas, um minuto por vez: é uma BFS.',
    'Comece com todas as laranjas podres na fila ao mesmo tempo (BFS de múltiplas fontes).',
    'Cada nível da BFS é um minuto. Se sobrar laranja fresca no fim, a resposta é -1.',
  ],

  // Topological Sort
  'course-schedule': [
    'Dá para fazer todos os cursos se, e só se, os pré-requisitos não formam um ciclo.',
    'Kahn: conte o grau de entrada de cada curso, comece pela fila dos que têm grau 0 e vá liberando os dependentes.',
    'Se o número de cursos processados for menor que o total, há ciclo. Uma DFS com três estados também detecta.',
  ],
  'course-schedule-ii': [
    'É o mesmo problema anterior, mas pedindo a ordem.',
    'A ordem em que o algoritmo de Kahn tira os cursos da fila já é uma ordem válida.',
    'Se não processar todos os cursos, há ciclo: retorne lista vazia.',
  ],

  // Union-Find
  'find-if-path-exists-in-graph': [
    'Existe caminho se os dois vértices estão no mesmo componente.',
    'BFS/DFS a partir da origem resolve; Union-Find também: una as arestas e compare as raízes.',
    'Se origem e destino forem o mesmo vértice, a resposta é verdadeira.',
  ],
  'number-of-provinces': [
    'Cada província é um componente conectado da matriz de adjacência.',
    'Union-Find: comece com n componentes e, a cada união que junta conjuntos diferentes, subtraia 1.',
    'A matriz é simétrica: basta olhar `j > i`. DFS contando componentes também funciona.',
  ],
  'redundant-connection': [
    'Uma árvore com uma aresta a mais tem exatamente um ciclo.',
    'Processe as arestas em ordem com Union-Find: a primeira aresta cujos vértices já estão no mesmo conjunto fecha o ciclo.',
    'Como a resposta deve ser a última aresta do ciclo na entrada, a primeira que falha na ordem é exatamente ela.',
  ],

  // Trie
  'implement-trie-prefix-tree': [
    'Cada nó representa um prefixo e tem um filho por letra possível.',
    'Um nó guarda um mapa (ou array de 26) de filhos e um marcador de fim de palavra.',
    '`search` exige o marcador no último nó; `startsWith` só exige que o caminho exista.',
  ],
  'design-add-and-search-words-data-structure': [
    'É uma trie, mas o "." pode casar com qualquer letra.',
    'Na busca, letras normais seguem um filho; o "." tenta todos os filhos recursivamente.',
    'Pare cedo quando um ramo falhar. Só aceite no fim se o nó for fim de palavra.',
  ],
  'word-search-ii': [
    'Buscar cada palavra separadamente repete trabalho: monte uma trie com todas elas.',
    'Faça a DFS no tabuleiro andando na trie junto; se o prefixo não existir, pare.',
    'Ao achar uma palavra, registre e apague a marca para não repetir. Podar nós sem filhos acelera muito.',
  ],

  // Greedy
  'maximum-subarray': [
    'Uma soma acumulada negativa só atrapalha o que vem depois.',
    'Kadane: em cada posição, ou você continua o subarray anterior ou começa de novo: `atual = max(x, atual + x)`.',
    'Guarde o melhor visto. Comece com o primeiro elemento (não com 0), porque tudo pode ser negativo.',
  ],
  'jump-game': [
    'Você não precisa saber o caminho, só até onde consegue chegar.',
    'Guarde o alcance máximo; em cada índice alcançável, atualize `alcance = max(alcance, i + nums[i])`.',
    'Se algum índice ficar além do alcance, você travou. Se o alcance cobrir o último, dá para chegar.',
  ],
  'jump-game-ii': [
    'Pense em níveis: todos os índices alcançáveis com 1 salto, depois com 2, e assim por diante.',
    'Mantenha o fim do nível atual e o alcance máximo do próximo; ao passar do fim, conte um salto.',
    'Não percorra o último índice: ao chegar nele, você já não precisa de outro salto.',
  ],
  'partition-labels': [
    'Uma parte só pode terminar depois da última ocorrência de cada letra que ela contém.',
    'Primeiro, anote a última posição de cada letra.',
    'Percorra estendendo o fim da parte atual para a última ocorrência da letra lida; quando `i` chegar ao fim, feche a parte.',
  ],

  // DP 1D
  'climbing-stairs': [
    'Para chegar ao degrau n, você veio do degrau n-1 ou do n-2.',
    '`maneiras(n) = maneiras(n-1) + maneiras(n-2)`: é Fibonacci.',
    'Só os dois últimos valores importam: duas variáveis bastam, O(1) de espaço.',
  ],
  'min-cost-climbing-stairs': [
    'O custo para chegar a um degrau depende dos dois anteriores.',
    '`custo(i) = cost[i] + min(custo(i-1), custo(i-2))`, começando dos degraus 0 ou 1.',
    'O topo fica depois do último degrau: a resposta é o mínimo entre os dois últimos.',
  ],
  'house-robber': [
    'Em cada casa: roubar (e pular a anterior) ou não roubar.',
    '`melhor(i) = max(melhor(i-1), melhor(i-2) + nums[i])`.',
    'Duas variáveis bastam. Cuidado com arrays de tamanho 1.',
  ],
  'coin-change': [
    'Guloso (sempre a maior moeda) falha em casos como moedas [1, 3, 4] e valor 6.',
    '`dp[v] = 1 + min(dp[v - moeda])` para cada moeda que cabe em v, com `dp[0] = 0`.',
    'Inicialize com "infinito" e, no fim, retorne -1 se `dp[valor]` continuar infinito.',
  ],
  'word-break': [
    'Um prefixo é quebrável se ele termina com uma palavra do dicionário e o que vem antes também é quebrável.',
    '`dp[i]` = os primeiros i caracteres podem ser quebrados. `dp[0] = true`.',
    'Para cada `i`, teste os cortes `j < i` com `dp[j]` verdadeiro e `s[j:i]` no dicionário (use um set).',
  ],
  'longest-increasing-subsequence': [
    '`dp[i]` = maior subsequência crescente que termina em i; olhe todos os `j < i` menores. Isso é O(n²).',
    'Para O(n log n), guarde em `caudas[k]` o menor final possível de uma subsequência de tamanho k + 1.',
    'Para cada número, ache com busca binária a primeira cauda ≥ ele e substitua (ou adicione no fim). O tamanho de `caudas` é a resposta.',
  ],

  // DP 2D
  'unique-paths': [
    'Você só chega a uma célula vindo de cima ou da esquerda.',
    '`caminhos[i][j] = caminhos[i-1][j] + caminhos[i][j-1]`, com 1 na primeira linha e coluna.',
    'Uma única linha reaproveitada basta. Também dá para resolver com combinação: C(m+n-2, m-1).',
  ],
  'minimum-path-sum': [
    'Igual a contar caminhos, mas trocando soma por mínimo.',
    '`dp[i][j] = grid[i][j] + min(de cima, da esquerda)`.',
    'A primeira linha e a primeira coluna só têm um caminho: são somas acumuladas.',
  ],
  'longest-common-subsequence': [
    'Compare os últimos caracteres: se forem iguais, eles entram na resposta.',
    '`dp[i][j] = dp[i-1][j-1] + 1` se `a[i-1] == b[j-1]`, senão `max(dp[i-1][j], dp[i][j-1])`.',
    'Use uma linha e uma coluna extras de zeros para o caso das strings vazias.',
  ],
  'edit-distance': [
    'Olhe o último caractere de cada palavra: se forem iguais, não custa nada.',
    'Senão, é 1 + o mínimo entre inserir `dp[i][j-1]`, remover `dp[i-1][j]` e trocar `dp[i-1][j-1]`.',
    'Base: transformar um prefixo de tamanho i em string vazia custa i (e vice-versa).',
  ],

  // Bit Manipulation
  'single-number': [
    'Todo número aparece duas vezes, menos um. Que operação faz pares se anularem?',
    'XOR: `x ^ x = 0` e `x ^ 0 = x`, e a ordem não importa.',
    'XOR de todos os elementos dá o número sozinho, em O(n) e O(1) de espaço.',
  ],
  'number-of-1-bits': [
    'Dá para testar bit a bit com `n & 1` e deslocar.',
    '`n & (n - 1)` apaga o bit 1 mais baixo de n.',
    'Conte quantas vezes dá para fazer isso até n virar 0: o laço roda uma vez por bit 1.',
  ],
  'counting-bits': [
    'Calcular cada número do zero repete trabalho.',
    'O número de bits de `i` é o de `i >> 1` mais o último bit (`i & 1`).',
    'Preencha o array de 0 a n usando valores já calculados: O(n).',
  ],
  'missing-number': [
    'Os números deveriam ser exatamente 0..n.',
    'A soma esperada é `n(n+1)/2`; a diferença para a soma real é o que falta.',
    'Sem risco de estouro: XOR de todos os índices 0..n com todos os valores deixa só o número ausente.',
  ],

  // Matrix & Math
  'rotate-image': [
    'Girar 90° no sentido horário dá para decompor em duas operações simples.',
    'Transponha a matriz (troque `[i][j]` com `[j][i]`) e depois inverta cada linha.',
    'Na transposição, percorra só `j > i`, senão você desfaz as trocas.',
  ],
  'spiral-matrix': [
    'A espiral percorre as bordas de fora para dentro.',
    'Mantenha quatro limites (top, bottom, left, right): percorra um lado e encolha aquele limite.',
    'Depois da linha de cima e da coluna da direita, confira se ainda há linha/coluna antes de voltar, senão você repete elementos em matrizes não quadradas.',
  ],
  'set-matrix-zeroes': [
    'Zerar na hora espalha zeros que não existiam. Primeiro marque, depois zere.',
    'Guardar linhas e colunas a zerar em conjuntos usa O(m + n) de espaço.',
    'Para O(1): use a primeira linha e a primeira coluna como marcadores, com duas flags para saber se elas mesmas devem ser zeradas.',
  ],
};
