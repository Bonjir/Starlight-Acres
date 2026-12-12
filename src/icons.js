// All badges use a shared 64-unit viewBox. No referenced ids, so a page can
// contain many instances of the same badge in its HUD and inventory.
const ink = '#633f32'
const path = (d, fill, stroke = ink, w = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const paint = (d, fill) => path(d, fill, 'none', 0)
const line = (d, c = ink, w = 2.6) => path(d, 'none', c, w)
const disc = (x, y, r, fill, stroke = 'none', w = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const group = (transform, art) => `<g transform="${transform}">${art}</g>`
const star = (x, y, size, fill = '#fffbe0') =>
  group(`translate(${x} ${y}) scale(${size})`, paint('M0-6Q.9-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6', fill))

const grip =
  path('M5 50L15 40L24 49L14 59Q11 61 7 57T5 50Z', '#b65a32', ink, 2.6) +
  line('M10 51L15 46', '#ffa15b', 3) +
  line('M18 37L27 46', ink, 2)

const handle =
  path('M6 51Q5 53 8 56T14 58L56 14Q59 11 55 7T48 6Z', '#d98a45') +
  line('M12 49L47 12', '#ffcf79', 3.4) + grip

const hoe = handle +
  path('M35 21L41 14L50 22L43 30Z', '#7194a1') +
  path('M9 9Q22 4 33 7L45 18L40 24L32 17L23 29Q13 27 4 20Z', '#87afc1') +
  paint('M10 10Q21 6 31 8L26 12L10 17Z', '#bddde6') +
  path('M8 14Q16 19 27 22L23 29Q12 27 4 20Z', '#e4f8fa', ink, 2.5) +
  line('M31 11L28 15', '#527381', 2.6) +
  line('M39 20L41 18', '#e3f9fa', 2.2)

const pick = handle +
  path('M7 6Q29 1 46 18Q62 34 58 57Q49 39 37 27T7 6Z', '#7799aa') +
  paint('M13 7Q31 6 45 20Q55 30 57 47Q51 33 43 25Q32 13 13 7', '#d6eef2') +
  line('M20 8.5L25 11', '#fffceb', 2.2) +
  path('M32 19L41 10L53 22L44 31Z', '#5b879e') +
  line('M36 19L41 14L48 21', '#abdae3', 2.5) +
  disc(42, 21, 2.2, '#fff4bb')

const axe = handle +
  path('M27 14L37 5L48 14Q46 21 59 27Q58 42 43 48Q39 34 32 30L37 24Z', '#e86346') +
  paint('M32 15L37 8L46 15L44 19L37 14L34 17Z', '#ffa275') +
  path('M38 38Q48 34 52 23L59 27Q58 42 43 48Z', '#acd2dc') +
  line('M44 44Q52 40 56 30', '#f7fffc', 3.3) +
  path('M31 23L42 12L50 20L39 31Z', '#ab4f36') +
  line('M35 23L42 16', '#ffb478', 2.6) +
  disc(42, 22, 2.2, '#ffe59c')

const water =
  path('M22 29Q20 7 36 7Q50 7 49 28H43Q43 13 36 13Q27 13 29 29Z', '#69c6eb') +
  path('M44 26Q59 19 60 31Q61 46 45 46V40Q54 39 54 33Q54 28 45 33Z', '#66bee5') +
  path('M25 51Q16 44 9 26L13 23L30 38Z', '#58aeda') +
  line('M13 28L20 36', '#bbf2fb', 2.7) +
  path('M4 23Q2 21 7 17T14 14L16 24L9 29Z', '#8adbf1') +
  line('M6 21L12 16', '#e0fbff', 2.4) +
  path('M20 26Q34 23 49 26L50 52Q39 59 21 54Z', '#63c4e6') +
  paint('M40 28H48L49 51Q37 56 22 52L22 47Q34 50 41 46Z', '#3996c6') +
  path('M19 23Q33 20 50 23L50 28Q34 30 19 28Z', '#b3ebf3', ink, 2.7) +
  line('M25 33V42', '#baf3ff', 3.3) +
  paint('M36 33C35 34 30 39 30 42A6 6 0 0 0 42 42Q42 39 36 33', '#edfaff') +
  line('M33 42L34 44', '#71c5ed', 2.5)

const carrot =
  path('M32 24Q23 9 31 7Q36 5 38 15Q41 1 49 5Q54 7 45 18Q58 12 59 20Q60 27 40 29Z', '#76bf45') +
  line('M38 24L45 12M40 25L52 21', '#408439', 2.8) +
  path('M6 53Q16 22 25 18Q33 14 42 23Q52 33 44 41Q37 49 11 58Q4 60 6 53Z', '#ff9735') +
  paint('M8 56Q36 41 41 31Q43 28 41 24Q51 34 42 41Q34 49 8 56', '#ed6228') +
  line('M19 31Q23 23 28 22', '#ffde80', 3.6) +
  line('M18 26L24 31M36 46L31 41M11 42L15 45', '#ab4d24', 2.7)

const pumpkin =
  path('M29 23Q31 12 27 7L36 5Q40 13 36 21Z', '#83a346') +
  path('M34 20Q45 3 55 14Q48 27 34 20', '#80be41') +
  path('M30 21C18 12 4 22 4 37S17 57 26 53H38C48 57 60 52 60 37S46 12 34 21Z', '#f87d26') +
  paint('M8 40Q6 25 20 22Q13 30 15 43Q9 42 8 40M56 39Q58 26 44 22Q51 30 49 43Q55 42 56 39', '#ffb53b') +
  path('M32 18C17 13 11 31 15 45Q19 58 32 56Q46 58 49 45C53 30 47 13 32 18Z', '#ff9827', '#9a4925', 2.5) +
  path('M32 18C20 17 18 57 32 57C46 57 44 17 32 18Z', '#ffb53c', '#a85021', 2.5) +
  line('M28 31Q29 24 32 23M19 29L21 26', '#ffe78c', 3)

const turnip =
  path('M26 27Q12 23 12 13Q17 6 26 16Q23 4 31 4Q39 3 37 16Q46 6 52 12Q54 20 38 27Z', '#7bc350') +
  line('M32 22L31 11M39 22L45 16M25 21L20 16', '#428844', 2.6) +
  path('M32 22C13 18 5 33 14 45Q18 50 27 53L30 60L37 54Q57 48 54 33Q51 18 32 22Z', '#fff2da') +
  paint('M17 45Q28 50 39 43Q47 38 48 31L53 33Q57 45 36 53L31 57L30 52Q20 49 17 45', '#efc7bd') +
  paint('M12 37Q10 20 32 24Q52 20 53 35Q46 34 43 38Q37 42 31 38Q24 35 21 38Q17 40 12 37', '#bc76ce') +
  line('M18 32Q20 27 26 27', '#ffe3ff', 3.5) +
  line('M20 42L24 44', '#c58576', 2.5)

function packet(produce, cap) {
  return group('rotate(9 32 32)',
    path('M10 6H54L52 16Q56 32 54 57Q32 60 10 57Q8 32 12 16Z', '#ffe2a0') +
    paint('M12 17H51L52 43Q50 50 41 51H11Q9 29 12 17', '#fff6d0') +
    path('M10 6H54L52 16H12Z', cap) +
    line('M16 10L26 10', '#fff0c2', 2.8) +
    line('M11 51Q32 54 53 51', '#ac7036', 2.3) +
    group('translate(12 14) scale(.62)', produce)
  )
}

const fence =
  path('M4 22H60V31H4ZM4 39H60V48H4Z', '#bd7440') +
  line('M6 25H58M6 42H58', '#efaa59', 2.6) +
  [10, 40].map(x => group(`translate(${x} 0)`,
    path('M0 56V17L7 8L14 17V56Z', '#df9650') +
    paint('M2 54V18L7 11L10 15L5 21V54Z', '#ffcd7d') +
    disc(7, 26, 2, ink) + disc(7, 43, 2, ink) +
    line('M10 31V36', '#b86c34', 2)
  )).join('')

const cabin =
  path('M43 21V9H51V26Z', '#e09768') +
  path('M10 28L32 10L54 28V55H10Z', '#ffedb8') +
  paint('M12 37L32 18L52 37V27L32 12L12 27Z', '#f1b572') +
  path('M4 28L29 6Q32 4 35 6L60 28Q58 34 53 33L32 15L11 33Q6 34 4 28Z', '#ec6347') +
  line('M10 26L30 9', '#ffa582', 3) +
  path('M18 55V39C18 30 31 30 31 39V55Z', '#b97440') +
  line('M22 39V52', '#e8a35b', 2.6) +
  disc(27, 45, 1.7, '#ffe976') +
  path('M37 34H48V45H37Z', '#8adeee', ink, 2.6) +
  line('M37 35L41 39', '#fafce5', 2) +
  disc(32, 25, 3.5, '#ffb747', ink, 2.3) +
  path('M12 57Q1 58 5 50Q6 47 10 48Q13 42 17 48Q21 56 12 57ZM43 56Q35 52 44 48Q45 42 51 46Q59 42 59 52Q58 58 43 56Z', '#8ac558', ink, 2.5)

const bag =
  path('M22 16V12C22 1 42 1 42 12V16H36V12Q32 7 28 12V16Z', '#c3763e') +
  path('M13 34Q5 32 5 38V50Q6 55 15 53H49Q58 55 59 50V38Q59 32 50 34Z', '#b66b39') +
  path('M12 26Q12 14 23 14H41Q52 14 52 26V51Q52 58 44 58H20Q12 58 12 51Z', '#d8893a') +
  paint('M14 25H42V50Q39 55 15 53Z', '#ffb641') +
  path('M9 25Q11 11 23 11H41Q54 11 55 25Q55 33 33 33Q9 33 9 25Z', '#ffbf45') +
  line('M15 22Q16 16 24 16H31', '#ffea94', 3.5) +
  path('M20 41H44V51Q32 54 20 51Z', '#e39d4b', ink, 2.6) +
  line('M22 44H42', '#ffda7c', 2.5) +
  path('M27 27H37V35Q32 41 27 35Z', '#ae5e32', ink, 2.6) +
  disc(32, 32, 2.2, '#ffe385')

const wood =
  path('M21 37L40 27Q56 24 59 37Q60 45 53 48L36 57Z', '#ab5b2e') +
  line('M41 43L55 36', '#e49a47', 3) +
  disc(31, 46, 12, '#f7c374', ink) +
  disc(31, 46, 6, '#edaa5b', '#995426', 2.5) +
  path('M8 24L32 10Q44 4 51 16Q55 24 47 30L24 43Z', '#bc7136') +
  line('M22 20L38 12', '#f4ac58', 4) +
  line('M29 33L44 25M26 23L31 20', '#894427', 2.7) +
  disc(17, 34, 13, '#ffd182', ink) +
  disc(17, 34, 7, '#efaa5d', '#a75e32', 2.4) +
  disc(17, 34, 2, '#ae6331')

const stone =
  path('M5 40L13 22L28 11L43 13L54 29L51 45L33 51L13 49Z', '#9fa9b8') +
  paint('M7 40L14 23L28 13L41 14L28 25L13 28Z', '#d3e2e7') +
  paint('M28 25L42 15L52 29L36 38L31 49L21 42Z', '#798a9f') +
  paint('M22 41L31 49L14 47L7 40Z', '#8998ad') +
  line('M14 27L26 24M23 43L28 29', '#6d6772', 2.1) +
  path('M35 49L40 39L52 36L60 45L59 52L47 56L36 54Z', '#8e9cae') +
  paint('M38 48L41 40L51 38L47 46Z', '#d4e2e9') +
  paint('M48 47L58 45L57 51L47 54Z', '#677892')

const coin =
  disc(32, 33, 27, '#ed9125', '#8b511b', 3.6) +
  disc(32, 30, 25, '#ffdf5e', '#aa611d', 2.5) +
  disc(32, 30, 19, '#ffb72f', '#d88218', 2.5) +
  path('M32 14L37 24L48 25L40 33L42 44L32 39L22 44L24 33L16 25L27 24Z', '#fff389', '#b96815', 2.5) +
  line('M13 20Q17 11 26 10', '#fffbd3', 3.6) +
  star(49, 14, 1.15)

const sun =
  Array.from({length: 8}, (_, i) => group(`rotate(${i * 45} 32 32)`,
    line('M32 4V9', '#ce751f', 5.7)
  )).join('') +
  disc(32, 32, 17, '#ffb42e', '#bf651f', 3.5) +
  disc(30, 29, 13, '#ffdc53') +
  line('M22 29Q23 23 29 22', '#fff6b0', 3.8)

const moon =
  path('M40 6Q24 21 36 34Q46 43 58 37Q52 60 28 57Q5 53 7 30Q11 5 40 6Z', '#ffd553', '#986231', 3.3) +
  paint('M11 30Q12 11 34 8Q21 19 28 33Q34 44 46 44Q30 53 17 42Q11 36 11 30', '#ffeb91') +
  star(47, 19, 2, '#ffc638') +
  star(57, 8, .8, '#ffe771')

const bolt =
  path('M30 5H50L37 25H52L20 60L25 37H12Z', '#ffbe28', '#955123', 3.4) +
  paint('M32 7H44L30 29H43L23 53L31 33H17Z', '#ffe463') +
  line('M33 11L25 25', '#fffad5', 3.2)

const hand = group('rotate(-17 32 32)',
  path('M19 47C17 41 12 40 8 31Q5 24 12 24L19 30V14Q20 7 27 12V8Q31 2 35 8V12Q41 6 44 13V18Q50 13 52 21Q55 37 45 47Z', '#fff4ce') +
  paint('M23 43C35 44 47 42 50 25Q53 32 43 48H23Z', '#edc695') +
  line('M27 12V22M35 10V21M44 16V23M19 29Q26 30 27 36', '#9b6444', 2.5) +
  path('M16 45H48V55Q32 59 16 55Z', '#65bf9e') +
  line('M21 49H37', '#a1eed1', 2.7)
)
const sprout =
  path('M32 37Q7 41 5 13Q32 9 32 37Z', '#96d857', '#476336', 3.4) +
  path('M31 34Q29 6 59 6Q57 31 31 34Z', '#7bcd4a', '#476336', 3.4) +
  line('M17 23Q36 32 32 56M32 38Q35 27 47 17', '#427337', 4.5) +
  line('M40 17L45 13M13 18L18 19', '#d0f588', 3)

const strawberry = group('rotate(18 32 32)',
  path('M32 17C14 12 4 24 11 39Q21 59 32 60Q43 59 53 39C60 24 50 12 32 17Z', '#ff555a') +
  paint('M18 48Q31 57 44 40Q53 29 48 20Q61 27 49 44Q32 70 18 48', '#d9354a') +
  line('M14 32Q14 27 18 25', '#ffaba2', 3.7) +
  path('M32 13Q24 5 14 10L22 16Q13 16 11 23Q20 24 25 21Q25 25 31 30Q37 27 38 21Q44 24 53 22Q52 17 43 15L49 9Q44 6 34 13L37 5L32 4Z', '#7fc647', ink, 2.6) +
  line('M20 36V38M26 30V32M32 39V41M40 31V33M26 46V48M37 47V49M46 37V39', '#ffe680', 3)
)

const starfruit =
  path('M33 19Q31 8 21 8L22 4Q32 4 35 13Q42 2 54 7Q49 21 36 16Z', '#86c944', ink, 2.6) +
  path('M28 15Q33 7 37 16L42 25L55 26Q63 27 57 34L47 42L50 54Q51 61 44 58L32 52L20 58Q13 61 15 53L17 42L7 33Q1 26 11 26L23 25Z', '#ffc127', '#975320', 3.1) +
  paint('M32 17L36 32L54 29L39 38L46 54L32 45L18 54L25 38L10 29L28 32Z', '#ffe74f') +
  line('M14 30L24 29L29 21', '#fff7ac', 3.4) +
  star(33, 36, 1.4) + star(11, 14, 1.4, '#ffae20')

const shell = group('rotate(12 32 32)',
  path('M22 45L18 54Q17 60 30 55H35Q47 60 46 54L42 45Z', '#ff908b') +
  path('M26 54Q2 39 5 30Q5 24 11 22Q10 14 21 14Q23 7 32 7Q41 7 43 14Q54 14 53 22Q59 24 59 30Q62 39 38 54Z', '#ffbbc0') +
  paint('M9 34Q32 46 55 34L37 53H27Z', '#f59695') +
  line('M12 24Q17 36 26 45M22 16L29 43M42 16L35 43M52 24Q48 36 38 45', '#d95d72', 2.9) +
  line('M32 15V26M18 23L21 29M46 23L43 29', '#ffebe0', 3.5) +
  disc(32, 49, 5.3, '#fff3db', '#a64f53', 2.4)
)

const lamp =
  path('M28 31H36V52Q42 53 42 59H22Q22 53 28 52Z', '#50847f') +
  line('M31 37V50', '#b5d4b5', 2.2) +
  path('M18 16H46L43 34H21Z', '#ffce3c') +
  paint('M24 18H40L38 32H26Z', '#fff399') +
  line('M28 21V28', '#fffdec', 3) +
  path('M14 17Q15 12 26 9L29 4H35L38 9Q49 12 50 17Z', '#3d998d') +
  line('M23 14L30 11', '#9fe1b7', 2.5) +
  path('M19 33H45L42 38H22Z', '#4c8174') +
  line('M6 25H11M8 36L13 33M58 25H53M56 36L51 33', '#f5a02b', 3.5)

const bench =
  path('M12 14H18V53H10V38H12ZM52 14H46V53H54V38H52Z', '#5f9994') +
  path('M8 11H56V29H8Z', '#e49c51') +
  line('M10 20H54', '#91512b', 2.4) +
  line('M17 15H43M20 24H34', '#ffd283', 2.7) +
  path('M11 35H53L60 41V47H4V41Z', '#c3773a') +
  paint('M12 36.5H52L58 41H6Z', '#ffcc79') +
  line('M5 42H59', '#935733', 2.3) +
  path('M10 47H18V56H10ZM46 47H54V56H46Z', '#598c85') +
  [14, 50].map(x => disc(x, 16, 1.6, ink) + disc(x, 25, 1.6, ink)).join('')

const road =
  path('M22 9L41 8L45 15L40 20H23L19 15Z', '#b2c7ce', ink, 2.7) +
  line('M25 12H36', '#edf3e5', 2.1) +
  path('M14 26L44 24L51 29L49 36L15 38L11 34Z', '#91a9b5') +
  paint('M15 27L43 26L49 30L42 33L13 33Z', '#d0d9d6') +
  path('M10 43L34 42L39 48L32 57H9L5 52ZM40 42H52L59 51L57 56H39L45 49Z', '#93aab7') +
  paint('M11 44L33 43L37 48L32 52H7ZM43 44L51 43L57 51H46L47 48Z', '#c8d5d5') +
  line('M15 47H22', '#f3f5ed', 2.5) +
  line('M10 21L5 17M11 20L12 13M52 22L57 17M51 21L50 14', '#6a9d45', 3.6)

const heart =
  path('M32 57C22 50 5 37 5 24C5 8 23 4 32 17C41 4 59 8 59 24C59 37 42 50 32 57Z', '#ff615f', '#963e35', 3.4) +
  paint('M12 36Q37 56 53 15Q67 27 32 55Q20 46 12 36', '#e33845') +
  line('M13 25Q13 17 21 17', '#ffbbaa', 4.6)

const bear =
  [13, 51].map(x => disc(x, 23, 9.5, '#b4693a', ink) + disc(x, 23, 5.4, '#ffb384')).join('') +
  path('M32 15C18 15 6 25 6 39C6 54 20 59 32 59C44 59 58 54 58 39C58 25 46 15 32 15Z', '#bc7242') +
  [16, 48].map(x => disc(x, 43, 3.8, '#f58563')).join('') +
  [22, 42].map(x => disc(x, 36, 3.2, '#39202a') + disc(x - 1, 35, .9, '#fff1ce')).join('') +
  paint('M21 46C21 34 43 34 43 46C43 57 21 57 21 46', '#ffda9a') +
  paint('M28 42C28 39 36 39 36 42Q32 49 28 42', '#39202a') +
  line('M32 44V47M28 49Q30 49 32 47Q34 49 36 49', '#39202a', 2.1) +
  group('rotate(-9 30 20)',
    disc(30, 6, 3.5, '#fcb329', ink, 2.4) +
    path('M13 21Q11 7 30 7T47 21Z', '#28977f') +
    path('M13 21Q29 17 47 21Q45 28 30 28Q17 28 13 21Z', '#207864', ink, 2.6) +
    disc(30, 15, 4.4, '#fff1ce') + line('M29 16L31 14', '#28977f', 2.3)
  )

const hammer =
  path('M6 51Q5 53 8 56T14 58L43 24L35 16Z', '#d98a45') +
  line('M12 49L34 22', '#ffcf79', 3.4) + grip +
  path('M18 8Q26 3 37 6L55 24L58 23L61 27L48 40L44 36L45 33L31 19Q29 15 18 16L10 17Z', '#7898ac') +
  paint('M16 14Q30 2 38 10L53 25L49 29L35 15Q29 11 16 14', '#cde5ec') +
  path('M42 36L57 21L61 27L47 41Z', '#c4dbe3') +
  line('M50 31L56 25', '#f8ffff', 2.2) +
  disc(38, 19, 3.3, '#ffce6d', ink, 2.5)

const icons = { hoe, pick, axe, water, fence, cabin, bag, carrot, pumpkin, turnip,
  wood, stone, coin, sun, moon, bolt, hand, sprout, hammer, strawberry, starfruit,
  shell, lamp, bench, road, heart, bear,
  seed: packet(carrot, '#f58a43'),
  'seed-pumpkin': packet(pumpkin, '#84c458'),
  'seed-turnip': packet(turnip, '#d389c9'),
  'seed-strawberry': packet(strawberry, '#fa626a'),
  'seed-starfruit': packet(starfruit, '#ffbc26')
}

export function icon(name) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[name] || ''}</svg>`
}
