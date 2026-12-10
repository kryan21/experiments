export type Member = {
  name: string
  role: string
  accent: string
  img: string
}

/* Sample team — swap in real people, roles and cut-out portraits for a live site. */
export const MEMBERS: Member[] = [
  { name: 'Emily', role: 'Product Designer', accent: '#ff8a8a', img: 'assets/emily.webp' },
  { name: 'Michael', role: 'Lead Developer', accent: '#5ea8ff', img: 'assets/michael.webp' },
  { name: 'Steven', role: 'Marketing Lead', accent: '#2fe0e0', img: 'assets/steven.webp' },
  { name: 'Sophia', role: 'Photographer', accent: '#b18cff', img: 'assets/sophia.webp' },
]
