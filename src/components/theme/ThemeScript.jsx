import { THEME_STORAGE_KEY, THEME_TOKENS, cssVar } from "@/lib/theme/theme";

const vars = Object.fromEntries(THEME_TOKENS.map(({ key }) => [key, cssVar(key)]));

/**
 * Applies the saved theme colors before the first paint, so a custom theme
 * never flashes the default blue. Only valid #rrggbb values are applied.
 * BE-1: the server renders these variables from the business record instead.
 */
export default function ThemeScript() {
  const code = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})||"null");var c=s&&s.state&&s.state.colors;if(c){var v=${JSON.stringify(vars)},r=document.documentElement.style;for(var k in v){if(/^#[0-9a-f]{6}$/i.test(c[k]||""))r.setProperty(v[k],c[k]);}}}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
