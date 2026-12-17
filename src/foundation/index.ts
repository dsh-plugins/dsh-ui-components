/**
 * 基础层出口：桥接样式、根提供器、图标、尺寸令牌与样式工具。
 *
 * @module @dsh-plugin/dsh-ui-components/foundation
 */
export { BRIDGE_CSS, BRIDGE_PALETTE, HERO_CSS } from './bridge.js'
export { DshProvider, useDshPopupContainer, type DshProviderProps, type DshRadius, type DshTheme } from './provider.js'
export { G, OVERLAY_MAX_HEIGHT, overlayMaxHeight } from './tokens.js'
export { OWNER, PORTAL_ID, ROOT_CLASS, cx, injectStyle, injectUiStyle } from './style.js'
export { ensureArcoRuntime } from './arco.js'
export { Scrollbar, type ScrollbarProps } from './scrollbar.js'
export {
  DSH_ICON_CONFIG,
  DshIconProvider,
  ICON_NAMES,
  Icon,
  IconProvider,
  Icons,
  icon,
  type IconByNameProps,
  type IconComponent,
  type IconName,
  type IconOfProps,
  type IconProps,
} from './icons.js'
export {
  BLACK,
  STATIC,
  WHITE,
  declareRamp,
  mixTriple,
  ramp,
  type Triple,
} from './palette.js'
export { ICON_COUNT, ICON_INDEX, type IconMeta } from '../icons-index.js'
