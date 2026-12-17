// Everything needed for reading is in the HTML. These enhancements also run
// from a downloaded copy without fetch, storage permissions, or a game save.
;(() => {
  const { searchRecords, forms } = window.TILTH_WIKI
  const one = (s, el = document) => el.querySelector(s)
  const all = (s, el = document) => [...el.querySelectorAll(s)]
  const normalize = (s) =>
    s
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  const node = (tag, value) => {
    const el = document.createElement(tag)
    el.textContent = value
    return el
  }
  for (const el of all('[data-enhance]')) el.hidden = false
  if (window.TILTH_GAME && URL.canParse(window.TILTH_GAME, document.baseURI)) {
    const url = new URL(window.TILTH_GAME, document.baseURI)
    if (url.protocol === 'https:' || (url.protocol === 'http:' && url.hostname === location.hostname)) {
      for (const el of all('[data-play]')) {
        url.searchParams.set('demo', el.dataset.play)
        el.href = url.href
        el.hidden = false
      }
    }
  }
  const search = one('#search'),
    results = one('#results'),
    count = one('#count')
  let active = -1
  let catalog
  function dismiss() {
    results.hidden = true
    search.setAttribute('aria-expanded', 'false')
    search.removeAttribute('aria-activedescendant')
    active = -1
    count.textContent = ''
  }
  function choose(idx) {
    const list = all('a', results)
    if (!list.length) return
    active = (idx + list.length) % list.length
    list.forEach((a, i) => a.setAttribute('aria-selected', String(i === active)))
    search.setAttribute('aria-activedescendant', list[active].id)
    list[active].scrollIntoView({ block: 'nearest' })
  }
  function autocomplete() {
    const q = normalize(search.value)
    if (!q) return dismiss()
    catalog ??= searchRecords.map((r) => [
      r,
      normalize(r.title),
      normalize(r.words + ' ' + r.kind),
      normalize(r.body),
    ])
    const terms = q
      .split(' ')
      .filter(
        (t) =>
          ![
            'how',
            'do',
            'i',
            'my',
            'can',
            'a',
            'the',
            'to',
            'is',
            'where',
            'does',
            'when',
            'should',
          ].includes(t),
      )
      .slice(0, 12)
    if (!terms.length) terms.push(q)
    const matches = []
    for (const [page, title, words, body] of catalog) {
      let rank = title === q ? 1000 : title.startsWith(q) ? 250 : title.includes(q) ? 150 : 0
      for (const term of terms) {
        if (title.includes(term)) rank += 40
        else if (words.includes(term)) rank += 10
        else if (body.includes(term)) rank += 1
        else {
          rank = 0
          break
        }
      }
      if (rank) matches.push({ page, rank })
    }
    matches.sort((a, b) => b.rank - a.rank || a.page.title.localeCompare(b.page.title))
    results.replaceChildren()
    active = -1
    search.removeAttribute('aria-activedescendant')
    const shortlist = matches.slice(0, 9)
    shortlist.forEach(({ page }, i) => {
      const a = node('a', '')
      a.href = page.url
      a.setAttribute('role', 'option')
      a.setAttribute('aria-selected', 'false')
      a.tabIndex = -1
      a.id = 'hit-' + i
      a.append(node('strong', page.title), node('small', page.kind))
      results.append(a)
    })
    if (!matches.length) results.append(node('p', 'No matches. Try “radish”, “pests” or “soil”.'))
    count.textContent = shortlist.length
      ? shortlist.length + ' suggestions. Use the arrow keys and Enter.'
      : 'No matches.'
    results.hidden = false
    search.setAttribute('aria-expanded', 'true')
  }
  search.addEventListener('input', autocomplete)
  search.addEventListener('focus', autocomplete)
  search.addEventListener('click', autocomplete)
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.search')) dismiss()
  })
  document.addEventListener('focusin', (e) => {
    if (!e.target.closest('.search')) dismiss()
  })
  document.addEventListener('keydown', (e) => {
    if (
      e.key === '/' &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !e.target.matches('input,textarea,select,[contenteditable]')
    ) {
      e.preventDefault()
      search.focus()
      search.select()
    }
  })
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      search.value = ''
      dismiss()
    }
    if (results.hidden) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      choose(active < 0 ? (e.key === 'ArrowDown' ? 0 : -1) : active + (e.key === 'ArrowDown' ? 1 : -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      all('a', results)[Math.max(0, active)]?.click()
    } else if (e.key === 'Tab') dismiss()
  })
  window.addEventListener('pageshow', () => {
    dismiss()
    search.value = ''
  })
  for (const btn of all('[data-pace]'))
    btn.addEventListener('click', () => {
      const pace = btn.dataset.pace
      one('.crop-note a').href = 'growth.html?style=' + pace + '#part-1'
      for (const item of all('[data-pace]')) item.setAttribute('aria-pressed', String(item === btn))
      for (const item of all('[data-cozy]')) item.textContent = item.dataset[pace]
      one('#pace-note').textContent =
        pace === 'cozy'
          ? 'Cozy targets from seed with Auto watering.'
          : 'From seed in suitable growing conditions.'
    })
  const filter = one('[data-filter]')
  if (filter) {
    const input = one('.find input', filter)
    const matches = one('.matches', filter)
    const tiles = all('[data-match]', filter)
    const buttons = all('[data-filterby]', filter)
    const initial = matches.textContent
    let category = 'All'
    function apply() {
      const terms = normalize(input.value).split(' ')
      let current = 0
      for (const tile of tiles) {
        const words = normalize(tile.dataset.words)
        tile.hidden =
          !(category === 'All' || tile.dataset.match.split('|').includes(category)) ||
          !terms.every((term) => words.includes(term))
        if (!tile.hidden) current++
      }
      matches.textContent =
        current === tiles.length
          ? initial
          : current
            ? current + ' of ' + tiles.length + ' shown'
            : 'No matches. Clear the search or choose another category.'
    }
    for (const b of buttons)
      b.addEventListener('click', () => {
        category = b.dataset.filterby
        buttons.forEach((t) => t.setAttribute('aria-pressed', String(t === b)))
        apply()
      })
    input.addEventListener('input', apply)
    window.addEventListener('pageshow', apply)
    window.addEventListener('hashchange', () => {
      if (location.hash) {
        input.value = ''
        apply()
      }
    })
  }
  const form = one('#form')
  if (form) {
    const style = one('#style'),
      day = one('#day'),
      list = one('#stages')
    const query = new URLSearchParams(location.search)
    if (forms.some((f) => f.id === query.get('crop'))) form.value = query.get('crop')
    if (['cozy', 'living'].includes(query.get('style'))) style.value = query.get('style')
    const get = () => forms.find((f) => f.id === form.value)
    function display() {
      const current = get()[style.value]
      const n = Number(day.value)
      const stage = current.stages.findLastIndex((s) => s.day <= n)
      const next = current.stages[stage + 1]
      one('#day-label').textContent = 'Day ' + n + ' of ' + current.days
      one('#stage').textContent = current.stages[stage].name
      one('#crop-pic').src = current.stages[stage].image
      one('#next-stage').textContent = next
        ? 'Day ' + next.day + ' · ' + next.name
        : 'First ' + (get().type === 'zinnia' ? 'flowers' : 'harvest') + ' reached'
      day.setAttribute('aria-valuetext', 'Day ' + n + ', ' + current.stages[stage].name)
      all('button', list).forEach((b, i) => b.setAttribute('aria-pressed', String(i === stage)))
    }
    function load() {
      const crop = get()
      const current = crop[style.value]
      day.max = String(current.days)
      day.value = '0'
      one('#target').textContent = 'Day ' + current.days
      list.replaceChildren(
        ...current.stages.map((s) => {
          const b = node('button', s.day + ' · ' + s.name)
          b.type = 'button'
          b.onclick = () => {
            day.value = s.day
            display()
          }
          return b
        }),
      )
      display()
    }
    form.onchange = style.onchange = load
    day.oninput = display
    load()
  }
})()
