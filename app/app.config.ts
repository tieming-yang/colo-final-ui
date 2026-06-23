export default defineAppConfig({
  ui: {
    colors: {
      primary: 'ca-primary',
      secondary: 'ca-secondary',
      success: 'ca-success',
      info: 'ca-info',
      warning: 'ca-warning',
      error: 'ca-error',
      neutral: 'ca-neutral'
    },
    button: {
      slots: {
        base: [
          'rounded-[var(--ui-control-radius)] font-medium inline-flex items-center disabled:cursor-not-allowed aria-disabled:cursor-not-allowed disabled:opacity-75 aria-disabled:opacity-75',
          'transition-colors'
        ]
      }
    },
    input: {
      slots: {
        base: [
          'w-full rounded-[var(--ui-control-radius)] border-0 appearance-none placeholder:text-dimmed focus:outline-none disabled:cursor-not-allowed disabled:opacity-75',
          'transition-colors'
        ]
      }
    },
    inputMenu: {
      slots: {
        base: [
          'rounded-[var(--ui-control-radius)]',
          'transition-colors'
        ],
        content: 'max-h-60 w-(--reka-combobox-trigger-width) bg-default shadow-lg rounded-[var(--ui-control-radius)] ring ring-default overflow-hidden data-[state=open]:animate-[scale-in_100ms_ease-out] data-[state=closed]:animate-[scale-out_100ms_ease-in] origin-(--reka-combobox-content-transform-origin) pointer-events-auto flex flex-col',
        item: [
          'group relative w-full flex items-start gap-1.5 p-1.5 text-sm select-none outline-none before:absolute before:z-[-1] before:inset-px before:rounded-[var(--ui-control-radius)] data-disabled:cursor-not-allowed data-disabled:opacity-75 text-default data-highlighted:not-data-disabled:text-highlighted data-highlighted:not-data-disabled:before:bg-elevated/50',
          'transition-colors before:transition-colors'
        ],
        tagsItem: 'px-1.5 py-0.5 rounded-[var(--ui-control-radius)] font-medium inline-flex items-center gap-0.5 ring ring-inset ring-accented bg-elevated text-default data-disabled:cursor-not-allowed data-disabled:opacity-75',
        tagsItemDelete: [
          'inline-flex items-center rounded-[var(--ui-control-radius)] text-dimmed hover:text-default hover:bg-accented/75 disabled:pointer-events-none',
          'transition-colors'
        ]
      }
    },
    selectMenu: {
      slots: {
        base: [
          'relative group rounded-[var(--ui-control-radius)] inline-flex items-center focus:outline-none disabled:cursor-not-allowed disabled:opacity-75',
          'transition-colors'
        ],
        content: [
          'max-h-60 w-(--reka-select-trigger-width) bg-default shadow-lg rounded-[var(--ui-control-radius)] ring ring-default overflow-hidden data-[state=open]:animate-[scale-in_100ms_ease-out] data-[state=closed]:animate-[scale-out_100ms_ease-in] origin-(--reka-select-content-transform-origin) pointer-events-auto flex flex-col',
          'origin-(--reka-combobox-content-transform-origin) w-(--reka-combobox-trigger-width)'
        ],
        item: [
          'group relative w-full flex items-start select-none outline-none before:absolute before:z-[-1] before:inset-px before:rounded-[var(--ui-control-radius)] data-disabled:cursor-not-allowed data-disabled:opacity-75 text-default data-highlighted:not-data-disabled:text-highlighted data-highlighted:not-data-disabled:before:bg-elevated/50',
          'transition-colors before:transition-colors'
        ]
      }
    },
    badge: {
      variants: {
        size: {
          xs: {
            base: 'text-[8px]/3 px-1 py-0.5 gap-1 rounded-[var(--ui-control-radius)]'
          },
          sm: {
            base: 'text-[10px]/3 px-1.5 py-1 gap-1 rounded-[var(--ui-control-radius)]'
          },
          md: {
            base: 'text-xs px-2 py-1 gap-1 rounded-[var(--ui-control-radius)]'
          },
          lg: {
            base: 'text-sm px-2 py-1 gap-1.5 rounded-[var(--ui-control-radius)]'
          },
          xl: {
            base: 'text-base px-2.5 py-1 gap-1.5 rounded-[var(--ui-control-radius)]'
          }
        }
      }
    },
    chip: {
      slots: {
        base: 'rounded-[var(--ui-control-radius)] ring ring-bg flex items-center justify-center text-inverted font-medium whitespace-nowrap'
      }
    }
  }
})
