// Editorial labels for the Dec 19 Board snapshot. The numbers refer only to this drawing.
export const ideas = [
  ['One GPU', 'In progress', 'Can Gemma answer one request faster than both baselines without losing points on GSM8K? The board keeps the overall question open.'],
  ['GSM8K', 'Validated', 'Freeze the same 1,319 test questions and scoring rule for all three engines. Use separate training questions for development.'],
  ['Fit in VRAM', 'Validated', 'Fit the text weights and attention cache on a 16 GB RTX 5060 Ti. All three configurations completed their six timing rounds.'],
  ['Portability', 'In progress', 'Can another agent reproduce the workflow on a different GPU? A second physical machine is still an open test.'],
  ['First token', 'Validated', 'Get the Rust implementation through all 42 layers and check its predictions against a reference.'],
  ['Baselines', 'Validated', 'Tune llama.cpp and vLLM separately. The selected assistants drafted up to six and ten tokens respectively.'],
  ['Packaging', 'Validated', 'Separate the runtime from benchmark scripts and archived experiments. Keep one public comparison with the source.'],
  ['Decode', 'Validated', 'Move from repeating phrases in the prompt to a small model that predicts a continuation. Check the predictions in one pass.'],
  ['Checklist', 'Validated', 'Give the next agent a recipe for measuring available memory and choosing a build before it starts tuning.'],
  ['First token + p95', 'Validated', 'Skip unused prompt rows. In the paired pilot the first token arrived about 33.5 ms sooner at the median. Six ideas branched from this result.'],
  ['Replay', 'Validated', 'A fresh agent rebuilt the evaluator and checked saved results on CPU. The replay checked the arithmetic without rerunning generation.'],
  ['Draft depth', 'Rejected', 'None of five confidence rules improved p95. The fastest by median changed 12 of 32 output streams. Keep the ten-token limit.'],
  ['Row cache', 'Validated', 'Caching 8,192 embedding rows saved 5,208 MiB of peak GPU memory. The median first token took about 1.5 ms longer in paired warm runs.'],
  ['Fuse projections', 'Proposed', 'Try computing several projections together. Measure the cost of packing the weights as well as the time the GPU saves.'],
  ['CUDA graphs', 'Proposed', 'Measure gaps between GPU launches first. How much time could replaying a captured sequence actually recover?'],
  ['Blackwell', 'Proposed', 'Try a projection kernel tuned for this GPU. Check numerical agreement before comparing the complete request.'],
  ['Draft tree', 'Proposed', 'Try a second continuation at uncertain steps. Check the attention mask and how the cache rolls back before timing it.'],
] as const;

// Parents in reading order. The latency and replay studies also have a sideways link.
export const parents: number[][] = [
  [], [0], [0], [0], [1, 2], [1, 2], [3], [4, 5], [3], [7], [7, 3],
  [9], [9], [9], [9], [9], [9],
];

export function boardMarkdown() {
  return ideas.map(([title, status, detail], i) => {
    const from = parents[i].map(index => ideas[index][0]);
    const origin = from.length ? ' Follows ' + from.join(' and ') + '.' : '';
    const related = i === 9 ? ' Related to Replay.' : '';
    return '- **' + title + '** (' + status + '). ' + detail + origin + related;
  }).join('\n');
}
