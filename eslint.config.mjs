import next from 'eslint-config-next/core-web-vitals'

const config = [
  { ignores: ['.next/**', 'next-env.d.ts'] },
  ...next,
  { rules: { '@next/next/no-img-element': 'off' } }, // the pictures are already sized and compressed
]

export default config
