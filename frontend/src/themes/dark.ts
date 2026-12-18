export default {
  meta: {
    name: '基础夜间',
    author: 'Tone UI',
    label: 'dark',
    extend: '',
  },
  colors: {
    // 90/9/1 Radix Sand Dark + Pure Ink
    'primary-color': 'var(--tone-primary)',
    'primary-color-end': 'var(--tone-primary)',
    'second-color': 'var(--tone-accent)',
    'third-color': 'var(--tone-success)',

    'danger-color': 'var(--tone-danger)',
    'succeed-color': 'var(--tone-success)',

    // icon色
    'icon-nav-bar-right': 'var(--tone-ink-secondary)',
    'unimportant-icon-color': 'var(--tone-ink-faint)',

    // 组件色
    'status-bar-background-color': 'var(--tone-bg)',
    'background-color': 'var(--tone-bg)',
    'nav-bar-color': 'color-mix(in srgb, var(--tone-bg) 82%, transparent)',
    'tab-bar-color': 'color-mix(in srgb, var(--tone-bg-surface) 84%, transparent)',
    'popup-color': 'var(--tone-bg-surface)',
    'divider-color': 'var(--tone-border)',
    'card-color': 'var(--tone-bg-surface)',
    'dialog-color': 'var(--tone-bg-surface)',
    'switch-close-background-color': 'var(--tone-border)',
    'switch-active-background-color': 'var(--tone-primary)',
    'compare-item-background-color': 'var(--tone-bg-subtle)',
    'picker-mask-near-color': 'color-mix(in srgb, var(--tone-bg-surface) 28%, transparent)',
    'picker-mask-far-color': 'var(--tone-bg-surface)',

    // 文字色
    'primary-text-color': 'var(--tone-ink)',
    'second-text-color': 'var(--tone-ink-secondary)',
    'comment-text-color': 'var(--tone-ink-muted)',
    'lowest-text-color': 'var(--tone-ink-faint)',

    // 其他
    'img-brightness': '100',
    'nav-bar-blur': '16px',
    'tab-bar-blur': '16px',
    'sticky-title-blur': '16px',

    'compare-tag-text-color': 'var(--tone-ink-secondary)',
    'compare-tag-background-color': 'var(--tone-bg-subtle)',
  },
};
