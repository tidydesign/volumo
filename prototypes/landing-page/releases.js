// Featured releases per genre, picked at random from volumo.com (Dec 2026).
// Drum & Bass is the set from the Figma design. Covers live in assets/releases.

// Imported, not string paths: Vite only puts files it sees imported into the build (Vercel)
const covers = import.meta.glob('./assets/releases/*', { eager: true, query: '?url', import: 'default' })
const cover = (file) => covers[`./assets/releases/${file}`]

export const GENRES = [
  {
    name: 'Drum & Bass',
    releases: [
      { title: 'Blue Pulse [EP]', artists: 'Hiraeth', cover: cover('release-1.png') },
      { title: 'Why Am I Built This Way / More Than A Warning', artists: 'SangLien', cover: cover('release-2.png') },
      { title: 'Q45 / The Promised Lands', artists: 'X-E-Dos', cover: cover('release-3.png') },
      { title: 'Now You Are Gone', artists: 'FX909', cover: cover('release-4.png') },
      { title: 'Help Me', artists: 'Destiny', cover: cover('release-5.png') },
    ],
  },
  {
    name: 'Techno',
    releases: [
      { title: 'Furia', artists: 'Mode Regressiøn', cover: cover('64ec083d.jpg') },
      { title: 'Get More Of EP', artists: 'DJ Geto Man, Trackhead Steve', cover: cover('0040b3d7.jpg') },
      { title: 'Sidewalk Tunels', artists: 'HAX (PL)', cover: cover('6754eaea.jpg') },
      { title: 'Self Embodiment', artists: 'Ariet', cover: cover('4b9dd228.jpg') },
      { title: 'Ambivalente', artists: 'DRUNKARD', cover: cover('ce00cf7d.jpg') },
    ],
  },
  {
    name: 'House',
    releases: [
      { title: 'Love Is In The Air', artists: 'Kardano', cover: cover('3c165fda.jpg') },
      { title: 'TOCA! Music 2026', artists: 'Luca Guerrieri, Black Legend, Ridney', cover: cover('5e966741.jpg') },
      { title: 'Northern Lights', artists: 'Gene Farris', cover: cover('fc752c71.jpg') },
      { title: 'Inside My Head', artists: 'Guido Nemola, Rez | Alberto Rettore', cover: cover('737966bd.jpg') },
      { title: 'Best Of Toolroom 2026', artists: 'Simon Fava, Armand Van Helden, Mark Knight', cover: cover('2989b96f.jpg') },
    ],
  },
  {
    name: 'Tech House',
    releases: [
      { title: 'You See Me', artists: 'Ayala (MX), J.Wheel', cover: cover('ed92031a.jpg') },
      { title: 'Rhythm Section EP', artists: 'Anzzo', cover: cover('4e7d088c.jpg') },
      { title: 'Get Down', artists: 'Igor Zanga', cover: cover('7c40bb11.jpg') },
      { title: 'Grey Goose Bitches', artists: 'Someguy', cover: cover('cd2b58ff.jpg') },
      { title: 'TOCA! Music 2026', artists: 'Luca Guerrieri, Honey Dews, Mat Aus', cover: cover('5e966741.jpg') },
    ],
  },
  {
    name: 'Progressive House',
    releases: [
      { title: 'The Cure', artists: 'Elliot Moriarty, Gustin, Around Us', cover: cover('d98afecd.jpg') },
      { title: 'Permanent Higher State', artists: 'Huminal', cover: cover('c0169429.jpg') },
      { title: 'Ground Speed Tools, Vol. 2', artists: 'Charleeps, User1994, 2TM', cover: cover('0062acaf.jpg') },
      { title: 'Otium EP', artists: 'Red Led', cover: cover('0e3e10d9.jpg') },
      { title: 'Hyperheart', artists: 'Ricardo Baez', cover: cover('47da1c55.jpg') },
    ],
  },
  {
    name: 'Deep House',
    releases: [
      { title: 'On Fire', artists: 'Jorge Mattos', cover: cover('14d2c32d.jpg') },
      { title: 'Needing You EP', artists: 'WNSTN', cover: cover('7ceefe68.jpg') },
      { title: 'Rendition VA', artists: 'Menson', cover: cover('515d3451.jpg') },
      { title: 'Playing On MMy Mind', artists: 'Franksen', cover: cover('1a0c6dbd.jpg') },
      { title: "I Can't Escape (Deeplomatik Remix)", artists: 'Adam Joseph, Seb Skalski', cover: cover('a2f72b95.jpg') },
    ],
  },
  {
    name: 'Minimal / Deep Tech',
    releases: [
      { title: 'Playerz', artists: 'Moruki', cover: cover('6c08b590.jpg') },
      { title: 'Brighter EP', artists: 'Guy From Downstairs', cover: cover('6729469e.jpg') },
      { title: 'The Big One', artists: 'SSYSTEM', cover: cover('1ff437e4.jpg') },
      { title: 'Twisted For Life', artists: 'Kristof L, Leo (BR)', cover: cover('8d66184d.jpg') },
      { title: 'Goose/ Hectical', artists: 'Swayzak', cover: cover('e6c74418.jpg') },
    ],
  },
]
