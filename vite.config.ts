import fg from 'fast-glob'
import { defineConfig } from 'vite'

export default defineConfig(({ }) => ({
  filenameHashing: false,
  build: {
    outDir: 'assets',
    minify: false,
    assetsDir: '.',
    emptyOutDir: true,
    rollupOptions: {
      input: [
        './modules/**/*.(js)',
        './modules/components/**/*.(css)',
        './modules/theme.css',
      ],
      output: {
        dir: 'assets',
        entryFileNames: '[name].min.js',
        assetFileNames: '[name].css',
      },
      plugins: [
        {
          name: 'glob-input',
          options(options) {
            const inputs = typeof options.input === 'string' ? [options.input] : options.input

            return Array.isArray(inputs)
              ? { ...options, input: inputs.flatMap((input) => fg.sync(input)) }
              : null
          },
        },        
      ],
    },
  },
  plugins: [],
}))
