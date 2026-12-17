#!/usr/bin/env node
/**
 * 从已安装的 `@arco-design/web-react/dist/css/arco.min.css` 生成过滤掉全局页面重置规则后的
 * Arco 基础样式表模块 `src/foundation/arco-base-css.ts`。
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cssPath = fileURLToPath(import.meta.resolve('@arco-design/web-react/dist/css/arco.min.css'))
const outPath = join(root, 'src', 'foundation', 'arco-base-css.ts')

const ast = postcss.parse(readFileSync(cssPath, 'utf8'), { from: cssPath })
ast.walkRules((rule) => {
  if (rule.parent?.type === 'atrule' && rule.parent.name.endsWith('keyframes')) {
    return
  }
  if (rule.selectors.every((selector) => /\.[a-zA-Z_-]/.test(selector))) {
    return
  }
  // 保留 body / :root 上供浮层继承的自定义属性，移除全局元素重置样式。
  rule.walkDecls((declaration) => {
    if (!declaration.prop.startsWith('--')) {
      declaration.remove()
    }
  })
  if (rule.nodes.length === 0) {
    rule.remove()
  }
})
ast.walkComments((comment) => comment.remove())

const content = `/**
 * 由 \`scripts/gen-arco-css.mjs\` 自动生成的 Arco Design 基础样式表（已剥离全局页面重置）。
 * 请勿手动修改。
 */
export const ARCO_BASE_CSS = ${JSON.stringify(ast.toString())}
`

writeFileSync(outPath, content, 'utf8')
console.log(`已生成 ${outPath} (${content.length} 字节)`)
