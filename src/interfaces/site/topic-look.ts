/**
 * Aspecto de cada tema del TUPA en las tarjetas de la portada y en la cabecera del catálogo:
 * un color propio (oscuro, para texto blanco encima), una foto del distrito que se tiñe con ese
 * color y una frase corta. Los temas que no figuran usan el de «Otros».
 */
export interface TopicLook {
  readonly color: string
  readonly photo: string
  readonly blurb: string
}

const OTHER: TopicLook = {
  color: '#44525a',
  photo: '/fotos/muralla-tungasuca.jpg',
  blurb: 'Acceso a la información pública, recicladores y recursos contra sanciones.',
}

const LOOKS: Readonly<Record<string, TopicLook>> = {
  Construcción: {
    color: '#7a4a2e',
    photo: '/fotos/laderas.jpg',
    blurb: 'Licencias de edificación y otros permisos para construir.',
  },
  'Terrenos y predios': {
    color: '#5b5a2c',
    photo: '/fotos/fundo-el-fortin.jpg',
    blurb: 'Habilitaciones urbanas y trámites sobre lotes y predios.',
  },
  'Negocios y publicidad': {
    color: '#8a5a14',
    photo: '/fotos/paseo-de-la-plaza.jpg',
    blurb: 'Licencias de funcionamiento, anuncios y actividades comerciales.',
  },
  'Transporte y mototaxis': {
    color: '#2f4f63',
    photo: '/fotos/plaza-de-armas.jpg',
    blurb: 'Permisos de operación, paraderos y unidades vehiculares.',
  },
  'Seguridad en edificaciones': {
    color: '#6b2f2a',
    photo: '/fotos/palacio-municipal.jpg',
    blurb: 'Inspecciones técnicas de seguridad y la renovación de su certificado.',
  },
  Tributos: {
    color: '#1f5f5a',
    photo: '/fotos/municipalidad.jpg',
    blurb: 'Reclamos, devoluciones, compensaciones y otros trámites tributarios.',
  },
  'Registro civil y documentos': {
    color: '#5d3b55',
    photo: '/fotos/capilla-hacienda-caballero.jpg',
    blurb: 'Matrimonio civil, separación convencional y copias certificadas.',
  },
  'Organizaciones vecinales': {
    color: '#2e5741',
    photo: '/fotos/casa-hacienda-punchauca.jpg',
    blurb: 'Reconocimiento y registro de las organizaciones sociales.',
  },
  Otros: OTHER,
}

export function topicLook(topic: string): TopicLook {
  return LOOKS[topic] ?? OTHER
}

/** Tono de las cabeceras de sección (verde petróleo de la portada «Del cerro al río»). */
export const BANNER_COLOR = '#173a3d'
