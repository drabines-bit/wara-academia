// Quita los @import de Google Fonts que trae el CSS de @waragps/design-system.
//
// - dist/wara.css (v1.0.0) tiene uno en la mitad del archivo: es CSS inválido
//   y rompe el build de Turbopack ("@import rules must precede all rules").
// - Inter ya se sirve self-hosted con next/font (src/app/layout.tsx), así que
//   además evita una request extra del navegador a Google.
//
// CommonJS a propósito: el transform de PostCSS de Turbopack lo carga con require().

/** @type {import('postcss').PluginCreator<void>} */
const stripRemoteFonts = () => ({
  postcssPlugin: 'strip-remote-fonts',
  AtRule: {
    import(rule) {
      if (/fonts\.googleapis\.com/.test(rule.params)) rule.remove()
    },
  },
})
stripRemoteFonts.postcss = true

module.exports = stripRemoteFonts
