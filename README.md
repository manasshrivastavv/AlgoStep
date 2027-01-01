# AlgoStep

A DSA workspace for people who like to try a problem before they see a hint. Write a solution in **C, C++ or Java**, run the sample cases, and submit it when you are ready. Explanations and revision notes are in Hinglish.

## Practice loop

1. Choose a topic, difficulty and language. Work on one question at a time. Each language has a separate draft.
2. Use **Run** to check the three visible examples. This leaves hints locked.
3. Use **Submit** to check all cases, including additional edge cases. The result shows the first failed input, expected answer and actual output.
4. After submitting, open **Hints** for a small nudge. **Show logic** explains the approach and complexity. Full reference code requires a separate request in **Solution**.
5. Review wrong answers, compiler errors and your own notes in **Mistakes**. Use **History** to resume a pending question, revisit a submission or retry a saved question.

The editor includes syntax highlighting, a timer, a full-screen view, dark mode and configurable line wrapping. On a small screen, use **Go to editor** to jump past the problem.

## Question bank

There are 36 questions, with four per topic. Each has a starter, an explanation and a reference solution for all three languages. The bank includes 12 easy, 15 medium and 9 hard problems.

| Topic | Sample problem |
| --- | --- |
| Arrays | Two Sum |
| Linked lists | Reverse Nodes in K-Groups |
| Stacks | Largest Histogram Rectangle |
| Queues | Circular Queue |
| Trees | Height-Balanced Tree |
| Graphs | Shortest Path with BFS |
| Hashing | Subarray Sum Equals K |
| Sorting | Count Inversions |
| Binary search | Search a Rotated Array |

**Exam Notes** has 17 short revision topics, including AVL rotations, BFS and DFS, priority queues, and seven sorting algorithms. Each note includes an example and a complexity summary.

## Run locally

Use Node.js 24 and npm. From a terminal, run the following commands.

```sh
git clone https://github.com/manasshrivastavv/AlgoStep.git
cd AlgoStep
npm ci
npm run dev
```

Open the local address printed by Vite. The first startup prepares compiler files from the pinned npm dependencies. No API key or system C, C++ or Java installation is required.

| Command | Purpose |
| --- | --- |
| `npm run build` | Type-check and produce a static build in `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Check question coverage, starter signatures and reference availability |
| `npm run test:all` | Compile all 108 reference solutions and run 651 individual checks |

Serve the static build at the root of an origin over HTTPS or localhost. The compiler assets are loaded from that same origin. Opening the HTML file directly will not start the workers.

## How it works

- React, TypeScript and Vite power the interface. CodeMirror supplies the editor.
- C17 and C++17 run through YoWASP Clang in a Web Worker. C++ exceptions are disabled. Java uses javac and TeaVM from LiveCodes. Use a current browser with WebAssembly GC and compression streams.
- The first C or C++ run needs about 26 MB of compiler assets. Java needs about 8 MB. Compilation can take longer on phones.
- The judge calls the provided function with test data. Keep the supplied signature and omit a custom main function. Tests compare outputs. They cannot prove the time complexity or verify which algorithm you used.
- Standalone builds store drafts, submissions, notes and solved status in local browser storage. Clearing site data removes them. The app does not send them to a public grading service.
- The optional `hosted/` source shows the authenticated D1 persistence and solution routes used by the private deployment. The standalone build has no dependency on those routes. Private project identifiers, secrets and user records are excluded.

## Contributing a question

Add the question, examples, extra tests and hint to `lib/problems.ts`. Add matching reference implementations in `lib/answers.ts` and `lib/javaAnswers.ts`. Update the drivers if you introduce a new input or return type. Run both test commands before submitting a change.

Compiler and font notices are included in the built `public/licenses/` directory. The toolchains are installed from npm during setup.
