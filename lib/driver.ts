import { javaTemplate, javaProgram } from './java';
import type { Problem, Lang, Test } from './problems';

function types(p: Problem, cpp: boolean) {
  const node = p.shape === 'tree' ? 'TreeNode' : p.shape === 'list' ? 'ListNode' : '';
  if (!node) return '';
  const ptr = cpp ? '' : 'struct ';
  const fields = p.shape === 'tree' ? '*left, *right' : '*next';
  return (
    (cpp ? '' : 'typedef ') +
    'struct ' +
    node +
    ' {\n    int val;\n    ' +
    ptr +
    node +
    ' ' +
    fields +
    ';\n}' +
    (cpp ? '' : ' ' + node) +
    ';\n\n'
  );
}
export function template(p: Problem, lang: Lang, body?: string, helpers = '', extra = '') {
  if (lang === 'Java') return javaTemplate(p, body, helpers);
  const cpp = lang === 'C++';
  const params = cpp
    ? {
        array: 'vector<int>& nums',
        graph: 'vector<vector<int>>& graph',
        list: 'ListNode* head',
        tree: 'TreeNode* root',
        string: 'string s',
      }
    : {
        array: 'int* nums, int numsSize',
        graph: 'int graph[][16], int n',
        list: 'ListNode* head',
        tree: 'TreeNode* root',
        string: 'char* s',
      };
  const type = { array: cpp ? 'vector<int>' : 'int*', int: 'int', list: 'ListNode*', inplace: 'void' }[
    p.output
  ];
  let args = params[p.shape] + (p.arg ? ', int ' + p.arg : '');
  if (!cpp && p.output === 'array') args += ', int* returnSize';
  const sign = type + ' ' + p.id + '(' + args + ')';
  if (cpp && (p.shape === 'tree' || p.shape === 'list')) extra = '#include <cstddef>\n' + extra;
  const prefix = cpp
    ? '#include <' +
      (p.shape === 'string' ? 'string' : 'vector') +
      '>\n' +
      extra +
      'using namespace std;\n\n'
    : '#include <stdlib.h>\n' + extra + '\n';
  const inside = body || '// Write your code here\n';
  const indent = (str: string) =>
    str
      .split('\n')
      .map((a) => '    ' + a)
      .join('\n');
  const func = sign + ' {\n' + indent(inside) + '\n}';
  return (
    prefix +
    types(p, cpp) +
    helpers +
    (cpp ? 'class Solution {\npublic:\n' + indent(func) + '\n};' : func)
  );
}

function single(p: Problem, lang: Lang, t: Test) {
  const a = t[0],
    n = a.length,
    cpp = lang === 'C++';
  let init = '',
    args = 'a',
    size = String(n);
  switch (p.shape) {
    case 'tree':
    case 'list': {
      const tree = p.shape === 'tree',
        node = (cpp ? '' : 'struct ') + (tree ? 'TreeNode' : 'ListNode');
      init = node + ' nodes[' + (n || 1) + '] = {};\n';
      const target = (i: number) => (i < n && a[i] !== null ? '&nodes[' + i + ']' : 'NULL');
      for (let i = 0; i < n; i++)
        if (a[i] !== null) {
          const field = 'nodes[' + i + '].';
          init +=
            field +
            'val=' +
            a[i] +
            ';' +
            field +
            (tree
              ? 'left=' + target(2 * i + 1) + ';' + field + 'right=' + target(2 * i + 2)
              : 'next=' + target(i + 1)) +
            ';\n';
        }
      args = target(0);
      break;
    }
    case 'graph':
      init =
        (cpp ? 'vector<vector<int>> a' : 'int a[][16]') +
        '={' +
        (a as number[][]).map((row) => '{' + row + '}').join(',') +
        '};';
      if (!cpp) args += ',' + n;
      break;
    case 'string':
      init = (cpp ? 'string a' : 'char a[]') + '=' + JSON.stringify(a) + ';';
      break;
    default:
      init = (cpp ? 'vector<int> a' : 'int a[]') + '={' + a + '};';
      if (!cpp) args += ',' + n;
  }
  if (p.arg) args += ',' + t[2];
  if (!cpp && p.output === 'array') {
    init += 'int count=0;';
    args += ',&count';
    size = 'count';
  }
  const call = (cpp ? 'Solution().' : '') + p.id + '(' + args + ');';
  const decl =
    p.output === 'inplace'
      ? ''
      : cpp
        ? 'auto res = '
        : p.output === 'int'
          ? 'int res = '
          : p.output === 'list'
            ? 'struct ListNode *res = '
            : 'int *res = ';
  const print = 'printf("\\n@result@");';
  let out = 'printf("%d",res);';
  if (p.output === 'list')
    out = 'for(int pos=0; res && pos<=' + n + ';pos++,res=res->next)printf("%d ",res->val);';
  if (p.output === 'array' || p.output === 'inplace') {
    const v = p.output === 'inplace' ? 'a' : 'res';
    if (cpp) size = v + '.size()';
    out =
      'if(' +
      size +
      '>10000) return 2; for(int pos=0;pos<' +
      size +
      ';pos++)printf("%d ",' +
      v +
      '[pos]);';
    if (!cpp && p.output === 'array') out = 'if(count<0||(!res&&count)) return 3; ' + out;
  }
  return '{\n' + init + '\n' + decl + call + '\n' + print + out + ' puts("");\n}';
}
export function program(p: Problem, lang: Lang, code: string, tests: Test[]) {
  if (lang === 'Java') return javaProgram(p, code, tests);
  const headers =
    lang === 'C++'
      ? '#include <algorithm>\n#include <cmath>\n#include <climits>\n#include <string>\n#include <vector>\n#include <queue>\n#include <stack>\n#include <map>\n#include <set>\n#include <unordered_map>\n#include <unordered_set>\n'
      : '#include <stdlib.h>\n#include <string.h>\n#include <stdbool.h>\n#include <limits.h>\n#include <math.h>\n';
  const name = lang === 'C++' ? 'attempt.cpp' : 'attempt.c';
  return (
    '#include <stdio.h>\n' +
    headers +
    '#line 1 "' +
    name +
    '"\n' +
    code.replace(/^\s*#include\s*<bits\/stdc\+\+\.h>/gm, '') +
    '\n#line 1 "test-driver"\nint main(void){\n' +
    tests.map((t) => single(p, lang, t)).join('\n') +
    '\nreturn 0;\n}'
  );
}
export function check(p: Problem, t: Test, value: string | undefined) {
  const expected = t[1];
  if (value === undefined) return false;
  if (!Array.isArray(expected)) return String(expected) === value.trim();
  const arr = value.trim() === '' ? [] : value.trim().split(/\s+/).map(Number);
  if (p.id === 'twoSum') arr.sort((a, b) => a - b);
  return arr.length === expected.length && arr.every((x, i) => x === expected[i]);
}
export const formatValue = (p: Problem, v?: string) =>
  v === undefined ? 'No output' : p.output === 'int' ? v : '[' + v.trim().split(/\s+/).join(', ') + ']';
