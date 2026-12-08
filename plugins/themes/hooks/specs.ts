import type { makeColors } from './make-colors.js'

type Hex = `#${string}`

/** One theme, in the shape of claude-themes/themes/<id>.json. */
export type Spec = {
  id: string
  name: string
  makeColors: Parameters<typeof makeColors>[0]
  bubble?: { light?: { bg: Hex; text: Hex }; dark?: { bg: Hex; text: Hex } }
  backdrop:
    | { kind: 'flat' }
    | { kind: 'gradient'; stops: Hex[]; angle?: number }
    | { kind: 'scene'; svg: string }
}

type WashMode = {
  page: Hex
  glows: [[Hex, number], [Hex, number], [Hex, number]]
}

function wash(light: WashMode, dark: WashMode): string {
  const offsets = [0, 0.55, 1]
  const geometry = [
    { x: -1920, y: -1000, width: 3840, height: 2000 },
    { x: -160, y: -1100, width: 3520, height: 2200 },
    { x: -1088, y: 300, width: 3840, height: 1400 },
  ] as const

  const rules = ({ page, glows }: WashMode) => {
    const stops = glows.map(([color, opacity], glow) => {
      const opacities = [opacity, (opacity * 0.37).toFixed(4), 0]
      return opacities.map((value, stop) =>
        `.glow-${glow}-${stop}{stop-color:${color};stop-opacity:${value}}`,
      ).join('')
    }).join('')
    return `.page{fill:${page}}${stops}`
  }

  const gradients = geometry.map((_, glow) => {
    const stops = offsets.map((offset, stop) =>
      `<stop class="glow-${glow}-${stop}" offset="${offset}"/>`,
    ).join('')
    return `<radialGradient id="wash-${glow}" cx="0.5" cy="0.5" r="0.5">${stops}</radialGradient>`
  }).join('')

  const layers = ([2, 0, 1] as const).map(glow => {
    const { x, y, width, height } = geometry[glow]
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="url(#wash-${glow})"/>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="none"><style>${rules(light)}@media (prefers-color-scheme: dark){${rules(dark)}}</style><defs>${gradients}</defs><rect class="page" width="1600" height="1000"/>${layers}</svg>`
}

export const SPECS: Spec[] = [
  {
    id: 'pine',
    name: 'Pine',
    makeColors: {
      label: 'Pine',
      roles: { accent: '#1F4A42', danger: '#962B1D', success: '#2F7A3E', warning: '#E9B04A', pro: '#2E5F8A' },
      light: { gray: { anchors: { 'surface-0': '#F2F6F4', 'surface-1': '#F8FBF9', 'surface-2': '#FFFFFF', 'text-primary': '#13201C', 'text-secondary': '#1A4038', 'text-muted': '#51605A' } } },
      dark: { gray: { anchors: { 'surface-0': '#0B110F', 'surface-1': '#141D1A', 'surface-2': '#1B2A25', 'surface-3': '#1F2D28', 'text-primary': '#E9EFEC', 'text-secondary': '#C4DAD2', 'text-muted': '#A3B0AA' } } },
    },
    bubble: { light: { bg: '#1F4A42', text: '#FFFFFF' }, dark: { bg: '#8CCFBA', text: '#0B110F' } },
    backdrop: {
      kind: 'scene',
      svg: wash(
        { page: '#F2F6F4', glows: [['#B5DCC9', 1], ['#F0A914', 1], ['#CFE6DA', 1]] },
        { page: '#101A17', glows: [['#3E8F7B', 0.26], ['#E9B04A', 0.36], ['#3E8F7B', 0.16]] },
      ),
    },
  },
  {
    "id": "violet",
    "name": "Violet",
    "makeColors": {
      "label": "Violet",
      "roles": {
        "accent": "#651FC2",
        "danger": "#AA243B",
        "success": "#246937",
        "warning": "#A44900",
        "pro": "#245A9B"
      },
      "light": {
        "gray": {
          "anchors": {
            "surface-0": "#F8F3FF",
            "surface-1": "#FCF8FF",
            "surface-2": "#FFFDFF",
            "text-primary": "#241234",
            "text-secondary": "#442E55",
            "text-muted": "#634E74"
          }
        }
      },
      "dark": {
        "gray": {
          "anchors": {
            "surface-0": "#23132E",
            "surface-1": "#291835",
            "surface-2": "#2E1C3C",
            "surface-3": "#331F41",
            "text-primary": "#FAF1FF",
            "text-secondary": "#E0CBEF",
            "text-muted": "#C7B0D8"
          }
        }
      }
    },
    "bubble": {
      "light": {
        "bg": "#651FC2",
        "text": "#FFFFFF"
      },
      "dark": {
        "bg": "#7832C6",
        "text": "#FFFFFF"
      }
    },
    "backdrop": {
      "kind": "scene",
      "svg": wash(
        { page: '#F8F3FF', glows: [['#B78BEF', 0.38], ['#FFA057', 0.96], ['#D1B4F1', 0.42]] },
        { page: '#23132E', glows: [['#71399B', 0.43], ['#A54D2C', 0.9], ['#5A367B', 0.15]] },
      ),
    }
  },
  {
    "id": "wine",
    "name": "Wine",
    "makeColors": {
      "label": "Wine",
      "roles": {
        "accent": "#781335",
        "danger": "#BD3517",
        "success": "#286437",
        "warning": "#795007",
        "pro": "#2F568E"
      },
      "light": {
        "gray": {
          "anchors": {
            "surface-0": "#F5EDDD",
            "surface-1": "#FAF3E6",
            "surface-2": "#FFFAF1",
            "text-primary": "#2E1719",
            "text-secondary": "#553038",
            "text-muted": "#6E4D4A"
          }
        }
      },
      "dark": {
        "gray": {
          "anchors": {
            "surface-0": "#28171A",
            "surface-1": "#301B1E",
            "surface-2": "#361F22",
            "surface-3": "#3B2225",
            "text-primary": "#F8EBD6",
            "text-secondary": "#EBD2BB",
            "text-muted": "#D0AE9D"
          }
        }
      }
    },
    "bubble": {
      "light": {
        "bg": "#781335",
        "text": "#FFF5E3"
      },
      "dark": {
        "bg": "#842646",
        "text": "#FFF1DB"
      }
    },
    "backdrop": {
      "kind": "scene",
      "svg": wash(
        { page: '#F5EDDD', glows: [['#C990A0', 0.38], ['#EFC389', 0.96], ['#E6B9A1', 0.42]] },
        { page: '#28171A', glows: [['#77304A', 0.43], ['#845035', 0.9], ['#64313B', 0.45]] },
      ),
    }
  },
  {
    "id": "lagoon",
    "name": "Lagoon",
    "makeColors": {
      "label": "Lagoon",
      "roles": {
        "accent": "#006776",
        "danger": "#AF332F",
        "success": "#27662D",
        "warning": "#815000",
        "pro": "#683DAB"
      },
      "light": {
        "gray": {
          "anchors": {
            "surface-0": "#F0FCFF",
            "surface-1": "#F6FDFF",
            "surface-2": "#FCFFFF",
            "text-primary": "#102B36",
            "text-secondary": "#254752",
            "text-muted": "#3F626F"
          }
        }
      },
      "dark": {
        "gray": {
          "anchors": {
            "surface-0": "#0C2531",
            "surface-1": "#102C39",
            "surface-2": "#13323F",
            "surface-3": "#163644",
            "text-primary": "#E9FAFF",
            "text-secondary": "#C4E4ED",
            "text-muted": "#A7CDD7"
          }
        }
      }
    },
    "bubble": {
      "light": {
        "bg": "#006776",
        "text": "#F2FEFF"
      },
      "dark": {
        "bg": "#007A8A",
        "text": "#FFFFFF"
      }
    },
    "backdrop": {
      "kind": "scene",
      "svg": wash(
        { page: '#F0FCFF', glows: [['#70DDF0', 0.38], ['#FF9C86', 0.96], ['#A9E9F0', 0.42]] },
        { page: '#0C2531', glows: [['#126B83', 0.43], ['#A05557', 0.9], ['#24576F', 0.45]] },
      ),
    }
  },
]
