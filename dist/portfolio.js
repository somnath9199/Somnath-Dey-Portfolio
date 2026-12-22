import { mountProcessor } from './processor.js'

const projects = [
  {
    name: 'PromptForge',
    summary: 'A writing tool that turns a rough idea into a structured prompt for a language model.',
    stack: 'React · Node.js · Express · Redis · OpenRouter',
    problem: 'A short prompt often leaves out the audience, constraints or output format. That can mean several rounds of rewriting before a model gives a useful answer.',
    build: 'I built a React editor with three levels of enhancement. An Express API sends the request to a language model through OpenRouter, and Redis caches repeated requests.',
    decision: 'The editor keeps the enhanced prompt visible and editable. Users can check the details the model added before using the result.',
    hue: 219
  },
  {
    name: 'GigShield',
    summary: 'A claims platform for gig workers whose routes are disrupted by extreme weather.',
    stack: 'React · Node.js · PostgreSQL · Supabase · S3',
    problem: 'A weather warning can cover an entire city while affecting only a few delivery routes. A claims system needs to account for where a worker was travelling.',
    build: 'I worked on a progressive web app that combines weather and location data with route checks and image verification. Workers can manage policies and follow a claim from submission to review.',
    decision: 'The verification flow checks route and location data alongside uploaded evidence, so a single photo does not determine the outcome.',
    hue: 168
  },
  {
    name: 'VoiceRobot',
    summary: 'A Wi-Fi robot car with voice, tilt and manual controls in a browser dashboard.',
    stack: 'ESP8266 · L298N · JavaScript · Web Speech API',
    problem: 'A wireless car needs to stop if a browser disconnects or an old command arrives late. The last movement command should never run indefinitely.',
    build: 'I worked on an ESP8266 controller that hosts a local dashboard. The browser translates voice, tilt and button input into movement commands for the motor driver.',
    decision: 'Each command carries a session identifier and a sequence number. The controller rejects stale commands and stops the motors if updates pause for 600 milliseconds.',
    hue: 265
  }
]

function artwork({ hue }, index) {
  const motifs = [
    '<path d="M-50 -40 0 0-50 40M15 40h48"/>',
    '<path d="M0 -63 53 -42V-4Q50 42 0 65Q-50 42-53-4V-42Z"/><path d="m-23 0 17 17 29-34"/>',
    Array.from({ length: 11 }, (_, i) => {
      const height = [10,23,15,37,55,26,44,31,17,26,9][i]
      return '<path d="M' + (i * 13 - 65) + ' ' + -height + 'v' + height * 2 + '"/>'
    }).join('')
  ]
  const paths = Array.from({ length: 32 }, (_, i) => {
    const radius = 96 + i * 5
    return `<rect x="${-radius}" y="${-radius}" width="${radius * 2}" height="${radius * 2}" rx="${radius * .36}" transform="rotate(${i * 2.8})"/>`
  }).join('')
  return `<svg class="art" viewBox="0 0 460 260" aria-hidden="true">
    <defs><radialGradient id="wash${index}"><stop stop-color="hsl(${hue} 91% 49%)"/><stop offset="1" stop-color="hsl(${hue} 80% 10%)"/></radialGradient></defs>
    <rect width="460" height="260" fill="url(#wash${index})"/>
    <g transform="translate(230 130)" stroke="hsl(${hue} 100% 80%)" stroke-opacity=".45">${paths}</g>
    <g transform="translate(230 130)" stroke="white" stroke-width="9">${motifs[index]}</g>
  </svg>`
}

const dialog = document.querySelector('dialog')
const work = document.querySelector('#work')

projects.forEach((project, index) => {
  const card = document.createElement('button')
  card.className = 'project'
  card.setAttribute('aria-haspopup', 'dialog')
  card.innerHTML = `${artwork(project, index)}
    <div><h3>${project.name}</h3><p>${project.summary}</p><span class="case-link">View case study</span></div>`
  card.addEventListener('click', () => {
    document.querySelector('#case-content').innerHTML = `
      <h2 id="case-name">${project.name}</h2>
      <div class="date">${project.stack}</div>
      <h3>The problem</h3><p>${project.problem}</p>
      <h3>How it works</h3><p>${project.build}</p>
      <h3>Design decision</h3><p>${project.decision}</p>`
    dialog.showModal()
    dialog.scrollTop = 0
  })
  work.append(card)
})

dialog.addEventListener('click', event => {
  if (event.target !== dialog) return
  const { top, bottom, left, right } = dialog.getBoundingClientRect()
  if (event.clientY < top || event.clientY > bottom || event.clientX < left || event.clientX > right) dialog.close()
})

const menu = document.querySelector('.menu')
const nav = document.querySelector('nav')
const sections = [...document.querySelectorAll('main section')]
const links = [...nav.querySelectorAll('a')]

function setMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
}

function markSection() {
  const active = sections.findLast(section => section.getBoundingClientRect().top <= innerHeight * .35)
  for (const link of links) {
    if (link.hash === '#' + active?.id) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
window.addEventListener('scroll', markSection, { passive: true })
window.addEventListener('resize', markSection)
markSection()

const status = document.querySelector('#status')
let pendingMessage
document.querySelector('#copy-email').addEventListener('click', async () => {
  const address = document.querySelector('.contact-line a')
  try {
    await navigator.clipboard.writeText(address.textContent)
    status.textContent = 'Email copied'
  } catch {
    const selection = window.getSelection()
    selection.selectAllChildren(address)
    status.textContent = 'Email selected. Use your device’s copy command.'
  }
  clearTimeout(pendingMessage)
  pendingMessage = setTimeout(() => { status.textContent = '' }, 3500)
})

mountProcessor(document.querySelector('canvas'), document.querySelector('#expand'))
