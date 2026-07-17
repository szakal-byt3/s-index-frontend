import { readonly, ref } from 'vue';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const META_COLORS: Record<Theme, string> = { light: '#ffffff', dark: '#0f1115' };

const media = window.matchMedia('(prefers-color-scheme: dark)');

function storedTheme(): Theme | null {
  const value = localStorage.getItem(STORAGE_KEY);
  return value === 'light' || value === 'dark' ? value : null;
}

const theme = ref<Theme>(storedTheme() ?? (media.matches ? 'dark' : 'light'));

function apply(value: Theme) {
  document.documentElement.classList.toggle('dark', value === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLORS[value]);
}

apply(theme.value);

// Follow the system preference until the user picks a theme explicitly.
media.addEventListener('change', (event) => {
  if (storedTheme() === null) {
    theme.value = event.matches ? 'dark' : 'light';
    apply(theme.value);
  }
});

export function useTheme() {
  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_KEY, theme.value);
    apply(theme.value);
  }

  return { theme: readonly(theme), toggleTheme };
}
