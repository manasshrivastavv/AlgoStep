import { javaTemplate } from './java';
import type { Problem } from './problems';
const solutions: Record<string, string> = {
  twoSum: `Map<Integer, Integer> seen = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
    int need = target - nums[i];
    if (seen.containsKey(need)) return new int[]{seen.get(need), i};
    seen.put(nums[i], i);
}
return new int[0];`,
  moveZeroes: `int write = 0;
for (int x : nums)
    if (x != 0) nums[write++] = x;
while (write < nums.length) nums[write++] = 0;`,
  maxSubArray: `int sum = nums[0], best = sum;
for (int i = 1; i < nums.length; i++) {
    sum = Math.max(nums[i], sum + nums[i]);
    best = Math.max(best, sum);
}
return best;`,
  trap: `int l = 0, r = nums.length - 1;
int left = 0, right = 0, total = 0;
while (l < r) {
    if (nums[l] <= nums[r]) {
        left = Math.max(left, nums[l]);
        total += left - nums[l++];
    } else {
        right = Math.max(right, nums[r]);
        total += right - nums[r--];
    }
}
return total;`,
  listLength: `int size = 0;
while (head != null) {
    size++;
    head = head.next;
}
return size;`,
  middleValue: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
}
return slow.val;`,
  reverseList: `ListNode prev = null;
while (head != null) {
    ListNode next = head.next;
    head.next = prev;
    prev = head;
    head = next;
}
return prev;`,
  reverseKGroup: `ListNode dummy = new ListNode(0);
dummy.next = head;
ListNode before = dummy;
while (before.next != null) {
    ListNode kth = before;
    for (int i = 0; i < k && kth != null; i++) kth = kth.next;
    if (kth == null) break;
    ListNode after = kth.next, prev = after;
    ListNode first = before.next, cur = first;
    while (cur != after) {
        ListNode next = cur.next;
        cur.next = prev;
        prev = cur;
        cur = next;
    }
    before.next = kth;
    before = first;
}
return dummy.next;`,
  validBrackets: `Deque<Character> st = new ArrayDeque<>();
for (char c : s.toCharArray()) {
    if (c == '(') st.push(')');
    else if (c == '[') st.push(']');
    else if (c == '{') st.push('}');
    else if (st.isEmpty() || st.pop() != c) return 0;
}
return st.isEmpty() ? 1 : 0;`,
  nextGreater: `int[] ans = new int[nums.length];
Deque<Integer> st = new ArrayDeque<>();
for (int i = nums.length - 1; i >= 0; i--) {
    while (!st.isEmpty() && st.peek() <= nums[i]) st.pop();
    ans[i] = st.isEmpty() ? -1 : st.peek();
    st.push(nums[i]);
}
return ans;`,
  dailyTemperatures: `int[] ans = new int[nums.length];
Deque<Integer> st = new ArrayDeque<>();
for (int i = 0; i < nums.length; i++) {
    while (!st.isEmpty() && nums[st.peek()] < nums[i]) {
        int j = st.pop();
        ans[j] = i - j;
    }
    st.push(i);
}
return ans;`,
  largestRectangle: `Deque<Integer> st = new ArrayDeque<>();
int best = 0;
for (int i = 0; i <= nums.length; i++) {
    int h = i == nums.length ? 0 : nums[i];
    while (!st.isEmpty() && nums[st.peek()] > h) {
        int height = nums[st.pop()];
        int left = st.isEmpty() ? -1 : st.peek();
        best = Math.max(best, height * (i - left - 1));
    }
    st.push(i);
}
return best;`,
  queueFront: `Queue<Integer> q = new ArrayDeque<>();
for (int x : nums) {
    if (x == 0) q.poll();
    else q.offer(x);
}
return q.isEmpty() ? -1 : q.peek();`,
  circularQueue: `int[] q = new int[k];
int front = 0, size = 0;
for (int x : nums) {
    if (x > 0 && size < k) {
        q[(front + size) % k] = x;
        size++;
    } else if (x == 0 && size > 0) {
        front = (front + 1) % k;
        size--;
    }
}
int[] result = new int[size];
for (int i = 0; i < size; i++) result[i] = q[(front + i) % k];
return result;`,
  kthPriority: `PriorityQueue<Integer> heap = new PriorityQueue<>();
for (int x : nums) {
    heap.add(x);
    if (heap.size() > k) heap.poll();
}
return heap.peek();`,
  shortestAtLeast: `int n = nums.length, best = n + 1;
int[] prefix = new int[n + 1];
Deque<Integer> dq = new ArrayDeque<>();
for (int i = 0; i <= n; i++) {
    if (i > 0) prefix[i] = prefix[i - 1] + nums[i - 1];
    while (!dq.isEmpty() && prefix[i] - prefix[dq.peekFirst()] >= k)
        best = Math.min(best, i - dq.removeFirst());
    while (!dq.isEmpty() && prefix[dq.peekLast()] >= prefix[i])
        dq.removeLast();
    dq.addLast(i);
}
return best > n ? -1 : best;`,
  maxDepth: `if (root == null) return 0;
return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));`,
  isBalanced: 'return height(root) >= 0 ? 1 : 0;',
  diameter: `best = 0;
visit(root);
return best;`,
  maxPathSum: `best = root.val;
gain(root);
return best;`,
  degree: `int result = 0;
for (int edge : graph[v]) result += edge;
return result;`,
  components: `boolean[] visited = new boolean[graph.length];
int count = 0;
for (int s = 0; s < graph.length; s++) {
    if (visited[s]) continue;
    count++;
    Queue<Integer> q = new ArrayDeque<>();
    q.offer(s);
    visited[s] = true;
    while (!q.isEmpty()) {
        int u = q.poll();
        for (int v = 0; v < graph.length; v++) {
            if (graph[u][v] == 1 && !visited[v]) {
                visited[v] = true;
                q.offer(v);
            }
        }
    }
}
return count;`,
  shortestPath: `int[] dist = new int[graph.length];
Arrays.fill(dist, -1);
dist[0] = 0;
Queue<Integer> q = new ArrayDeque<>();
q.offer(0);
while (!q.isEmpty()) {
    int u = q.poll();
    for (int v = 0; v < graph.length; v++) {
        if (graph[u][v] == 1 && dist[v] == -1) {
            dist[v] = dist[u] + 1;
            q.offer(v);
        }
    }
}
return dist[target];`,
  longestDAG: `int n = graph.length, best = 0;
int[] in = new int[n], dist = new int[n];
Queue<Integer> q = new ArrayDeque<>();
for (int[] row : graph)
    for (int v = 0; v < n; v++) in[v] += row[v];
for (int i = 0; i < n; i++)
    if (in[i] == 0) q.offer(i);
while (!q.isEmpty()) {
    int u = q.poll();
    best = Math.max(best, dist[u]);
    for (int v = 0; v < n; v++) {
        if (graph[u][v] == 0) continue;
        dist[v] = Math.max(dist[v], dist[u] + 1);
        if (--in[v] == 0) q.offer(v);
    }
}
return best;`,
  containsDuplicate: `boolean[] seen = new boolean[2001];
for (int x : nums) {
    if (seen[x + 1000]) return 1;
    seen[x + 1000] = true;
}
return 0;`,
  firstUnique: `int[] freq = new int[2001];
for (int x : nums) freq[x + 1000]++;
for (int i = 0; i < nums.length; i++)
    if (freq[nums[i] + 1000] == 1) return i;
return -1;`,
  subarraySum: `Map<Integer, Integer> freq = new HashMap<>();
freq.put(0, 1);
int count = 0, sum = 0;
for (int x : nums) {
    sum += x;
    count += freq.getOrDefault(sum - k, 0);
    freq.put(sum, freq.getOrDefault(sum, 0) + 1);
}
return count;`,
  exactlyK: 'return atMost(nums, k) - atMost(nums, k - 1);',
  bubbleSort: `for (int end = nums.length - 1; end > 0; end--) {
    boolean changed = false;
    for (int i = 0; i < end; i++) {
        if (nums[i] > nums[i + 1]) {
            int t = nums[i];
            nums[i] = nums[i + 1];
            nums[i + 1] = t;
            changed = true;
        }
    }
    if (!changed) break;
}`,
  sortColors: `int left = 0, mid = 0, right = nums.length - 1;
while (mid <= right) {
    if (nums[mid] == 0) {
        nums[mid++] = nums[left];
        nums[left++] = 0;
    } else if (nums[mid] == 1) mid++;
    else {
        nums[mid] = nums[right];
        nums[right--] = 2;
    }
}`,
  minDifference: `Arrays.sort(nums);
int best = Integer.MAX_VALUE;
for (int i = 1; i < nums.length; i++)
    best = Math.min(best, nums[i] - nums[i - 1]);
return best;`,
  inversions: 'return mergeCount(nums, new int[nums.length], 0, nums.length);',
  search: `int lo = 0, hi = nums.length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;`,
  firstOccurrence: `int lo = 0, hi = nums.length - 1, ans = -1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) ans = mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return ans;`,
  rotatedSearch: `int lo = 0, hi = nums.length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[lo] <= nums[mid]) {
        if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
        else lo = mid + 1;
    } else {
        if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
        else hi = mid - 1;
    }
}
return -1;`,
  splitArray: `int lo = 0, hi = 0;
for (int x : nums) {
    lo = Math.max(lo, x);
    hi += x;
}
while (lo < hi) {
    int mid = lo + (hi - lo) / 2, parts = 1, sum = 0;
    for (int x : nums) {
        if (sum + x > mid) {
            sum = 0;
            parts++;
        }
        sum += x;
    }
    if (parts > k) lo = mid + 1;
    else hi = mid;
}
return lo;`,
};
const helpers: Record<string, string> = {
  isBalanced: `private int height(TreeNode node) {
    if (node == null) return 0;
    int a = height(node.left), b = height(node.right);
    if (a < 0 || b < 0 || Math.abs(a - b) > 1) return -1;
    return 1 + Math.max(a, b);
}`,
  diameter: `private int best;
private int visit(TreeNode node) {
    if (node == null) return 0;
    int a = visit(node.left), b = visit(node.right);
    best = Math.max(best, a + b);
    return 1 + Math.max(a, b);
}`,
  maxPathSum: `private int best;
private int gain(TreeNode node) {
    if (node == null) return 0;
    int a = Math.max(0, gain(node.left));
    int b = Math.max(0, gain(node.right));
    best = Math.max(best, node.val + a + b);
    return node.val + Math.max(a, b);
}`,
  exactlyK: `private int atMost(int[] nums, int k) {
    int left = 0, distinct = 0, count = 0;
    int[] freq = new int[2001];
    for (int i = 0; i < nums.length; i++) {
        if (++freq[nums[i] + 1000] == 1) distinct++;
        while (distinct > k)
            if (--freq[nums[left++] + 1000] == 0) distinct--;
        count += i - left + 1;
    }
    return count;
}`,
  inversions: `private int mergeCount(int[] a, int[] tmp, int l, int r) {
    if (r - l < 2) return 0;
    int m = (l + r) / 2;
    int count = mergeCount(a, tmp, l, m) + mergeCount(a, tmp, m, r);
    int i = l, j = m, k = l;
    while (i < m && j < r) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else {
            count += m - i;
            tmp[k++] = a[j++];
        }
    }
    while (i < m) tmp[k++] = a[i++];
    while (j < r) tmp[k++] = a[j++];
    for (i = l; i < r; i++) a[i] = tmp[i];
    return count;
}`,
};
export function javaAnswer(p: Problem) {
  return javaTemplate(p, solutions[p.id], helpers[p.id] ? helpers[p.id] + '\n\n' : '');
}
