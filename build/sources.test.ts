import { test, expect } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import postcss from 'postcss'
import ts from 'typescript'
import { sources } from './sources.ts'

const root = postcss.parse(readFileSync('src/style.css', 'utf8'))
const theme = readFileSync('src/lib/theme.ts', 'utf8')
const demos = readdirSync('src/demos', { recursive: true, encoding: 'utf8' }).filter((file) =>
  file.endsWith('.btsx')
)

test('the source tabs match each demo and the React ports type-check together', async () => {
  const examples = new Map<string, string>()
  for (const file of demos) {
    const original = readFileSync(resolve('src/demos', file), 'utf8')
    const { BTSX, TSRX, CSS, TSX } = await sources(file, original, root, theme)
    expect(BTSX).toBe(original.trimEnd())
    expect(TSRX).toContain('export default function')
    expect(TSX).toContain('from "react"')
    expect(TSX).not.toContain('from "octane"')
    expect(CSS).toContain('prefers-reduced-motion')
    expect(CSS).toMatch(/::view-transition-[\w-]+\(\*\./)
    expect(() => postcss.parse(CSS)).not.toThrow()
    if (file.endsWith('Counter.btsx')) {
      expect(CSS).toContain('@keyframes vt-in-up')
      expect(CSS).not.toContain('*.roll-up.late')
      expect(CSS).not.toContain('vt-reveal')
    }
    examples.set(resolve('src/demos', file.replace(/\.btsx$/, '.tsx')), TSX)
  }

  // Provide generated files to TypeScript in memory, alongside normal project imports.
  const options: ts.CompilerOptions = {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX,
    paths: { '@/*': [resolve('src/*')] },
    noEmit: true,
    strict: true,
    skipLibCheck: true
  }
  const host = ts.createCompilerHost(options)
  const read = host.readFile
  host.readFile = (path) => examples.get(path) ?? read(path)
  const program = ts.createProgram([...examples.keys()], options, host)
  const diagnostics = ts.getPreEmitDiagnostics(program)
  if (diagnostics.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, host))
})
