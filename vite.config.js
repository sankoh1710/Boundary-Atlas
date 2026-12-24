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
