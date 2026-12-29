import { compileBeastResult, componentNameFromPath } from 'beast-tsrx'
import type { BeastDocument, BeastNode, TextSpan } from 'beast-tsrx'
import postcss from 'postcss'
import { format } from 'prettier'

// The showcase runs Beast. Render its parsed template as React JSX for the
// TSX tab, keeping state, event handlers, and transition names in one place.
function text(spans: TextSpan[]) {
  return spans
    .map((span) => {
      if (span.type === 'expr') return `{${span.code}}`
      return /[{}<>]|^\s|\s$/.test(span.text) ? `{${JSON.stringify(span.text)}}` : span.text
    })
    .join('')
}

function jsx(nodes: BeastNode[], key?: string | null): string {
  if (nodes.length !== 1 || nodes[0].kind !== 'element') {
    const body = nodes.map((n) => render(n)).join('\n')
    return key ? `<Fragment key={${key}}>${body}</Fragment>` : `<>${body}</>`
  }
  return render(nodes[0], key)
}

function render(node: BeastNode, key?: string | null): string {
  switch (node.kind) {
    case 'text':
      return text(node.spans)
    case 'element': {
      const attrs: string[] = []
      if (key) attrs.push(`key={${key}}`)
      if (node.id) attrs.push(`id="${node.id}"`)
      const classes = node.classes.join(' ')
      for (const attr of node.attrs) {
        if (attr.kind === 'spread') {
          attrs.push(`{...${attr.code}}`)
          continue
        }
        const { name, value } = attr
        const prefix = name === 'className' && classes ? classes + ' ' : ''
        if (value.type === 'string') attrs.push(`${name}=${JSON.stringify(prefix + value.value)}`)
        else if (value.type === 'expr')
          attrs.push(`${name}={${prefix ? JSON.stringify(prefix) + ' + ' : ''}${value.code}}`)
        else attrs.push(name)
      }
      if (classes && !attrs.some((a) => a.startsWith('className='))) attrs.push(`className="${classes}"`)
      const start = [node.tag, ...attrs].join(' ')
      const body = text(node.inlineSpans ?? []) + node.children.map((n) => render(n)).join('')
      return body ? `<${start}>${body}</${node.tag}>` : `<${start} />`
    }
    case 'fragment':
      return jsx(node.children)
    case 'if': {
      const value = node.branches.reduceRight(
        (fallback, branch) =>
          branch.test ? `${branch.test} ? (${jsx(branch.children)}) : ${fallback}` : jsx(branch.children),
        'null'
      )
      return `{${value}}`
    }
    case 'each': {
      const params = [node.itemName, node.indexName].filter(Boolean).join(', ')
      const list = `(${node.iterable}).map((${params}) => (${jsx(node.children, node.key)}))`
      return node.emptyChildren
        ? `{(${node.iterable}).length ? ${list} : ${jsx(node.emptyChildren)}}`
        : `{${list}}`
    }
    case 'try':
      if (!node.pendingBranch || node.catchBranch) throw new Error('Expected a Suspense boundary')
      return `<Suspense fallback={${jsx(node.pendingBranch.children)}}>${jsx(node.children)}</Suspense>`
    default:
      throw new Error(`Unsupported JSX translation for ${node.kind}`)
  }
}

// React's public instance has a name. Use that name to look up pseudo-element
// animations where the Octane version uses instance.group/old/new directly.
const animations = `
function animations(instance: {name: string}, part: string) {
  const selector = "::view-transition-" + part + "(" + instance.name + ")";
  return document.getAnimations().filter(a =>
    (a.effect as KeyframeEffect | null)?.pseudoElement === selector);
}`

async function react(ast: BeastDocument, theme: string) {
  const lines: string[] = []
  const setup: string[] = []
  for (const decl of ast.declarations) {
    if (decl.kind === 'setup') setup.push(decl.code)
    if (decl.kind === 'import') {
      if (decl.code.includes('@/lib/theme')) {
        lines.push(theme.replace('event: MouseEvent', 'event: React.MouseEvent'))
      } else lines.push(decl.code)
    }
    if (decl.kind === 'module') lines.push(decl.code)
    if (decl.kind === 'component') {
      lines.push(`function ${decl.name}(${decl.props?.parameter ?? ''}) {
        ${decl.setup.map((s) => s.code).join('\n')}
        return (${jsx(decl.children)});
      }`)
    }
  }
  lines.push(`export default function ${componentNameFromPath(ast.filename)}() {
    ${setup.join('\n')}
    return (${jsx(ast.children)});
  }`)
  let code = lines
    .join('\n')
    .replaceAll('"octane"', '"react"')
    .replaceAll("'octane'", '"react"')
    .replace('flushSync, ', '')
    .replaceAll('event: PointerEvent', 'event: React.PointerEvent')
    .replace('event: KeyboardEvent, id:', 'event: React.KeyboardEvent, id:')
    .replace('useRef<HTMLElement | null>', 'useRef<HTMLDivElement | null>')
    .replace('role?: string', 'role?: React.AriaRole')
    .replace(
      'const theme = use(ThemeContext);',
      'const [mode, setTheme] = useState<Theme>("dark"); const theme = {theme:mode, setTheme}; useLayoutEffect(() => {document.documentElement.classList.toggle("light",mode === "light")}, [mode]);'
    )
    .replace('ViewTransition, use }', 'ViewTransition, useState, useLayoutEffect }')
  if (code.includes('flushSync(')) code = 'import {flushSync} from "react-dom";\n' + code
  if (code.includes('<Suspense')) code = 'import {Suspense} from "react";\n' + code
  if (code.includes('<Fragment')) code = 'import {Fragment} from "react";\n' + code
  if (code.includes('instance.group')) {
    code =
      code
        .replace('instance.group.getAnimations()', 'animations(instance, "group")')
        .replace('[instance.group, instance.old, instance.new]', '["group","old","new"]')
        .replace('part.getAnimations()', 'animations(instance, part)') + animations
  }
  return (await format(code, { parser: 'typescript', printWidth: 95 })).trimEnd()
}

// Extract exactly the transition selectors used by a demo, including dependencies
// (keyframes and easing variables). The UI's Tailwind utility classes stay inline.
function styles(root: postcss.Root, source: string) {
  const tokens = new Set<string>()
  for (const [, value] of source.matchAll(/["']([\w-]+(?: [\w-]+)*)["']/g)) {
    for (const token of value.split(' ')) tokens.add(token)
  }
  const rules: string[] = []
  for (const node of root.nodes) {
    if (node.type !== 'rule' || !node.selector.includes('::view-transition')) continue
    if (node.selector.includes('.slowmo')) continue
    const selectors = node.selectors.filter((selector) => {
      if (selector.includes('type(theme)')) return source.includes('revealTheme')
      const target = selector.match(/::view-transition-[\w-]+\(([^)]+)\)/)?.[1]
      return !target || target.split('.').every((token) => token === '*' || tokens.has(token))
    })
    if (selectors.length) rules.push(node.clone({ selector: selectors.join(',\n') }).toString())
  }
  const dependencies = new Set(rules.join('\n').match(/[\w-]+/g))
  const properties: string[] = []
  for (const node of root.nodes) {
    if (node.type === 'atrule' && node.name === 'keyframes' && dependencies.has(node.params))
      rules.push(node.toString())
    if (node.type === 'rule' && node.selector === ':root') {
      node.walkDecls((d) => {
        if (dependencies.has(d.prop)) properties.push(`  ${d};`)
      })
    }
  }
  if (properties.length) rules.unshift(`:root {\n${properties.join('\n')}\n}`)
  root.walkAtRules('media', (media) => {
    if (!media.params.includes('prefers-reduced-motion')) return
    const reduced = media.clone()
    reduced.walkRules((rule) => {
      if (!rule.selector.includes('::view-transition')) rule.remove()
    })
    rules.push(reduced.toString())
  })
  // Keep the motion rules first. Append the shared tokens and only the
  // component classes used by this example so the snippet works with Tailwind.
  rules.unshift("@import 'tailwindcss';")
  rules.push('/* Shared colors and component styles */')
  const classes = new Set(source.match(/[\w-]+/g))
  for (const node of root.nodes) {
    if (node.type === 'atrule' && node.name === 'theme' && node.params === 'inline') rules.push(node.toString())
    if (node.type === 'rule' && node.selector.includes('.shell')) rules.push(node.toString())
    if (node.type === 'atrule' && node.params === 'components') {
      const layer = node.clone()
      layer.walkComments((comment) => {
        comment.remove()
      })
      layer.walkRules((rule) => {
        if (!rule.selectors.some((selector) => classes.has(selector.match(/^\.([\w-]+)/)?.[1] ?? '')))
          rule.remove()
      })
      if (layer.nodes?.length) rules.push(layer.toString())
    }
  }
  return rules.join('\n\n')
}

export async function sources(filename: string, source: string, root: postcss.Root, theme: string) {
  const { code, ast } = compileBeastResult(source, { filename })
  return {
    BTSX: source.trimEnd(),
    TSRX: code.trimEnd(),
    TSX: await react(ast, theme),
    CSS: styles(root, source)
  }
}
