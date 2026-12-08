// Usage: node tools/check.mjs themes/<id>.json  -> prints "PAINTS" or the blocking lines.
import { readFileSync } from 'node:fs'
import { makeColors } from './make-colors.mjs'
const spec = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const { problems } = makeColors(spec.makeColors)
const blocking = problems.filter(p => p.startsWith("Desktop won't paint"))
console.log(blocking.length ? blocking.join('\n') : `PAINTS (${problems.length} minor notes)`)
