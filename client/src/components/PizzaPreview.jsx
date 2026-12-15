import { useId, useMemo } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

const CX = 200
const CY = 200
const ORIGIN = { transformBox: 'fill-box', transformOrigin: 'center' }

// Seeded random: the pizza looks the same on every render.
function rng(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const BASE_STYLE = {
  classic: { crust: '#c98532', dough: '#ecc07a', inner: 148 },
  thin: { crust: '#d49a45', dough: '#f2d49c', inner: 160 },
  'cheese-burst': { crust: '#c98532', dough: '#ecc07a', inner: 146, burst: true },
  'whole-wheat': { crust: '#8f5a24', dough: '#bd8650', inner: 148 },
  multigrain: { crust: '#a8742f', dough: '#d2a165', inner: 148, seeds: true },
}

const SAUCE_STYLE = {
  'tomato-basil': { color: '#c8321f', swirl: 'rgba(255,200,150,0.25)' },
  arrabbiata: { color: '#a5200f', swirl: 'rgba(255,170,120,0.25)' },
  pesto: { color: '#5f8f2e', swirl: 'rgba(220,255,160,0.28)' },
  bbq: { color: '#5a2a14', swirl: 'rgba(255,190,130,0.22)' },
  'white-garlic': { color: '#f1e6cc', swirl: 'rgba(190,160,100,0.4)' },
}

const CHEESE_STYLE = {
  mozzarella: { base: '#f6e7b4', shred: '#fff4cf' },
  cheddar: { base: '#f0a634', shred: '#ffc65c' },
  parmesan: { base: '#f3ead0', shred: '#fffaf0' },
  'four-cheese': { base: '#f3d078', shred: '#fff0b0' },
}

// Same order as the veggies list in ingredients.js
const VEGGIE_ORDER = ['onion', 'capsicum', 'mushroom', 'sweet-corn', 'olives', 'jalapeno', 'tomato', 'paneer']

// 24 fixed spots (sunflower layout). Each veggie owns 3 of them,
// so toggling one veggie never moves the others.
const SLOTS = (() => {
  const r = rng(5)
  return Array.from({ length: 24 }, (_, i) => {
    const rho = Math.sqrt((i + 0.6) / 24.4) * 0.97
    const th = i * 2.39996
    return { x: Math.cos(th) * rho, y: Math.sin(th) * rho, rot: r() * 360, scale: 0.9 + r() * 0.3 }
  })
})()

function spiralPath(R) {
  const turns = 3.5
  const end = turns * 2 * Math.PI
  const pts = []
  for (let t = 0; t <= end; t += 0.15) {
    const r = R * 0.9 * (t / end)
    pts.push(`${(CX + r * Math.cos(t)).toFixed(1)} ${(CY + r * Math.sin(t)).toFixed(1)}`)
  }
  return `M${pts.join(' L')}`
}

function VeggieShape({ id }) {
  switch (id) {
    case 'onion':
      return (
        <g fill="none">
          <circle r="9" stroke="#d9b8e6" strokeWidth="3.5" />
          <circle r="9" stroke="#f6ecfa" strokeWidth="1" />
        </g>
      )
    case 'capsicum':
      return <circle r="8" fill="none" stroke="#3f9b3a" strokeWidth="4.5" strokeDasharray="34 16" strokeLinecap="round" />
    case 'mushroom':
      return (
        <g stroke="#9a8157" strokeWidth="1">
          <rect x="-3" y="1" width="6" height="9" rx="2" fill="#f1e8d6" />
          <path d="M-11 2 A11 10 0 0 1 11 2 Z" fill="#e4d3b3" />
        </g>
      )
    case 'sweet-corn':
      return (
        <g>
          <circle cx="-4" cy="0" r="3.6" fill="#f6c833" />
          <circle cx="3.5" cy="-2.5" r="3.6" fill="#f6c833" />
          <circle cx="2" cy="4" r="3.6" fill="#f2b81c" />
          <circle cx="-4.5" cy="-1" r="1.1" fill="#fff0a8" />
          <circle cx="3" cy="-3.5" r="1.1" fill="#fff0a8" />
        </g>
      )
    case 'olives':
      return <circle r="5" fill="none" stroke="#231c19" strokeWidth="4.5" />
    case 'jalapeno':
      return (
        <g>
          <circle r="8" fill="#76b043" stroke="#3f7a22" strokeWidth="1.5" />
          <circle r="4.2" fill="#b9d98a" />
          <circle cx="-1.5" cy="-1" r="0.9" fill="#f4f1c8" />
          <circle cx="1.6" cy="1.2" r="0.9" fill="#f4f1c8" />
        </g>
      )
    case 'tomato':
      return (
        <g>
          <circle r="9" fill="#d63a2b" />
          <circle r="5.2" fill="#ee6b57" />
          <circle cx="-2" cy="1" r="1" fill="#f9d37a" />
          <circle cx="2" cy="-1.5" r="1" fill="#f9d37a" />
        </g>
      )
    case 'paneer':
      return <rect x="-6" y="-6" width="12" height="12" rx="2.5" fill="#fbf3dc" stroke="#dfcb98" strokeWidth="1.2" />
    default:
      return null
  }
}

export default function PizzaPreview({ baseId, sauceId, cheeseId, veggieIds = [], className = '' }) {
  const uid = useId().replace(/:/g, '')
  const reduceMotion = useReducedMotion()
  const base = baseId ? (BASE_STYLE[baseId] ?? BASE_STYLE.classic) : undefined
  const sauce = sauceId ? (SAUCE_STYLE[sauceId] ?? SAUCE_STYLE['tomato-basil']) : undefined
  const cheese = cheeseId ? (CHEESE_STYLE[cheeseId] ?? CHEESE_STYLE.mozzarella) : undefined
  const innerR = base?.inner ?? 148
  const sauceR = innerR - 4
  const cheeseR = sauceR - 12
  const veggieR = cheeseR - 14

  const swirl = useMemo(() => spiralPath(sauceR - 6), [sauceR])

  // Crust details: blisters, cheese bumps, seeds
  const crust = useMemo(() => {
    const r = rng(11)
    const spots = Array.from({ length: 30 }, () => {
      const a = r() * Math.PI * 2
      const rad = innerR + 6 + r() * Math.max(0, 166 - innerR - 6)
      return { x: CX + Math.cos(a) * rad, y: CY + Math.sin(a) * rad, r: 1.8 + r() * 3.2, o: 0.25 + r() * 0.25 }
    })
    const bumps = Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2
      const rad = (innerR + 172) / 2
      return { x: CX + Math.cos(a) * rad, y: CY + Math.sin(a) * rad }
    })
    const seeds = Array.from({ length: 40 }, () => {
      const a = r() * Math.PI * 2
      const rad = innerR + 5 + r() * Math.max(0, 164 - innerR - 5)
      return { x: CX + Math.cos(a) * rad, y: CY + Math.sin(a) * rad, rot: r() * 180 }
    })
    return { spots, bumps, seeds }
  }, [innerR])

  // Cheese shreds and golden blisters
  const cheeseBits = useMemo(() => {
    const r = rng(21)
    const shreds = Array.from({ length: 70 }, () => {
      const a = r() * Math.PI * 2
      const rad = Math.sqrt(r()) * (cheeseR - 8)
      const ang = r() * Math.PI
      const len = 7 + r() * 7
      const x1 = CX + Math.cos(a) * rad
      const y1 = CY + Math.sin(a) * rad
      return { x1, y1, x2: x1 + Math.cos(ang) * len, y2: y1 + Math.sin(ang) * len }
    })
    const blisters = Array.from({ length: 12 }, () => {
      const a = r() * Math.PI * 2
      const rad = Math.sqrt(r()) * (cheeseR - 14)
      return { x: CX + Math.cos(a) * rad, y: CY + Math.sin(a) * rad, r: 3 + r() * 3 }
    })
    return { shreds, blisters }
  }, [cheeseR])

  const label = base
    ? `Custom pizza preview with ${[sauce && 'sauce', cheese && 'cheese', veggieIds.length && `${veggieIds.length} vegetables`]
      .filter(Boolean)
      .join(', ') || 'a base only'}`
    : 'Empty pizza board'

  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={label} className={`mx-auto block w-full max-w-[340px] ${className}`}>
      <defs>
        <radialGradient id={`${uid}-wood`} cx="0.5" cy="0.4" r="0.75">
          <stop offset="0%" stopColor="#7f5733" />
          <stop offset="100%" stopColor="#47301b" />
        </radialGradient>
        <filter id={`${uid}-blur`}>
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id={`${uid}-drop`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* Wooden board */}
      <circle cx={CX} cy={CY} r="196" fill={`url(#${uid}-wood)`} />
      <circle cx={CX} cy={CY} r="196" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
      <circle cx={CX} cy={CY} r="186" fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="1.5" />

      {!base && (
        <g>
          <circle cx={CX} cy={CY} r="150" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2" strokeDasharray="8 8" />
          <text x={CX} y={CY + 6} textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="18" fontWeight="600">
            Pick a base to start
          </text>
        </g>
      )}

      {base && <circle cx={CX} cy={CY + 8} r="172" fill="#000" opacity="0.45" filter={`url(#${uid}-blur)`} />}

      {/* Everything on the board turns slowly */}
      <motion.g
        style={ORIGIN}
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={{ repeat: Infinity, duration: 90, ease: 'linear' }}
      >
        <AnimatePresence>
          {/* 1. BASE */}
          {base && (
            <motion.g
              key={`base-${baseId}`}
              style={ORIGIN}
              initial={{ scale: 0.4, opacity: 0, rotate: -80 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 130, damping: 14 }}
            >
              <circle cx={CX} cy={CY} r="172" fill={base.crust} />
              <circle cx={CX} cy={CY} r="165" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="3" />
              {crust.spots.map((s, i) => (
                <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#7a4413" opacity={s.o} />
              ))}
              {base.burst &&
                crust.bumps.map((b, i) => (
                  <circle key={i} cx={b.x} cy={b.y} r="6.5" fill="#ffd35a" stroke="#e0a82e" strokeWidth="1.2" />
                ))}
              {base.seeds &&
                crust.seeds.map((s, i) => (
                  <ellipse key={i} cx={s.x} cy={s.y} rx="3" ry="1.6" fill="#f4e4b8" transform={`rotate(${s.rot} ${s.x} ${s.y})`} />
                ))}
              <circle cx={CX} cy={CY} r={innerR} fill={base.dough} />
              <circle cx={CX} cy={CY} r={innerR} fill="none" stroke="rgba(120,70,20,0.35)" strokeWidth="3" />
            </motion.g>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {/* 2. SAUCE */}
          {base && sauce && (
            <motion.g key={`sauce-${sauceId}`} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
              <motion.circle
                cx={CX}
                cy={CY}
                r={sauceR}
                fill={sauce.color}
                style={ORIGIN}
                initial={{ scale: 0.1, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
              <circle cx={CX} cy={CY} r={sauceR - 1.5} fill="none" stroke="rgba(0,0,0,0.16)" strokeWidth="3" />
              <motion.path
                d={swirl}
                fill="none"
                stroke={sauce.swirl}
                strokeWidth="6"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: 0.1, ease: 'easeInOut' }}
              />
            </motion.g>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {/* 3. CHEESE */}
          {base && sauce && cheese && (
            <motion.g key={`cheese-${cheeseId}`} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
              <motion.circle
                cx={CX}
                cy={CY}
                r={cheeseR}
                fill={cheese.base}
                style={ORIGIN}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.93 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
              <circle cx={CX} cy={CY} r={cheeseR} fill="none" stroke={cheese.shred} strokeWidth="4" strokeDasharray="7 6" opacity="0.55" />
              {cheeseBits.shreds.map((s, i) => (
                <motion.line
                  key={i}
                  x1={s.x1}
                  y1={s.y1}
                  x2={s.x2}
                  y2={s.y2}
                  stroke={cheese.shred}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  initial={{ opacity: 0, y: -40 }}
                  animate={{ opacity: 0.95, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.2 + i * 0.007, ease: 'easeOut' }}
                />
              ))}
              {cheeseBits.blisters.map((b, i) => (
                <motion.circle
                  key={i}
                  cx={b.x}
                  cy={b.y}
                  r={b.r}
                  fill="#c97a2b"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.32 }}
                  transition={{ delay: 0.9 + i * 0.05, duration: 0.6 }}
                />
              ))}
            </motion.g>
          )}
        </AnimatePresence>

        {/* 4. VEGGIES */}
        <g filter={`url(#${uid}-drop)`}>
          <AnimatePresence>
            {base &&
              sauce &&
              cheese &&
              veggieIds.map((id) => {
                const v = VEGGIE_ORDER.indexOf(id)
                if (v < 0) return null
                return (
                  <motion.g key={id} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                    {[0, 1, 2].map((k) => {
                      const s = SLOTS[v + 8 * k]
                      const x = CX + s.x * veggieR
                      const y = CY + s.y * veggieR
                      return (
                        <g key={k} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${s.rot.toFixed(0)}) scale(${s.scale.toFixed(2)})`}>
                          <motion.g
                            initial={{ y: -70, opacity: 0, scale: 1.6 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: k * 0.09 }}
                          >
                            <VeggieShape id={id} />
                          </motion.g>
                        </g>
                      )
                    })}
                  </motion.g>
                )
              })}
          </AnimatePresence>
        </g>
      </motion.g>
    </svg>
  )
}