import {
  EditorView,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  drawSelection,
  highlightSpecialChars,
} from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { history, historyKeymap, defaultKeymap, indentWithTab } from '@codemirror/commands';
import {
  indentOnInput,
  syntaxHighlighting,
  HighlightStyle,
  bracketMatching,
  indentUnit,
} from '@codemirror/language';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { tags as t } from '@lezer/highlight';
const tokens = HighlightStyle.define([
  {
    tag: [t.keyword, t.controlKeyword, t.modifier, t.operatorKeyword, t.definitionKeyword],
    color: '#ce97fa',
  },
  { tag: [t.typeName, t.className, t.standard(t.typeName), t.namespace], color: '#77d5d5' },
  { tag: [t.string, t.special(t.string), t.character], color: '#aad997' },
  { tag: [t.variableName, t.propertyName, t.name], color: '#e2e6f4' },
  {
    tag: [
      t.function(t.variableName),
      t.function(t.propertyName),
      t.function(t.definition(t.variableName)),
      t.definition(t.propertyName),
    ],
    color: '#84bafa',
  },
  { tag: [t.number, t.bool, t.null], color: '#ffb782' },
  { tag: [t.comment], color: '#8a96b1', fontStyle: 'italic' },
  { tag: [t.brace], color: '#f2cc83' },
  { tag: [t.operator, t.punctuation, t.angleBracket, t.paren, t.squareBracket], color: '#b9cae5' },
  { tag: [t.processingInstruction, t.meta, t.macroName, t.special(t.variableName)], color: '#d7a3ff' },
]);
const theme = EditorView.theme(
  {
    '&': { height: '100%', backgroundColor: 'transparent', color: '#e1e5f3', fontSize: 'inherit' },
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': {
      fontFamily: 'var(--mono)',
      lineHeight: '1.84',
      overflow: 'auto',
      tabSize: '4',
      fontVariantLigatures: 'none',
    },
    '.cm-content': { padding: '17px 0 40px', caretColor: '#d8d3ff' },
    '.cm-line': { padding: '0 24px 0 12px' },
    '.cm-gutters': { color: '#77839b', backgroundColor: 'transparent', border: 0, padding: '0' },
    '.cm-lineNumbers .cm-gutterElement': {
      minWidth: '51px',
      padding: '0 12px 0 8px',
      fontSize: '.93em',
      lineHeight: 'inherit',
    },
    '.cm-activeLine,.cm-activeLineGutter': { backgroundColor: 'transparent' },
    '&.cm-focused .cm-activeLine,&.cm-focused .cm-activeLineGutter': { backgroundColor: '#ffffff0a' },
    '&.cm-focused .cm-activeLineGutter': { color: '#c6cce1' },
    '&.cm-focused .cm-selectionBackground,.cm-selectionBackground': {
      backgroundColor: '#484776!important',
    },
    '.cm-cursor': { borderLeftColor: '#ccc6ff' },
    '.cm-matchingBracket': { background: '#68679566', outline: '1px solid #9593be55' },
  },
  { dark: true },
);
export function mount(
  parent: HTMLElement,
  doc: string,
  onChange: (v: string) => void,
  onPos: (v: string) => void,
  wrap: boolean,
  lang: string,
) {
  const cursor =
    doc.indexOf('// Write your code here') >= 0
      ? doc.indexOf('\n', doc.indexOf('// Write your code here')) +
        1 +
        (doc.includes('class Solution') ? 8 : 4)
      : doc.length;
  const anchor = Math.min(doc.length, cursor);
  const update = (state: EditorState) => {
    const pos = state.selection.main.head,
      line = state.doc.lineAt(pos);
    onPos('Ln ' + line.number + ', Col ' + (pos - line.from + 1));
  };
  const state = EditorState.create({
    doc,
    selection: { anchor },
    extensions: [
      lineNumbers(),
      highlightSpecialChars(),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      history(),
      drawSelection(),
      indentOnInput(),
      indentUnit.of('    '),
      EditorState.tabSize.of(4),
      bracketMatching(),
      closeBrackets(),
      lang === 'Java' ? java() : cpp(),
      theme,
      syntaxHighlighting(tokens),
      EditorView.contentAttributes.of({
        'aria-label': 'Code editor',
        spellcheck: 'false',
        autocapitalize: 'off',
        autocorrect: 'off',
      }),
      keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
      wrap ? EditorView.lineWrapping : [],
      EditorView.updateListener.of((v) => {
        if (v.docChanged) onChange(v.state.doc.toString());
        if (v.selectionSet || v.docChanged) update(v.state);
      }),
    ],
  });
  update(state);
  return new EditorView({ state, parent });
}
