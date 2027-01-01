export const topics = [
  'Arrays',
  'Linked Lists',
  'Stacks',
  'Queues',
  'Trees',
  'Graphs',
  'Hashing',
  'Sorting',
  'Binary Search',
];
export const levels = ['Easy', 'Medium', 'Hard'];
export type Lang = 'C++' | 'C' | 'Java';
export type Data = (number | null)[] | number[][] | string;
export type Output = number | number[];
export type Test = [Data, Output, number?];
type Shape = 'array' | 'tree' | 'list' | 'graph' | 'string';
export type Problem = {
  id: string;
  title: string;
  topic: string;
  level: string;
  text: string;
  constraints: string[];
  hint: string;
  logic: string;
  complexity: string;
  tests: Test[];
  shape: Shape;
  arg?: string;
  output: 'array' | 'int' | 'list' | 'inplace';
};
export const problems: Problem[] = [];
function add(
  topic: number,
  level: number,
  title: string,
  id: string,
  text: string,
  constraints: string,
  hint: string,
  logic: string,
  complexity: string,
  tests: Test[],
  arg?: string,
  output: Problem['output'] = 'int',
) {
  const shape =
    topic === 1
      ? 'list'
      : topic === 4
        ? 'tree'
        : topic === 5
          ? 'graph'
          : typeof tests[0][0] === 'string'
            ? 'string'
            : 'array';
  problems.push({
    id,
    title,
    topic: topics[topic],
    level: levels[level],
    text,
    constraints: constraints.split('|'),
    hint,
    logic,
    complexity,
    tests,
    shape,
    arg,
    output,
  });
}
const arr = '1 ≤ nums.length ≤ 1000|−1000 ≤ nums[i] ≤ 1000';
const list = '0 ≤ nodes ≤ 1000|−1000 ≤ node.val ≤ 1000';
const tree = '0 ≤ nodes ≤ 1000|−1000 ≤ node.val ≤ 1000';
const graph = '1 ≤ n ≤ 16|Vertices 0 se n − 1 tak numbered hain.';
add(
  0,
  0,
  'Two Sum',
  'twoSum',
  'Ek integer array `nums` aur ek integer `target` diya hai. Aise do numbers ke indices return karo jinka sum `target` ke barabar ho.\nHar input ka exactly ek solution hai. Ek hi element ko do baar use nahi kar sakte.',
  '2 ≤ nums.length ≤ 10⁴|−10⁹ ≤ nums[i], target ≤ 10⁹|Indices 0 se start hote hain. Order koi bhi ho sakta hai.',
  'Ek number fix kar lo. Target tak pahunchne ke liye doosra number kitna hona chahiye?',
  'Har value x ke liye pehle target − x ko purani values mein dhoondo. Match mile toh dono indices return karo. Pehle lookup karoge, phir current index save karoge, toh ek index do baar use nahi hoga.',
  'Java / C++ hash map • average O(n) time, O(n) space. C pair scan • O(n²) time, O(1) extra space.',
  [
    [[3, 2, 4, 8, 7, 11], [1, 4], 9],
    [[3, 2, 4], [1, 2], 6],
    [[3, 3], [0, 1], 6],
    [[-5, 2, 11, -1], [0, 3], -6],
    [[0, 9, 0], [0, 2], 0],
    [[10, 4, 2, 8], [1, 2], 6],
    [[1000000000, 4, -1000000000], [0, 2], 0],
  ],
  'target',
  'array',
);
add(
  0,
  0,
  'Move Zeroes',
  'moveZeroes',
  'Array `nums` ke saare zero end mein shift karo. Baaki numbers ka relative order same rehna chahiye. Original array mein hi changes karo.',
  arr,
  'Agar next non-zero number milta hai, uske liye pehli khaali position kaunsi hogi?',
  'Ek write index rakho. Har non-zero ko wahan likh kar index badhao. Scan ke baad bachi positions par zero likh do.',
  'O(n) time, O(1) extra space.',
  [
    [
      [0, 1, 0, 3, 12],
      [1, 3, 12, 0, 0],
    ],
    [[0], [0]],
    [
      [1, 0, 2],
      [1, 2, 0],
    ],
    [
      [0, 0],
      [0, 0],
    ],
    [
      [1, 2],
      [1, 2],
    ],
    [
      [0, -1, 0, -1],
      [-1, -1, 0, 0],
    ],
  ],
  undefined,
  'inplace',
);
add(
  0,
  1,
  'Maximum Subarray',
  'maxSubArray',
  'Ek non-empty contiguous subarray choose karo jiska sum maximum ho. Sirf uska sum return karo.',
  arr,
  'Current element se naya subarray shuru karna better hai ya purane sum ko extend karna?',
  'Har position par ending sum ko current value aur previous sum + current ke maximum se update karo. Global best ko first element se start karo, taaki negative inputs bhi sahi rahen.',
  'O(n) time, O(1) space.',
  [
    [[-2, 1, -3, 4, -1, 2, 1, -5, 4], 6],
    [[1], 1],
    [[5, 4, -1, 7, 8], 23],
    [[-8, -2, -3], -2],
    [[0, 0], 0],
    [[2, -1, 2, 3, -9], 6],
  ],
);
add(
  0,
  2,
  'Trapping Rain Water',
  'trap',
  'Har number ek unit-wide bar ki height hai. Baarish ke baad saare bars ke beech kitni units paani rukega?',
  '1 ≤ nums.length ≤ 1000|0 ≤ nums[i] ≤ 1000',
  'Kisi bar ke upar water level decide karne ke liye left aur right ki tallest walls ko dekho.',
  'Dono ends se pointers chalao. Chhoti boundary wali side process karo. Us side ki ab tak ki maximum height aur current height ka difference answer mein jodo.',
  'O(n) time, O(1) space.',
  [
    [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], 6],
    [[4, 2, 0, 3, 2, 5], 9],
    [[2, 0, 2], 2],
    [[1], 0],
    [[3, 2, 1], 0],
    [[5, 0, 1, 0, 5], 14],
  ],
);
add(
  1,
  0,
  'Length of a Linked List',
  'listLength',
  'Singly linked list ke `head` se start karke total nodes count karo. Empty list ka answer 0 hai.',
  list,
  'Last node ke next pointer mein kya hota hai?',
  'Jab tak current node valid hai, count ko ek badhao aur next par move karo. Null par ruk jao.',
  'O(n) time, O(1) space.',
  [
    [[5, 8, 4, 1], 4],
    [[], 0],
    [[2], 1],
    [[1, 1, 1], 3],
    [[0, 0], 2],
    [[6, -1, 0, 3, 3], 5],
  ],
);
add(
  1,
  0,
  'Middle of a Linked List',
  'middleValue',
  'Linked list ke middle node ki value return karo. Agar do middle nodes hain toh second wale ki value chahiye.',
  '1 ≤ nodes ≤ 1000|−1000 ≤ node.val ≤ 1000',
  'Do pointers alag speed se chalenge toh fast pointer ke end par pahunchte waqt slow kahan hoga?',
  'Slow ko ek step aur fast ko do steps move karo. Fast ya uska next null hote hi slow middle par hoga.',
  'O(n) time, O(1) space.',
  [
    [[1, 2, 3, 4, 5], 3],
    [[1, 2, 3, 4], 3],
    [[9], 9],
    [[7, 8], 8],
    [[0, 4, -1, 8, 2], -1],
    [[3, 3, 3], 3],
  ],
);
add(
  1,
  1,
  'Reverse a Linked List',
  'reverseList',
  'List ke links reverse karke naya head return karo. Existing nodes ka hi use karo. Empty input ke liye null return karo.',
  list,
  'Current node ka link reverse karne se pehle kis pointer ko bachana zaroori hai?',
  'Previous ko null se start karo. Next ko save karo, current ka next previous par lagao, phir dono pointers aage badhao. Last previous naya head hai.',
  'O(n) time, O(1) space.',
  [
    [
      [1, 2, 3],
      [3, 2, 1],
    ],
    [[], []],
    [[5], [5]],
    [
      [2, 1],
      [1, 2],
    ],
    [
      [1, 1, 2],
      [2, 1, 1],
    ],
    [
      [3, -1, 0, 4],
      [4, 0, -1, 3],
    ],
  ],
  undefined,
  'list',
);
add(
  1,
  2,
  'Reverse Nodes in K-Groups',
  'reverseKGroup',
  'Har complete group of `k` nodes ko reverse karo aur naya head return karo. Last group mein k se kam nodes hain toh unka order same rakho.',
  list + '|1 ≤ k ≤ 1000',
  'Group reverse karne se pehle verify karo ki usmein k nodes available hain.',
  'Dummy head se group ke previous node ko track karo. Kth node tak walk karo. Agle group ka start save karke links reverse karo. Purana first node ab group ka tail hai.',
  'O(n) time, O(1) extra space.',
  [
    [[1, 2, 3, 4, 5], [2, 1, 4, 3, 5], 2],
    [[1, 2, 3, 4, 5], [3, 2, 1, 4, 5], 3],
    [[1], [1], 1],
    [[], [], 2],
    [[1, 2], [1, 2], 3],
    [[7, 8, 9, 5], [5, 9, 8, 7], 4],
  ],
  'k',
  'list',
);
add(
  2,
  0,
  'Valid Brackets',
  'validBrackets',
  'String `s` mein sirf (), [] aur {} brackets hain. Har opening bracket sahi order mein close hota hai toh 1 return karo, warna 0.',
  '0 ≤ s.length ≤ 1000|Empty string valid hai.',
  'Jo bracket sabse last mein open hua hai, wahi sabse pehle close hona chahiye.',
  'Opening bracket ko stack par push karo. Closing bracket aaye toh top ka matching type check karke pop karo. Empty stack se pop ya end mein leftover opening invalid hai.',
  'O(n) time, O(n) space.',
  [
    ['{[()]}', 1],
    ['([)]', 0],
    ['()[]{}', 1],
    [']', 0],
    ['((', 0],
    ['', 1],
  ],
);
add(
  2,
  1,
  'Next Greater Element',
  'nextGreater',
  'Har position ke liye right side ka pehla strictly greater number return karo. Agar aisa number na mile toh us jagah −1 rakho.',
  arr,
  'Right se scan karte waqt chhoti ya equal values future ke liye useful hain kya?',
  'Right se left jao. Stack se current se chhoti ya equal values hatao. Bacha hua top answer hai, empty ho toh −1. Ab current ko push karo.',
  'O(n) time, O(n) space.',
  [
    [
      [2, 1, 2, 4, 3],
      [4, 2, 4, -1, -1],
    ],
    [
      [4, 3, 2],
      [-1, -1, -1],
    ],
    [
      [1, 2, 3],
      [2, 3, -1],
    ],
    [[7], [-1]],
    [
      [2, 2, 5],
      [5, 5, -1],
    ],
    [
      [-4, -2, -3],
      [-2, -1, -1],
    ],
  ],
  undefined,
  'array',
);
add(
  2,
  1,
  'Daily Temperatures',
  'dailyTemperatures',
  'Har din ka temperature diya hai. Har index se next warmer day tak kitne din lagenge? Agar warmer day na ho toh 0 rakho.',
  '1 ≤ nums.length ≤ 1000|0 ≤ nums[i] ≤ 60',
  'Stack par temperatures ki jagah unke indices rakhne se kya fayda hoga?',
  'Unresolved days ke indices stack mein rakho. Current temperature zyada ho toh pichhle cooler days pop karo aur dono indices ka difference store karo.',
  'O(n) time, O(n) space.',
  [
    [
      [30, 31, 29, 35],
      [1, 2, 1, 0],
    ],
    [
      [30, 30],
      [0, 0],
    ],
    [
      [40, 35, 32],
      [0, 0, 0],
    ],
    [[28], [0]],
    [
      [1, 3, 2, 4],
      [1, 2, 1, 0],
    ],
    [
      [0, 0, 3],
      [2, 1, 0],
    ],
  ],
  undefined,
  'array',
);
add(
  2,
  2,
  'Largest Histogram Rectangle',
  'largestRectangle',
  'Har bar ki width 1 hai. Histogram ke andar banne wale sabse bade rectangle ka area return karo.',
  '1 ≤ nums.length ≤ 1000|0 ≤ nums[i] ≤ 1000',
  'Har height ko minimum maan kar dekho. Woh left aur right mein kitni door tak extend ho sakti hai?',
  'Increasing heights ke indices stack mein rakho. Chhoti height aate hi pop karo. Width current index aur naye stack top ke beech ka gap hai. End par height 0 maan kar bache bars process karo.',
  'O(n) time, O(n) space.',
  [
    [[2, 1, 5, 6, 2, 3], 10],
    [[2, 4], 4],
    [[2, 2, 2], 6],
    [[0], 0],
    [[2, 1, 2], 3],
    [[5, 4, 3, 2, 1], 9],
  ],
);
add(
  3,
  0,
  'Queue Front',
  'queueFront',
  'Empty queue par `nums` ke operations order mein lagao. Positive value enqueue karti hai. 0 aaye toh ek item dequeue karo, empty ho toh ignore karo. End par front value ya empty ho toh −1 do.',
  '1 ≤ nums.length ≤ 1000|0 ≤ nums[i] ≤ 1000',
  'Queue mein sabse pehle aaya item sabse pehle nikalta hai.',
  'Do indices se front aur next insertion point rakho. Non-empty queue mein dequeue par sirf front badhao.',
  'O(n) time, O(n) space.',
  [
    [[4, 7, 0, 9], 7],
    [[0, 0], -1],
    [[8, 0], -1],
    [[0, 2], 2],
    [[1, 1, 0, 0, 5], 5],
    [[4, 3], 4],
  ],
);
add(
  3,
  1,
  'Circular Queue',
  'circularQueue',
  'Capacity `k` ki empty circular queue par operations apply karo. Positive value ko enqueue karo. 0 par dequeue karo. Full par insert aur empty par delete ignore karo. End mein items front se rear tak return karo.',
  '1 ≤ nums.length ≤ 1000|1 ≤ k ≤ 1000|0 ≤ nums[i] ≤ 1000',
  'Array ke last index ke baad wapas index 0 par kaise aaoge?',
  'Front aur size rakho. Insert position (front + size) % k hai. Delete par front ko modulo k se aage le jao. Size se empty aur full distinguish karo.',
  'O(n + k) time, O(k) space.',
  [
    [[1, 2, 3, 0, 4], [2, 3, 4], 3],
    [[4, 8, 1], [4, 8], 2],
    [[0, 2, 0], [], 1],
    [[3, 0, 5, 6], [5], 1],
    [[4, 7, 0, 9, 0, 8], [9, 8], 2],
    [[0, 0], [], 4],
  ],
  'k',
  'array',
);
add(
  3,
  1,
  'Kth Largest Priority',
  'kthPriority',
  'Har task ka priority number diya hai. Higher number pehle process hota hai. `k`th processed task ki priority return karo. Duplicates ko alag tasks count karo.',
  arr + '|1 ≤ k ≤ nums.length',
  'Sirf k highest values rakho. Inmein sabse chhota item kaunsi rank par hai?',
  'Size k ka min-heap rakho. Nayi value push karo, size k se zyada ho toh minimum hatao. End mein heap ka root kth largest hai. C mein max ko k baar select bhi kar sakte ho.',
  'Heap • O(n log(k + 1)) time, O(k) space. Repeated selection • O(nk) time, O(1) space.',
  [
    [[3, 2, 1, 5, 6, 4], 5, 2],
    [[4, 4, 1], 4, 2],
    [[5], 5, 1],
    [[-5, -4], -5, 2],
    [[1, 2, 3], 3, 1],
    [[2, 8, 9, 8], 2, 4],
  ],
  'k',
);
add(
  3,
  2,
  'Shortest Subarray at Least K',
  'shortestAtLeast',
  'Negative values allowed hain. Sabse chhote non-empty contiguous subarray ki length return karo jiska sum kam se kam `k` hai. Agar possible na ho toh −1 do.',
  arr + '|1 ≤ k ≤ 10⁶',
  'Prefix sums ka difference subarray ka sum hai. Kaunsa purana prefix future windows ke liye bekaar ho jaata hai?',
  'Prefix indices ko increasing prefix sum ki deque mein rakho. Front se valid windows ka answer update karte hue pop karo. Back se current se bade ya equal prefixes hatao, phir current index push karo.',
  'O(n) time, O(n) space.',
  [
    [[2, -1, 2], 3, 3],
    [[1, 2], -1, 4],
    [[84, -37, 32, 40, 95], 3, 167],
    [[3], 1, 1],
    [[-4, -2], -1, 1],
    [[1, -1, 5], 1, 5],
  ],
  'k',
);
add(
  4,
  0,
  'Maximum Depth',
  'maxDepth',
  'Binary tree ke root se deepest leaf tak ke path par nodes count karo. Empty tree ki depth 0 hai.',
  tree,
  'Dono subtrees ki depths pata hain toh parent ka answer kaise milega?',
  'Null par 0 return karo. Current level ke liye left aur right ki maximum depth mein 1 add karo.',
  'O(n) time, O(h) recursion space.',
  [
    [[3, 9, 20, null, null, 15, 7], 3],
    [[], 0],
    [[8], 1],
    [[1, null, 2, null, null, null, 3], 3],
    [[7, 6, 8], 2],
    [[2, 1, null, 0], 3],
  ],
);
add(
  4,
  1,
  'Height-Balanced Tree',
  'isBalanced',
  'Har node par left aur right subtree ki heights ka difference at most 1 ho toh 1 return karo, warna 0. BST order check karna zaroori nahi hai.',
  tree,
  'Sirf root ko check karna kaafi hoga? Subtree imbalance upar kaise bhejoge?',
  'Postorder mein height calculate karo. Kisi child ka result −1 ho ya heights ka gap 1 se zyada ho toh −1 pass karo. Valid subtree ki height non-negative hogi.',
  'O(n) time, O(h) recursion space.',
  [
    [[3, 9, 20, null, null, 15, 7], 1],
    [[1, 2, null, 3], 0],
    [[], 1],
    [[8], 1],
    [[1, 2, 3, 4, null, 5, null, 6], 0],
    [[1, 2, 3, null, 4], 1],
  ],
);
add(
  4,
  1,
  'Diameter of a Tree',
  'diameter',
  'Binary tree ke kisi bhi do nodes ke beech longest path mein kitni edges hain? Path ko root se pass hona zaroori nahi hai.',
  tree,
  'Ek node se guzarne wala longest path uski dono subtree heights se kaise banega?',
  'Postorder mein har node ki child heights nikalo. Unka sum us node se guzarne wala diameter candidate hai. Global maximum update karo aur parent ko height do.',
  'O(n) time, O(h) recursion space.',
  [
    [[1, 2, 3, 4, 5], 3],
    [[1, 2], 1],
    [[], 0],
    [[1], 0],
    [[1, 2, 3, 4, 5, 6, 7], 4],
    [[1, 2, null, 3, 4, null, null, 5, null, null, 6], 4],
  ],
);
add(
  4,
  2,
  'Maximum Path Sum',
  'maxPathSum',
  'Binary tree mein kisi bhi non-empty simple path ka maximum sum return karo. Same node ko dobara use nahi kar sakte.',
  '1 ≤ nodes ≤ 1000|−1000 ≤ node.val ≤ 1000',
  'Parent kisi path ki sirf ek branch extend kar sakta hai. Kya current node par dono branches jod sakte ho?',
  'Har node par dono positive child gains aur node value se global best update karo. Parent ke liye sirf larger positive gain aur node value return karo. Best ko root ki value se start karo.',
  'O(n) time, O(h) recursion space.',
  [
    [[-10, 9, 20, null, null, 15, 7], 42],
    [[1, 2, 3], 6],
    [[-3], -3],
    [[-3, -1, -2], -1],
    [[1, -2, 3], 4],
    [[1, 2, null, 3, 4], 9],
  ],
);
function matrix(n: number, edges: number[][], directed = false) {
  const m = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (const [a, b] of edges) {
    m[a][b] = 1;
    if (!directed) m[b][a] = 1;
  }
  return m;
}
const triangle = matrix(3, [
    [0, 1],
    [1, 2],
    [0, 2],
  ]),
  chain = matrix(4, [
    [0, 1],
    [1, 2],
    [2, 3],
  ]),
  apart = matrix(4, [
    [0, 1],
    [2, 3],
  ]),
  solo = matrix(1, []),
  empty = matrix(3, []),
  star = matrix(5, [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
  ]);
add(
  5,
  0,
  'Degree of a Vertex',
  'degree',
  'Undirected graph ki adjacency matrix `graph` di hai. Vertex `v` se directly connected neighbours ki count return karo.',
  graph + '|Self-loops nahi hain.',
  'Ek vertex ke saare direct connections matrix ke kis part mein milenge?',
  'Row v mein har 1 ek incident edge dikhata hai. Row ke saare entries ka sum degree hai.',
  'O(n) time, O(1) space.',
  [
    [triangle, 2, 0],
    [chain, 1, 3],
    [solo, 0, 0],
    [empty, 0, 1],
    [apart, 1, 2],
    [star, 4, 0],
  ],
  'v',
);
add(
  5,
  1,
  'Connected Components',
  'components',
  'Undirected graph ki adjacency matrix mein kitne connected components hain? Isolated vertex bhi ek component hai.',
  graph,
  'Ek BFS ya DFS se sirf ek component cover hota hai. Phir next start kaise choose karoge?',
  'Har unvisited vertex se traversal start karo aur counter badhao. Traversal mein us component ke saare vertices visited mark karo.',
  'Matrix ke liye O(n²) time, O(n) extra space.',
  [
    [apart, 2],
    [triangle, 1],
    [empty, 3],
    [solo, 1],
    [star, 1],
    [
      matrix(6, [
        [0, 1],
        [1, 2],
        [3, 4],
      ]),
      3,
    ],
  ],
);
add(
  5,
  1,
  'Shortest Path with BFS',
  'shortestPath',
  'Unweighted undirected graph mein vertex 0 se vertex `target` tak minimum edges return karo. Agar target reachable nahi hai toh −1 do.',
  graph + '|0 ≤ target < n',
  'BFS ka har level source se kitni doori represent karta hai?',
  'Source ko distance 0 dekar queue mein daalo. Unvisited neighbour ko current distance + 1 assign karte hi mark karo aur enqueue karo. Unreached target ki distance −1 rahegi.',
  'O(n²) time, O(n) extra space.',
  [
    [chain, 3, 3],
    [apart, -1, 3],
    [solo, 0, 0],
    [triangle, 1, 2],
    [empty, -1, 1],
    [star, 1, 4],
  ],
  'target',
);
add(
  5,
  2,
  'Longest Path in a DAG',
  'longestDAG',
  'Directed acyclic graph ki adjacency matrix di hai. Kisi bhi vertex se start karke longest directed path ki length edges mein return karo.',
  graph + '|Graph mein directed cycle nahi hai.',
  'Jis node ki outdegree 0 hai usse longest path 0 hai. Predecessors ka answer kaise banega?',
  'Indegrees se zero-indegree nodes queue mein rakho. Topological order mein edges process karke neighbour ki best distance maximize karo. Kisi bhi node ka largest distance answer hai.',
  'O(n²) time, O(n) extra space.',
  [
    [
      matrix(
        4,
        [
          [0, 1],
          [0, 2],
          [2, 3],
        ],
        true,
      ),
      2,
    ],
    [empty, 0],
    [
      matrix(
        3,
        [
          [2, 1],
          [1, 0],
        ],
        true,
      ),
      2,
    ],
    [solo, 0],
    [
      matrix(
        5,
        [
          [1, 3],
          [3, 2],
          [2, 4],
          [1, 2],
        ],
        true,
      ),
      3,
    ],
    [
      matrix(
        4,
        [
          [1, 0],
          [2, 3],
        ],
        true,
      ),
      1,
    ],
  ],
);
add(
  6,
  0,
  'Contains Duplicate',
  'containsDuplicate',
  'Array mein koi bhi value kam se kam do baar aati hai toh 1 return karo. Sab unique hain toh 0 do.',
  arr,
  'Ab tak dekhi hui values ko kaise yaad rakhoge?',
  'Har number ko seen set ya frequency table mein check karo. Agar pehle se mila hai toh 1 do. Negative numbers ke liye table mein offset use karo.',
  'Bounded table • O(n + R) time, O(R) space. R = 2001.',
  [
    [[1, 2, 3, 1], 1],
    [[1, 2, 3, 4], 0],
    [[-2, -2], 1],
    [[0], 0],
    [[0, -1, 1], 0],
    [[1000, -1000, 1000], 1],
  ],
);
add(
  6,
  0,
  'First Unique Element',
  'firstUnique',
  'Original order mein pehli aisi value ka index return karo jo exactly ek baar aati hai. Agar koi nahi hai toh −1 do.',
  arr,
  'Frequency pata chalne ke baad bhi original order kyun important hai?',
  'First pass mein frequencies count karo. Second pass mein left se pehla index dhoondo jiski frequency 1 hai.',
  'O(n + R) time, O(R) space. R = 2001.',
  [
    [[4, 5, 4, 2, 5], 3],
    [[2, 2], -1],
    [[9], 0],
    [[0, -1, 0], 1],
    [[3, 1, 2, 1], 0],
    [[1, 2, 2, 1], -1],
  ],
);
add(
  6,
  1,
  'Subarray Sum Equals K',
  'subarraySum',
  'Kitne non-empty contiguous subarrays ka sum exactly `k` hai? Negative values bhi ho sakti hain.',
  arr + '|−10⁶ ≤ k ≤ 10⁶',
  'Current prefix sum se kaunsa previous prefix subtract karne par k milega?',
  'Empty prefix ki frequency 1 rakho. Har running sum par pehle sum − k ki frequency answer mein jodo aur phir current sum ki frequency badhao.',
  'Hash map • average O(n) time, O(n) space. C mein bounded prefix table use hoti hai.',
  [
    [[1, 1, 1], 2, 2],
    [[1, 2, 3], 2, 3],
    [[0, 0, 0], 6, 0],
    [[1, -1, 0], 3, 0],
    [[-2, -1, 2], 1, -3],
    [[3], 0, 0],
  ],
  'k',
);
add(
  6,
  2,
  'Exactly K Distinct Values',
  'exactlyK',
  'Exactly `k` distinct numbers wale contiguous, non-empty subarrays ki count return karo.',
  arr + '|1 ≤ k ≤ nums.length',
  'Exactly k ko do easier at-most counts ke difference ki tarah socho.',
  'At most k distinct values ke liye frequency table se sliding window chalao. Har right endpoint par window length jodo. Isi count se at most k − 1 ka answer subtract karo.',
  'O(n + R) time, O(R) space. R = 2001.',
  [
    [[1, 2, 1, 2, 3], 7, 2],
    [[1, 2, 1, 3, 4], 3, 3],
    [[1, 1, 1], 6, 1],
    [[1, 2, 3], 1, 3],
    [[-1, 0, -1], 3, 2],
    [[9], 1, 1],
  ],
  'k',
);
add(
  7,
  0,
  'Bubble Sort',
  'bubbleSort',
  'Adjacent elements compare karke array ko ascending order mein in-place sort karo. Bubble sort practice ke liye built-in sort avoid karo.',
  arr,
  'Ek full pass ke baad maximum value kis end par hogi?',
  'Har pass mein out-of-order neighbours swap karo. Sorted suffix ko next pass mein skip karo. Koi swap na ho toh array sorted hai.',
  'Worst O(n²), best O(n) time, O(1) space.',
  [
    [
      [4, 2, 7, 1],
      [1, 2, 4, 7],
    ],
    [
      [3, 2, 1],
      [1, 2, 3],
    ],
    [[0], [0]],
    [
      [-1, -2, 0],
      [-2, -1, 0],
    ],
    [
      [1, 2],
      [1, 2],
    ],
    [
      [4, 4, 2, 2],
      [2, 2, 4, 4],
    ],
  ],
  undefined,
  'inplace',
);
add(
  7,
  1,
  'Sort Three Colors',
  'sortColors',
  'Array mein sirf 0, 1 aur 2 hain. Ek pass mein in-place sort karne ki koshish karo.',
  '1 ≤ nums.length ≤ 1000|nums[i] ∈ {0, 1, 2}',
  'Left par zero, right par two aur beech mein unknown region maintain karo.',
  'Low, mid aur high pointers rakho. 0 ko left bhejo aur low, mid badhao. 1 par mid badhao. 2 ko high se swap karke high ghatana hai, mid ko dobara check karo.',
  'O(n) time, O(1) space.',
  [
    [
      [2, 0, 2, 1, 1, 0],
      [0, 0, 1, 1, 2, 2],
    ],
    [
      [2, 0, 1],
      [0, 1, 2],
    ],
    [[1], [1]],
    [
      [2, 2],
      [2, 2],
    ],
    [
      [0, 0, 2],
      [0, 0, 2],
    ],
    [
      [2, 2, 1, 0],
      [0, 1, 2, 2],
    ],
  ],
  undefined,
  'inplace',
);
add(
  7,
  1,
  'Minimum Pair Difference',
  'minDifference',
  'Do alag indices ki values ke beech minimum absolute difference return karo. Equal values ka difference 0 hai.',
  '2 ≤ nums.length ≤ 1000|−1000 ≤ nums[i] ≤ 1000',
  'Array ko sorted order mein rakhne par closest values kahan milengi?',
  'Pehle sort karo, phir adjacent pairs ke gap ka minimum lo. Beech mein ek aur value ho toh gap chhota ya equal ho sakta hai.',
  'Java / C++ sort • O(n log n) time. C insertion sort • O(n²) worst time.',
  [
    [[4, 2, 1, 3], 1],
    [[8, 5, 8], 0],
    [[-5, 3], 8],
    [[1, 9, 4], 3],
    [[0, -3, 10, 9], 1],
    [[1, 1], 0],
  ],
);
add(
  7,
  2,
  'Count Inversions',
  'inversions',
  'Kitne pairs (i, j) aise hain jahan i < j aur nums[i] > nums[j]? Equal elements inversion nahi banate.',
  arr,
  'Merge sort mein right half ka element chhota nikla toh left half ke kitne elements se inversion banega?',
  'Half-open ranges mein merge karo. Right element pehle choose karna pade toh left ke unmerged elements ki count jodo. Equal par left choose karo. Dono halves ki internal counts bhi include karo.',
  'O(n log n) time, O(n) space.',
  [
    [[2, 4, 1, 3, 5], 3],
    [[5, 4, 3, 2, 1], 10],
    [[1, 2, 3], 0],
    [[2, 2, 1], 2],
    [[-1, -3, 2], 1],
    [[1], 0],
  ],
);
const sorted =
  '1 ≤ nums.length ≤ 1000|Array non-decreasing order mein hai.|−10⁴ ≤ nums[i], target ≤ 10⁴';
add(
  8,
  0,
  'Binary Search',
  'search',
  'Sorted array mein `target` ka index return karo. Target nahi mile toh −1 do. Values unique hain.',
  sorted,
  'Middle element target se chhota hai toh kis half mein search karna chahiye?',
  'Inclusive low aur high rakho. Mid = low + (high − low) / 2. Comparison ke basis par mid ko exclude karke ek half choose karo. Low > high par search khatam.',
  'O(log n) time, O(1) space.',
  [
    [[-1, 0, 3, 5, 9, 12], 4, 9],
    [[-1, 0, 3, 5, 9, 12], -1, 2],
    [[5], 0, 5],
    [[1, 2], 0, 1],
    [[1, 2], 1, 2],
    [[3], -1, -1],
  ],
  'target',
);
add(
  8,
  1,
  'First Occurrence',
  'firstOccurrence',
  'Sorted array mein repeated numbers hain. `target` ka sabse pehla index return karo. Absent ho toh −1 do.',
  sorted,
  'Match milte hi ruk jaoge toh kya guarantee hai ki isse pehle same number nahi tha?',
  'Mid par target mile toh index save karo aur left half mein search continue karo. Last saved match first occurrence hoga.',
  'O(log n) time, O(1) space.',
  [
    [[1, 2, 2, 2, 3], 1, 2],
    [[1, 1], 0, 1],
    [[2, 4], -1, 3],
    [[0], 0, 0],
    [[-3, 0, 0, 4], 3, 4],
    [[1, 1, 3], -1, 0],
  ],
  'target',
);
add(
  8,
  1,
  'Search a Rotated Array',
  'rotatedSearch',
  'Strictly increasing array ko zero ya zyada positions rotate kiya gaya hai. `target` ka index return karo, absent ho toh −1 do.',
  '1 ≤ nums.length ≤ 1000|Values unique hain.|−10⁴ ≤ nums[i], target ≤ 10⁴',
  'Mid se split karne par kam se kam ek half sorted kyun hota hai?',
  'Mid check karo. Sorted half ko endpoints se identify karo. Target us range mein aata hai toh wahin search karo, warna doosre half mein jao.',
  'O(log n) time, O(1) space.',
  [
    [[4, 5, 6, 7, 0, 1, 2], 4, 0],
    [[4, 5, 6, 7, 0, 1, 2], -1, 3],
    [[1], 0, 1],
    [[3, 1], 1, 1],
    [[1, 2, 3], 0, 1],
    [[5, 1, 3], 2, 3],
  ],
  'target',
);
add(
  8,
  2,
  'Split Array Largest Sum',
  'splitArray',
  'Non-negative array ko exactly `k` non-empty contiguous parts mein baanto. In parts ka largest sum jitna chhota ho sakta hai, woh value return karo.',
  '1 ≤ nums.length ≤ 1000|0 ≤ nums[i] ≤ 1000|1 ≤ k ≤ nums.length',
  'Ek maximum sum limit fix karke dekho. Agar woh possible hai toh usse badi limit bhi possible hogi?',
  'Answer ko max element aur total sum ke beech binary search karo. Har limit ke liye greedy scan se minimum parts count karo. Count k se zyada ho toh limit badhao. Non-negative values ki wajah se extra splits safe hain.',
  'O(n log(S + 1)) time, O(1) space, jahan S total sum hai.',
  [
    [[7, 2, 5, 10, 8], 18, 2],
    [[1, 2, 3, 4, 5], 9, 2],
    [[1, 4, 4], 4, 3],
    [[0, 0], 0, 2],
    [[9], 9, 1],
    [[2, 5, 1], 8, 1],
  ],
  'k',
);
export function display(a: unknown): string {
  return Array.isArray(a) ? '[' + a.map((v) => display(v)).join(', ') + ']' : String(a);
}
export function inputs(p: Problem, t: Test) {
  const label = { tree: 'root', list: 'head', graph: 'graph', array: 'nums', string: 's' }[p.shape];
  const data = [[label, typeof t[0] === 'string' ? JSON.stringify(t[0]) : display(t[0])]];
  if (p.arg) data.push([p.arg, String(t[2])]);
  return data;
}
