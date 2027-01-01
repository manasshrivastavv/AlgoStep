// Server-only reference material. The UI requests a single listing on demand.
import type { Problem, Lang } from './problems';
import { javaAnswer } from './javaAnswers';
import { template } from './driver';
export function answer(p: Problem, lang: Lang) {
  if (lang === 'Java') return javaAnswer(p);
  const cpp = lang === 'C++';
  let extra = '',
    helpers = '',
    body = '';
  const count = cpp ? 'int n = (int)nums.size();' : 'int n = numsSize;';
  const graphN = cpp ? 'int n = (int)graph.size();\n' : '';
  const output = (size: string) =>
    cpp
      ? 'vector<int> ans(' + size + ');'
      : '*returnSize = ' + size + ';\nint *ans = (int*)calloc(*returnSize, sizeof(int));';
  const swap = (x: string, y: string) =>
    'int tmp = nums[' + x + ']; nums[' + x + '] = nums[' + y + ']; nums[' + y + '] = tmp;';
  switch (p.id) {
    case 'twoSum':
      if (cpp) extra = '#include <unordered_map>\n';
      body = cpp
        ? `unordered_map<int, int> seen;
for (int i = 0; i < (int)nums.size(); ++i) {
    int need = target - nums[i];
    if (seen.count(need)) return {seen[need], i};
    seen[nums[i]] = i;
}
return {};`
        : `for (int i = 0; i < numsSize; ++i) {
    for (int j = i + 1; j < numsSize; ++j) {
        if (nums[i] + nums[j] == target) {
            int *pair = malloc(2 * sizeof(int));
            pair[0] = i;
            pair[1] = j;
            *returnSize = 2;
            return pair;
        }
    }
}
*returnSize = 0;
return NULL;`;
      break;
    case 'moveZeroes':
      body = `${count}
int write = 0;
for (int i = 0; i < n; ++i)
    if (nums[i] != 0) nums[write++] = nums[i];
while (write < n) nums[write++] = 0;`;
      break;
    case 'maxSubArray':
      body = `${count}
int sum = nums[0], best = sum;
for (int i = 1; i < n; ++i) {
    sum = (sum > 0 ? sum : 0) + nums[i];
    if (sum > best) best = sum;
}
return best;`;
      break;
    case 'trap':
      body = `${count}
int l = 0, r = n - 1, left = 0, right = 0, water = 0;
while (l < r) {
    if (nums[l] <= nums[r]) {
        if (nums[l] > left) left = nums[l];
        water += left - nums[l++];
    } else {
        if (nums[r] > right) right = nums[r];
        water += right - nums[r--];
    }
}
return water;`;
      break;
    case 'listLength':
      body = `int count = 0;
while (head) {
    ++count;
    head = head->next;
}
return count;`;
      break;
    case 'middleValue':
      body = `ListNode *slow = head, *fast = head;
while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
}
return slow->val;`;
      break;
    case 'reverseList':
      body = `ListNode *prev = NULL;
while (head) {
    ListNode *next = head->next;
    head->next = prev;
    prev = head;
    head = next;
}
return prev;`;
      break;
    case 'reverseKGroup':
      body = `ListNode dummy = {0, head};
ListNode *before = &dummy;
while (before->next) {
    ListNode *last = before;
    for (int i = 0; i < k && last; ++i) last = last->next;
    if (!last) break;
    ListNode *after = last->next, *prev = after;
    ListNode *first = before->next, *cur = first;
    while (cur != after) {
        ListNode *next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }
    before->next = last;
    before = first;
}
return dummy.next;`;
      break;
    case 'validBrackets':
      body = `char stack[1000];
int top = 0;
for (int i = 0; s[i]; ++i) {
    char c = s[i];
    if (c == '(' || c == '[' || c == '{') stack[top++] = c;
    else {
        if (top == 0) return 0;
        char open = stack[--top];
        if ((c == ')' && open != '(') ||
            (c == ']' && open != '[') ||
            (c == '}' && open != '{')) return 0;
    }
}
return top == 0;`;
      break;
    case 'nextGreater':
      body = `${count}
${output('n')}
int st[1000], top = 0;
for (int i = n - 1; i >= 0; --i) {
    while (top && st[top - 1] <= nums[i]) --top;
    ans[i] = top ? st[top - 1] : -1;
    st[top++] = nums[i];
}
return ans;`;
      break;
    case 'dailyTemperatures':
      body = `${count}
${output('n')}
int st[1000], top = 0;
for (int i = 0; i < n; ++i) {
    while (top && nums[st[top - 1]] < nums[i]) {
        int j = st[--top];
        ans[j] = i - j;
    }
    st[top++] = i;
}
return ans;`;
      break;
    case 'largestRectangle':
      body = `${count}
int st[1001], top = 0, best = 0;
for (int i = 0; i <= n; ++i) {
    int height = i == n ? 0 : nums[i];
    while (top && nums[st[top - 1]] > height) {
        int h = nums[st[--top]];
        int left = top ? st[top - 1] : -1;
        int area = h * (i - left - 1);
        if (area > best) best = area;
    }
    st[top++] = i;
}
return best;`;
      break;
    case 'queueFront':
      body = `${count}
int q[1000], front = 0, back = 0;
for (int i = 0; i < n; ++i) {
    if (nums[i] > 0) q[back++] = nums[i];
    else if (front < back) ++front;
}
return front == back ? -1 : q[front];`;
      break;
    case 'circularQueue':
      body = `${count}
int q[1000], front = 0, size = 0;
for (int i = 0; i < n; ++i) {
    if (nums[i] && size < k) {
        q[(front + size) % k] = nums[i];
        ++size;
    } else if (nums[i] == 0 && size) {
        front = (front + 1) % k;
        --size;
    }
}
${output('size')}
for (int i = 0; i < size; ++i) ans[i] = q[(front + i) % k];
return ans;`;
      break;
    case 'kthPriority':
      if (cpp) extra = '#include <queue>\n#include <functional>\n';
      body = cpp
        ? `priority_queue<int, vector<int>, greater<int>> heap;
for (int x : nums) {
    heap.push(x);
    if ((int)heap.size() > k) heap.pop();
}
return heap.top();`
        : `for (int i = 0; i < k; ++i) {
    int best = i;
    for (int j = i + 1; j < numsSize; ++j)
        if (nums[j] > nums[best]) best = j;
    ${swap('i', 'best')}
}
return nums[k - 1];`;
      break;
    case 'shortestAtLeast':
      body = `${count}
int q[1001], lo = 0, hi = 0, pref[1001] = {0};
int best = n + 1;
for (int i = 0; i <= n; ++i) {
    if (i) pref[i] = pref[i - 1] + nums[i - 1];
    while (lo < hi && pref[i] - pref[q[lo]] >= k) {
        int length = i - q[lo++];
        if (length < best) best = length;
    }
    while (lo < hi && pref[i] <= pref[q[hi - 1]]) --hi;
    q[hi++] = i;
}
return best > n ? -1 : best;`;
      break;
    case 'maxDepth':
      body = `if (!root) return 0;
int a = maxDepth(root->left);
int b = maxDepth(root->right);
return 1 + (a > b ? a : b);`;
      break;
    case 'isBalanced':
      helpers = `int height(TreeNode *node) {
    if (!node) return 0;
    int a = height(node->left), b = height(node->right);
    if (a < 0 || b < 0 || a - b > 1 || b - a > 1) return -1;
    return 1 + (a > b ? a : b);
}

`;
      body = 'return height(root) >= 0;';
      break;
    case 'diameter':
    case 'maxPathSum': {
      const sum = p.id === 'maxPathSum';
      helpers = `int visit(TreeNode *node, int *best) {
    if (!node) return 0;
    int a = visit(node->left, best);
    int b = visit(node->right, best);
    ${sum ? 'if (a < 0) a = 0;\n    if (b < 0) b = 0;\n    ' : ''}int through = ${sum ? 'node->val + ' : ''}a + b;
    if (through > *best) *best = through;
    return ${sum ? 'node->val' : '1'} + (a > b ? a : b);
}

`;
      body = `int best = ${sum ? 'root->val' : '0'};
visit(root, &best);
return best;`;
      break;
    }
    case 'degree':
      body =
        graphN +
        `int total = 0;
for (int i = 0; i < n; ++i) total += graph[v][i];
return total;`;
      break;
    case 'components':
      body =
        graphN +
        `int seen[16] = {0}, q[16], count = 0;
for (int start = 0; start < n; ++start) {
    if (seen[start]) continue;
    ++count;
    int first = 0, end = 0;
    seen[start] = 1;
    q[end++] = start;
    while (first < end) {
        int u = q[first++];
        for (int v = 0; v < n; ++v)
            if (graph[u][v] && !seen[v]) {
                seen[v] = 1;
                q[end++] = v;
            }
    }
}
return count;`;
      break;
    case 'shortestPath':
      body =
        graphN +
        `int dist[16], q[16], first = 0, end = 0;
for (int i = 0; i < n; ++i) dist[i] = -1;
dist[0] = 0;
q[end++] = 0;
while (first < end) {
    int u = q[first++];
    for (int v = 0; v < n; ++v)
        if (graph[u][v] && dist[v] == -1) {
            dist[v] = dist[u] + 1;
            q[end++] = v;
        }
}
return dist[target];`;
      break;
    case 'longestDAG':
      body =
        graphN +
        `int in[16] = {0}, dist[16] = {0}, q[16];
int first = 0, end = 0, best = 0;
for (int u = 0; u < n; ++u)
    for (int v = 0; v < n; ++v) in[v] += graph[u][v];
for (int i = 0; i < n; ++i)
    if (in[i] == 0) q[end++] = i;
while (first < end) {
    int u = q[first++];
    if (dist[u] > best) best = dist[u];
    for (int v = 0; v < n; ++v) {
        if (!graph[u][v]) continue;
        if (dist[u] + 1 > dist[v]) dist[v] = dist[u] + 1;
        if (--in[v] == 0) q[end++] = v;
    }
}
return best;`;
      break;
    case 'containsDuplicate':
      body = `${count}
int seen[2001] = {0};
for (int i = 0; i < n; ++i) {
    int key = nums[i] + 1000;
    if (seen[key]) return 1;
    seen[key] = 1;
}
return 0;`;
      break;
    case 'firstUnique':
      body = `${count}
int freq[2001] = {0};
for (int i = 0; i < n; ++i) ++freq[nums[i] + 1000];
for (int i = 0; i < n; ++i)
    if (freq[nums[i] + 1000] == 1) return i;
return -1;`;
      break;
    case 'subarraySum':
      if (cpp) extra = '#include <unordered_map>\n';
      body = cpp
        ? `unordered_map<int, int> freq;
freq[0] = 1;
int sum = 0, count = 0;
for (int x : nums) {
    sum += x;
    count += freq[sum - k];
    ++freq[sum];
}
return count;`
        : `int *freq = calloc(2000001, sizeof(int));
freq[1000000] = 1;
int sum = 0, count = 0;
for (int i = 0; i < numsSize; ++i) {
    sum += nums[i];
    int key = sum - k + 1000000;
    if (key >= 0 && key <= 2000000) count += freq[key];
    ++freq[sum + 1000000];
}
free(freq);
return count;`;
      break;
    case 'exactlyK':
      helpers = `int atMost(const int *a, int n, int limit) {
    int freq[2001] = {0}, distinct = 0, left = 0, count = 0;
    for (int right = 0; right < n; ++right) {
        if (++freq[a[right] + 1000] == 1) ++distinct;
        while (distinct > limit) {
            if (--freq[a[left++] + 1000] == 0) --distinct;
        }
        count += right - left + 1;
    }
    return count;
}

`;
      body = `${count}
const int *a = ${cpp ? 'nums.data()' : 'nums'};
return atMost(a, n, k) - atMost(a, n, k - 1);`;
      break;
    case 'bubbleSort':
      body = `${count}
for (int end = n - 1; end > 0; --end) {
    int changed = 0;
    for (int j = 0; j < end; ++j) {
        if (nums[j] > nums[j + 1]) {
            ${swap('j', 'j + 1')}
            changed = 1;
        }
    }
    if (!changed) break;
}`;
      break;
    case 'sortColors':
      body = `${count}
int low = 0, mid = 0, high = n - 1;
while (mid <= high) {
    if (nums[mid] == 0) {
        ${swap('low', 'mid')}
        ++low;
        ++mid;
    } else if (nums[mid] == 1) ++mid;
    else {
        ${swap('mid', 'high')}
        --high;
    }
}`;
      break;
    case 'minDifference':
      if (cpp) extra = '#include <algorithm>\n';
      body = `${count}
${
  cpp
    ? 'sort(nums.begin(), nums.end());'
    : `for (int i = 1; i < n; ++i) {
    int x = nums[i], j = i;
    while (j > 0 && nums[j - 1] > x) {
        nums[j] = nums[j - 1];
        --j;
    }
    nums[j] = x;
}`
}
int best = nums[1] - nums[0];
for (int i = 2; i < n; ++i)
    if (nums[i] - nums[i - 1] < best) best = nums[i] - nums[i - 1];
return best;`;
      break;
    case 'inversions':
      helpers = `int mergeCount(int *a, int *tmp, int l, int r) {
    if (r - l < 2) return 0;
    int m = l + (r - l) / 2;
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
    for (i = l; i < r; ++i) a[i] = tmp[i];
    return count;
}

`;
      body = `${count}
int tmp[1000];
return mergeCount(${cpp ? 'nums.data()' : 'nums'}, tmp, 0, n);`;
      break;
    case 'search':
    case 'firstOccurrence':
      body = `${count}
int lo = 0, hi = n - 1, found = -1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) ${p.id === 'search' ? 'return mid;' : 'found = mid;'}
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return found;`;
      break;
    case 'rotatedSearch':
      body = `${count}
int lo = 0, hi = n - 1;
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
return -1;`;
      break;
    case 'splitArray':
      body = `${count}
int lo = 0, hi = 0;
for (int i = 0; i < n; ++i) {
    hi += nums[i];
    if (nums[i] > lo) lo = nums[i];
}
while (lo < hi) {
    int mid = lo + (hi - lo) / 2, parts = 1, sum = 0;
    for (int i = 0; i < n; ++i) {
        if (sum + nums[i] > mid) {
            ++parts;
            sum = 0;
        }
        sum += nums[i];
    }
    if (parts <= k) hi = mid;
    else lo = mid + 1;
}
return lo;`;
      break;
    default:
      throw Error('Missing solution');
  }
  return template(p, lang, body, helpers, extra);
}
