import {
  faCode, faPenRuler, faFilm, faBullhorn, faLanguage, faGraduationCap, faPalette, faShapes,
} from '@fortawesome/free-solid-svg-icons'

// icon + colour per skill category
export const CATEGORY_META = {
  Programming: { icon: faCode, color: '#364fc7', bg: '#edf2ff' },
  'Graphic Design': { icon: faPenRuler, color: '#c2255c', bg: '#fff0f6' },
  'Video & Animation': { icon: faFilm, color: '#6741d9', bg: '#f3f0ff' },
  'Digital Marketing': { icon: faBullhorn, color: '#d9480f', bg: '#fff4e6' },
  Languages: { icon: faLanguage, color: '#1971c2', bg: '#e7f5ff' },
  Academics: { icon: faGraduationCap, color: '#2b8a3e', bg: '#ebfbee' },
  'Music & Arts': { icon: faPalette, color: '#a61e4d', bg: '#fff0f6' },
  Other: { icon: faShapes, color: '#495057', bg: '#f1f3f5' },
}

export const categoryMeta = (name) => CATEGORY_META[name] ?? CATEGORY_META.Other
