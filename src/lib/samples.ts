export interface SampleDocument {
  id: string;
  title: string;
  blurb: string;
  text: string;
}

export const samples: SampleDocument[] = [
  {
    id: 'paper',
    title: 'A research abstract',
    blurb: 'Citations, inline math, and a code block.',
    text: `# A quieter way to listen

Reading is a bottleneck. A speech-aware reader should not pronounce **markdown**, spill a citation [12], or spell out a fraction like $\\frac{a}{b}$.

The central result is simple: for a sequence $x_1, x_2, \\ldots, x_n$, the mean is $\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{n} x_i$. When $n \\to \\infty$, the estimate converges to the population mean.

\`\`\`python
# This block is skipped by default.
mean = sum(values) / len(values)
\`\`\`

The takeaway: hear the argument, skip the syntax. See [the notes](https://example.com/notes) for the full method.`,
  },
  {
    id: 'math',
    title: 'Math notes',
    blurb: 'Fractions, roots, sums, and matrices.',
    text: `## Quadratic formula

For $a x^2 + b x + c = 0$, the roots are

$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

## A few useful pieces

- $\\sqrt[3]{27} = 3$
- $e^{i\\pi} + 1 = 0$
- $\\int_0^1 x^2 \\, dx = \\frac{1}{3}$
- $\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}$

A matrix looks like this: $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$.

The set $\\mathbb{R}$ contains all real numbers. For every $\\epsilon > 0$, there exists $\\delta > 0$ such that $|x - a| < \\delta$ implies $|f(x) - L| < \\epsilon$.`,
  },
  {
    id: 'readme',
    title: 'A developer README',
    blurb: 'Headings, inline code, links, and fenced blocks.',
    text: `# Tiny Queue

A small, dependency-free queue for the browser.

## Install

\`\`\`bash
npm install tiny-queue
\`\`\`

## Use

\`\`\`ts
import { createQueue } from 'tiny-queue'

const queue = createQueue<number>()
queue.push(1)
queue.push(2)
console.log(queue.shift()) // 1
\`\`\`

The queue is **FIFO**, backed by a ring buffer, and uses \`O(1)\` operations. It is designed for event batches, not for persistence.

- No dependencies
- Works in every modern browser
- Ships as an ES module

Read the [API notes](https://example.com/api) before upgrading.`,
  },
  {
    id: 'essay',
    title: 'A short essay',
    blurb: 'Plain prose, quotes, and a little punctuation.',
    text: `# The case for reading out loud

Most of us read in a hurry. We skim the first sentence, jump to the bold text, and tell ourselves we have understood the page. Reading out loud interrupts that habit. It gives every clause a little time to land.

The writer Ursula K. Le Guin once said that the sound of a sentence is part of its meaning. A sentence that looks tidy on the page can stumble in the mouth. A sentence that looks plain can ring when it is spoken.

Try it with a paragraph you have been avoiding. Slow down to 0.9×. Let the voice finish the sentence before you decide what it means. You may find that the paragraph was never difficult; it was simply asking for more time.`,
  },
];
