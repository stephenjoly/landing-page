// Example series for the public preview. No account, prompt or session data.
const series = (seed: number, max: number) =>
  Array.from({ length: 30 }, (_, day) =>
    Math.round(
      max *
        (0.52 +
          0.33 * Math.sin(seed * day + 0.4) +
          0.13 * Math.cos(seed * day * 3)),
    ),
  )
export const activity = {
  caption: 'Sample data · no live connection',
  words: series(0.53, 5800),
  github: series(1.31, 11),
  groups: [
    { name: 'GPT', daily: series(0.7, 450000) },
    { name: 'Claude', daily: series(1.13, 210000) },
    { name: 'Gemini', daily: series(1.77, 175000) },
  ],
}
