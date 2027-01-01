import type { Problem, Test } from './problems';
export function javaTemplate(p: Problem, body?: string, helper = '') {
  const nodeType = p.shape === 'tree' ? 'TreeNode' : p.shape === 'list' ? 'ListNode' : '';
  const node = nodeType
    ? 'class ' +
      nodeType +
      ' {\n    int val;\n    ' +
      nodeType +
      ' ' +
      (p.shape === 'tree' ? 'left, right' : 'next') +
      ';\n    ' +
      nodeType +
      '(int val) { this.val = val; }\n}\n\n'
    : '';
  const type = { array: 'int[]', inplace: 'void', int: 'int', list: 'ListNode' }[p.output];
  const param =
    {
      tree: 'TreeNode root',
      list: 'ListNode head',
      array: 'int[] nums',
      string: 'String s',
      graph: 'int[][] graph',
    }[p.shape] + (p.arg ? ', int ' + p.arg : '');
  const indent = (s: string) =>
    s
      .split('\n')
      .map((a) => '    ' + a)
      .join('\n');
  const func =
    'public ' +
    type +
    ' ' +
    p.id +
    '(' +
    param +
    ') {\n' +
    indent(body || '// Write your code here\n') +
    '\n}';
  return 'import java.util.*;\n\n' + node + 'class Solution {\n' + indent(helper + func) + '\n}';
}
export function javaProgram(p: Problem, code: string, tests: Test[]) {
  const cases = tests.map(([data, , arg]) => {
    let init = '',
      args = 'a';
    const n = data.length;
    if (p.shape === 'list' || p.shape === 'tree') {
      const tree = p.shape === 'tree',
        type = tree ? 'TreeNode' : 'ListNode';
      const at = (i: number) => (i < n && data[i] !== null ? 'nodes[' + i + ']' : 'null');
      init = type + '[] nodes=new ' + type + '[' + n + '];';
      for (let i = 0; i < n; i++)
        if (data[i] !== null) init += at(i) + '=new ' + type + '(' + data[i] + ');';
      for (let i = 0; i < n; i++)
        if (data[i] !== null)
          init +=
            at(i) +
            '.' +
            (tree
              ? 'left=' + at(i * 2 + 1) + ';' + at(i) + '.right=' + at(i * 2 + 2)
              : 'next=' + at(i + 1)) +
            ';';
      args = at(0);
    } else if (typeof data === 'string') init = 'String a=' + JSON.stringify(data) + ';';
    else
      init =
        'int[]' +
        (p.shape === 'graph' ? '[]' : '') +
        ' a=' +
        JSON.stringify(data).replaceAll('[', '{').replaceAll(']', '}') +
        ';';
    if (p.arg) args += ',' + arg;
    const call = 'new Solution().' + p.id + '(' + args + ');';
    const decl = { inplace: '', array: 'int[] res=', list: 'ListNode res=', int: 'int res=' }[p.output];
    const out =
      p.output === 'list'
        ? 'for(int i=0;res!=null&&i<=' + n + ';i++,res=res.next) System.out.print(res.val+" ");'
        : p.output === 'int'
          ? 'System.out.print(res);'
          : 'for(int x:' + (p.output === 'inplace' ? 'a' : 'res') + ') System.out.print(x+" ");';
    return (
      '{' + init + decl + call + 'System.out.print("\\n@result@");' + out + 'System.out.println();}'
    );
  });
  return (
    code.replace(/public\s+class\s+Solution\b/, 'class Solution') +
    '\npublic class Main { public static void main(String[] args) {\n' +
    cases.join('\n') +
    '\n}}'
  );
}
