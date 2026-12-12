const files = import.meta.glob('../assets/brands/*.{svg,webp,png}', {
  eager: true, query: '?url', import: 'default',
})

const logos = {}
for (const [path, url] of Object.entries(files)) {
  logos[path.split('/').pop().replace(/\.\w+$/, '')] = url
}

export const getBrandLogo = (slug) => logos[slug]