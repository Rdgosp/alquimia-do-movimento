import { describe, it, expect } from 'vitest'
import { seg, lerpRect, fibonacciStops, PHI, pulse } from '../src/continuity/math'
import { goldenConstruction } from '../src/scenes/geometry'
import { step, intent, nodeText, NODES } from '../src/components/chatbot'
import { TRANSITIONS } from '../src/continuity/transitions'
import { SCENES } from '../src/continuity/scenes'
import { WORLD_KEYS, DEFAULT_WORLD } from '../src/world/worldStates'
import { windowStartRect, WINDOW_ASPECT, mascotRect, frameRect, phoneScreenRect } from '../src/continuity/handoffRects'
import { buildBriefing } from '../src/components/Contact'

describe('matemática da continuidade', () => {
  it('seg é limitado e reversível', () => {
    expect(seg(-1, 0, 1)).toBe(0)
    expect(seg(0.5, 0, 1)).toBe(0.5)
    expect(seg(2, 0, 1)).toBe(1)
  })
  it('pulse sobe e desce', () => {
    expect(pulse(0, 0.2, 0.8)).toBe(0)
    expect(pulse(0.5, 0.2, 0.8)).toBe(1)
    expect(pulse(0.9, 0.2, 0.8)).toBe(0)
  })
  it('lerpRect interpola as extremidades', () => {
    const a = { x: 0, y: 0, w: 10, h: 10 }
    const b = { x: 10, y: 20, w: 30, h: 40 }
    expect(lerpRect(a, b, 0)).toEqual(a)
    expect(lerpRect(a, b, 1)).toEqual(b)
  })
  it('fibonacci normalizado termina em 1 e é crescente', () => {
    const f = fibonacciStops(13)
    expect(f[f.length - 1]).toBeCloseTo(1)
    for (let i = 1; i < f.length; i++) expect(f[i]).toBeGreaterThan(f[i - 1])
  })
})

describe('construção áurea', () => {
  it('quadrados decrescem em razão φ e o polo fica dentro do retângulo', () => {
    const g = goldenConstruction(1000, 8)
    for (let i = 1; i < g.squares.length; i++) expect(g.squares[i - 1].s / g.squares[i].s).toBeCloseTo(PHI, 3)
    expect(g.pole[0]).toBeGreaterThan(0)
    expect(g.pole[0]).toBeLessThan(1000)
    expect(g.pole[1]).toBeLessThan(1000 / PHI)
  })
})

describe('passagens (handoffs)', () => {
  it('a vitrine inicial mantém a proporção áurea e cabe na tela', () => {
    for (const [vw, vh] of [
      [1440, 900],
      [375, 812],
      [1920, 1080],
    ]) {
      const r = windowStartRect(vw, vh)
      expect(r.w / r.h).toBeCloseTo(WINDOW_ASPECT)
      expect(r.x).toBeGreaterThanOrEqual(0)
      expect(r.x + r.w).toBeLessThanOrEqual(vw + 0.5)
    }
  })
  it('a moldura envolve o personagem', () => {
    const m = mascotRect(1440, 900, false)
    const f = frameRect(1440, 900, false)
    expect(f.x).toBeLessThan(m.x)
    expect(f.y + f.h).toBeGreaterThan(m.y + m.h)
  })
  it('a tela do celular é 9:19.5', () => {
    const p = phoneScreenRect(1440, 900, false)
    expect(p.w / p.h).toBeCloseTo(9 / 19.5)
  })
})

describe('contratos', () => {
  it('toda transição liga cenas existentes, em sequência, com intervalo válido', () => {
    const ids = SCENES.map((s) => s.id)
    for (const t of TRANSITIONS) {
      expect(ids).toContain(t.from)
      expect(ids).toContain(t.to)
      expect(ids.indexOf(t.to)).toBe(ids.indexOf(t.from) + 1)
      expect(t.range[0]).toBeGreaterThanOrEqual(0)
      expect(t.range[1]).toBeLessThanOrEqual(1)
      expect(t.range[0]).toBeLessThan(t.range[1])
    }
  })
  it('keyframes do mundo apontam para cenas e chaves conhecidas', () => {
    const ids = SCENES.map((s) => s.id)
    for (const k of WORLD_KEYS) {
      expect(ids).toContain(k.scene)
      for (const m of [true, false]) for (const key of Object.keys(k.state(m))) expect(key in DEFAULT_WORLD).toBe(true)
    }
  })
})

describe('assistente demonstrativo', () => {
  it('qualifica um pedido de evento', () => {
    let r = step('evento', {})
    expect(r.node).toBe('evento')
    r = step('p:20 a 80', r.ctx)
    expect(r.node).toBe('quando')
    r = step('q:este mês', r.ctx)
    expect(r.node).toBe('resumo')
    expect(nodeText('resumo', r.ctx)).toContain('20 a 80 pessoas')
  })
  it('entende intenções por palavra-chave (sem IA) e cai em fallback', () => {
    expect(intent('Que horas vocês abrem?')).toBe('horarios')
    expect(intent('qual o endereço')).toBe('onde')
    expect(intent('quero orçamento p/ festa')).toBe('evento')
    expect(intent('xyz')).toBe('fallback')
  })
  it('todas as opções levam a nós existentes', () => {
    for (const n of Object.values(NODES))
      for (const o of n.options) if (!o.id.includes(':')) expect(NODES[o.id]).toBeDefined()
  })
})

describe('contato', () => {
  it('gera briefing com necessidades e sem dados inventados', () => {
    const b = buildBriefing(['personagem', 'video'], 'Ana', 'Padaria Sol', 'Um mascote para o pão')
    expect(b).toContain('Ana')
    expect(b).toContain('Padaria Sol')
    expect(b).toContain('Criar um personagem')
    expect(b).toContain('Produzir ou editar um vídeo')
    expect(b).not.toMatch(/@|\+55|\d{4}-\d{4}/)
  })
})

import { STOPS, tourDuration } from '../src/components/tour'

describe('jornada guiada', () => {
  it('paradas seguem a ordem da narrativa e terminam no contato', () => {
    const order = [...SCENES.map((s) => s.id), 'contato']
    let prev = -1
    for (const s of STOPS) {
      const pos = order.indexOf(s.scene) + s.at
      expect(order).toContain(s.scene)
      expect(pos).toBeGreaterThan(prev)
      prev = pos
    }
    expect(STOPS[STOPS.length - 1].scene).toBe('contato')
  })
  it('tempo total de leitura fica perto de 2 minutos', () => {
    expect(tourDuration()).toBeGreaterThan(80)
    expect(tourDuration()).toBeLessThan(150)
  })
})
