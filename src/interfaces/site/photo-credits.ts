/**
 * Créditos de las fotos del sitio, todas de Wikimedia Commons: lugar, autor, licencia (con su
 * enlace, salvo dominio público) y la ficha del archivo original. El pie de página los lista.
 */
export interface PhotoCredit {
  /** Ruta de la foto en `public/` (`/fotos/plaza-de-armas.jpg`). */
  readonly src: string
  readonly place: string
  readonly author: string
  readonly license: string
  readonly licenseUrl?: string
  /** Ficha del archivo en Wikimedia Commons. */
  readonly page: string
}

const BY_SA_4 = {
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es',
} as const

const BY_2 = {
  license: 'CC BY 2.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/2.0/deed.es',
} as const

const FILE = 'https://commons.wikimedia.org/wiki/File:'

export const PHOTO_CREDITS: readonly PhotoCredit[] = [
  {
    src: '/fotos/plaza-de-armas.jpg',
    place: 'Plaza de Armas',
    author: 'Joseperuano',
    ...BY_SA_4,
    page: `${FILE}Plaza_de_Armas_de_Carabayllo.jpg`,
  },
  {
    src: '/fotos/laderas.jpg',
    place: 'Laderas del distrito',
    author: 'C. Santana',
    license: 'dominio público',
    page: `${FILE}Carabayllo_17.jpg`,
  },
  {
    src: '/fotos/palacio-municipal.jpg',
    place: 'Palacio Municipal',
    author: 'Percy Patrick Yamo Cruz',
    ...BY_SA_4,
    page: `${FILE}Municipalidad_del_distrito_de_Carabayllo_03.jpg`,
  },
  {
    src: '/fotos/municipalidad.jpg',
    place: 'Municipalidad',
    author: 'Percy Patrick Yamo Cruz',
    ...BY_SA_4,
    page: `${FILE}Municipalidad_del_distrito_de_Carabayllo_02.jpg`,
  },
  {
    src: '/fotos/paseo-de-la-plaza.jpg',
    place: 'Paseo de la Plaza',
    author: 'Percy Patrick Yamo Cruz',
    ...BY_SA_4,
    page: `${FILE}Plaza_de_Armas_del_distrito_Carabayllo_04.jpg`,
  },
  {
    src: '/fotos/muralla-tungasuca.jpg',
    place: 'Muralla de Tungasuca',
    author: 'Edin Romero',
    ...BY_SA_4,
    page: `${FILE}Muralla_Tungasuca_en_Carabayllo.jpg`,
  },
  {
    src: '/fotos/casa-hacienda-punchauca.jpg',
    place: 'Casa hacienda Punchauca',
    author: 'Yhhue91',
    ...BY_SA_4,
    page: `${FILE}Casa_hacienda_Punchauca-Lima-Per%C3%BA_2.jpg`,
  },
  {
    src: '/fotos/casa-hacienda-caballero.jpg',
    place: 'Casa hacienda Caballero',
    author: 'Jasdrade',
    ...BY_SA_4,
    page: `${FILE}Casa_Hacienda_Caballero.jpg`,
  },
  {
    src: '/fotos/capilla-hacienda-caballero.jpg',
    place: 'Capilla de la hacienda Caballero',
    author: 'Jasdrade',
    ...BY_SA_4,
    page: `${FILE}Capilla_de_la_Casa_Hacienda_Caballero.jpg`,
  },
  {
    src: '/fotos/fundo-el-fortin.jpg',
    place: 'Fundo El Fortín',
    author: 'Jonathan Marco Corredor Obispo',
    ...BY_SA_4,
    page: `${FILE}LIM-138_(22).jpg`,
  },
  {
    src: '/fotos/lomas-de-zapallal.jpg',
    place: 'Lomas de Zapallal',
    author: 'Panaka Rimaq Mayu',
    ...BY_SA_4,
    page: `${FILE}Las_Lomas_de_Zapallal_17.jpg`,
  },
  {
    src: '/fotos/valle-del-chillon.jpg',
    place: 'Cauce del río Chillón',
    author: 'Ministerio de Defensa del Perú',
    ...BY_2,
    page: `${FILE}Sobrevuelo_por_los_cauces_de_los_r%C3%ADos_Chill%C3%B3n,_R%C3%ADmac_y_Lur%C3%ADn_-_54325175632.jpg`,
  },
  {
    src: '/fotos/huaca-con-con.jpg',
    place: 'Huaca Con Con',
    author: 'Emerson Quiroz',
    ...BY_SA_4,
    page: `${FILE}Toma_de_la_huaca_Templo_de_Kon_de_forma_frontal.jpg`,
  },
]

/** Crédito corto para un pie de foto: «Autor · licencia». */
export function shortCredit(src: string): string {
  const credit = PHOTO_CREDITS.find((item) => item.src === src)
  return credit ? `${credit.author} · ${credit.license}` : ''
}
