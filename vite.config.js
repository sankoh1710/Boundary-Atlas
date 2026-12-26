import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
// Generate independent lazy chunks from the canonical ISTAT files for dev and production.
function splitMunicipalities() {
  const read = (name) =>
    JSON.parse(readFileSync('src/data/' + name + '.json', 'utf8'))
  const shapes = read('it-Com-map')
  const parts = {}
  for (const [id, [, province]] of Object.entries(read('it-Com'))) {
    if (!shapes[id]) throw new Error('Missing municipal shape ' + id)
    ;(parts[province] ??= {})[id] = shapes[id]
  }
  mkdirSync('src/generated', { recursive: true })
  for (const [province, part] of Object.entries(parts))
    writeFileSync('src/generated/' + province + '.json', JSON.stringify(part))
}
splitMunicipalities()
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'departements', test: /fr-departements[.]json/ },
            { name: 'kreise', test: /kreise[.]json/ },
            { name: 'districts', test: /districts[.]json/ },
            {
              name: 'boundaries',
              test: /(counties|regions|context|coasts)[.]json/,
            },
          ],
        },
      },
    },
  },
})
