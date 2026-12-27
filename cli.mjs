import { readFileSync, statSync } from 'node:fs'
import { budget } from './src/budget.mjs'

try {
  if (process.argv.length !== 3) throw Error('Usage: node cli.mjs examples/link.json')
  const file = process.argv[2]
  const stat = statSync(file)
  if (!stat.isFile() || stat.size > 65536) throw Error('Expected a small local JSON file')
  const result = budget(JSON.parse(readFileSync(file, 'utf8')))
  console.log(JSON.stringify(result, null, 2))
  if (result.warnings.length) process.exitCode = 1
} catch (error) {
  console.error(error instanceof SyntaxError || error.code ? 'Cannot read valid JSON' : error.message)
  process.exitCode = 2
}
