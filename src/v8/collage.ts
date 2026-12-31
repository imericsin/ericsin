/** Work's mixed layout, by hand, after braydenpetersen.com: each project keeps its own
    shape and gets its own width. Widths are the page's own columns (`--cols`: one wide,
    then four narrow), so every image starts on an edge the header and links use.
    A cell is [columns it spans, the projects stacked in it]. */
export const ROWS: [span: number, slugs: string[]][][] = [
  [[1, ['VICTORY-PLUS']], [4, ['LilyLink']]],
  [[1, ['APMC']], [2, ['ProducerAI']], [2, ['You']]],
  [[3, ['REVOPS']], [2, ['Mosaic Finance', 'Sage Dermatology']]],
  [[1, ['Domain Money']], [2, ['Teladerma']], [2, ['Auditboard']]],
  [[1, ['OMOMO']], [4, ['Lime']]],
]
