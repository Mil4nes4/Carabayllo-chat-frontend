export interface HeroPhoto {
  readonly src: string
  readonly place: string
  readonly credit: string
  readonly alt: string
  readonly position: string
}

export const HERO_PHOTOS: readonly HeroPhoto[] = [
  {
    src: '/fotos/casa-hacienda-caballero.jpg',
    place: 'Casa hacienda Caballero',
    credit: 'Jasdrade · CC BY-SA 4.0',
    alt: 'Fachada de la casa hacienda Caballero con los cerros detrás',
    position: 'center 55%',
  },
  {
    src: '/fotos/plaza-de-armas.jpg',
    place: 'Plaza de Armas',
    credit: 'Joseperuano · CC BY-SA 4.0',
    alt: 'Plaza de Armas de Carabayllo con jardines y los cerros al fondo',
    position: 'center 60%',
  },
  {
    src: '/fotos/laderas.jpg',
    place: 'Laderas del distrito',
    credit: 'C. Santana · dominio público',
    alt: 'Calle de Carabayllo con casas en las laderas y los cerros al fondo',
    position: 'center 45%',
  },
  {
    src: '/fotos/palacio-municipal.jpg',
    place: 'Palacio Municipal',
    credit: 'Percy Patrick Yamo Cruz · CC BY-SA 4.0',
    alt: 'Edificio de la Municipalidad de Carabayllo',
    position: 'center 35%',
  },
  {
    src: '/fotos/muralla-tungasuca.jpg',
    place: 'Muralla de Tungasuca',
    credit: 'Edin Romero · CC BY-SA 4.0',
    alt: 'Muralla arqueológica de Tungasuca',
    position: 'center 50%',
  },
]

/** Fotos de la portada de capítulos: empieza por las laderas, como el concepto «Del cerro al río». */
export const STORY_PHOTOS: readonly HeroPhoto[] = [
  ...HERO_PHOTOS.filter((photo) => photo.src === '/fotos/laderas.jpg'),
  ...HERO_PHOTOS.filter((photo) => photo.src !== '/fotos/laderas.jpg'),
]
