/**
 * 自包含的 Arco Design 运行时与主题同步。
 *
 * 不再依赖外部 `dsh-loader` 单例：组件直接由本包引入 `@arco-design/web-react`，
 * 样式通过剥离全局重置规则后的 {@link ARCO_BASE_CSS} 按需幂等注入，并与宿主
 * `body[data-ds-dark-theme]` 保持单一共享的主题同步观察器。
 *
 * @module @dsh-plugin/dsh-ui-components/foundation/arco
 */
import '@arco-design/web-react/es/_util/react-19-adapter.js'
export * as Arco from '@arco-design/web-react'
import { ARCO_BASE_CSS } from './arco-base-css.js'
import { OWNER, injectStyle } from './style.js'

const THEME_SYNC_KEY = Symbol.for('dsh-ui-components.arco-theme-sync')
const LEGACY_ARCO_CSS_SELECTOR = 'style[data-plugin-css$="/ui/arco.css"]'

interface ThemeSyncState {
  refs: number
  previousTheme: string | null
  appliedTheme: string | null
  observer: MutationObserver
}

/**
 * 幂等确保 Arco 基础样式与宿主明暗主题同步已安装。
 *
 * 服务端渲染（无 `document`）直接返回空释放函数。
 */
export function ensureArcoRuntime(): () => void {
  if (typeof document === 'undefined' || !document.body) {
    return () => {}
  }

  const releaseStyle =
    document.querySelector(LEGACY_ARCO_CSS_SELECTOR) !== null
      ? () => {}
      : injectStyle(OWNER, 'foundation/arco.css', ARCO_BASE_CSS)

  const scope = globalThis as Record<symbol, ThemeSyncState | undefined>
  let state = scope[THEME_SYNC_KEY]
  if (!state) {
    const body = document.body
    const previousTheme = body.getAttribute('arco-theme')
    const sync = () => {
      const next = body.hasAttribute('data-ds-dark-theme') ? 'dark' : null
      if (state) state.appliedTheme = next
      if (next === null) body.removeAttribute('arco-theme')
      else body.setAttribute('arco-theme', next)
    }
    const observer = new MutationObserver(sync)
    state = { refs: 0, previousTheme, appliedTheme: null, observer }
    scope[THEME_SYNC_KEY] = state
    sync()
    observer.observe(body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
  }

  state.refs += 1
  let active = true
  return () => {
    if (!active) return
    active = false
    releaseStyle()
    const current = scope[THEME_SYNC_KEY]
    if (!current) return
    current.refs -= 1
    if (current.refs <= 0) {
      current.observer.disconnect()
      delete scope[THEME_SYNC_KEY]
      const body = document.body
      if (body && body.getAttribute('arco-theme') === current.appliedTheme) {
        if (current.previousTheme === null) body.removeAttribute('arco-theme')
        else body.setAttribute('arco-theme', current.previousTheme)
      }
    }
  }
}
