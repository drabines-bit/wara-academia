import { fileURLToPath } from "node:url";

// Ruta absoluta: Turbopack resuelve los plugins desde su carpeta de build
const stripRemoteFonts = fileURLToPath(new URL("./postcss-strip-remote-fonts.cjs", import.meta.url));

const config = {
  plugins: {
    // Debe ir primero: limpia los @import de Google Fonts del CSS de Wara
    [stripRemoteFonts]: {},
    "@tailwindcss/postcss": {},
  },
};

export default config;
