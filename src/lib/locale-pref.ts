// Elección de idioma guardada. El middleware la lee (cookie NEXT_LOCALE) y redirige `/` → `/es`.
export function setLocalePref(locale: 'en' | 'es'): void {
  document.cookie = `NEXT_LOCALE=${locale};path=/;max-age=31536000;samesite=lax`
}
