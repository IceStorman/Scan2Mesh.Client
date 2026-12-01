import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import styles from '../styles/components/ActionMenu.module.css'

const MENU_GAP_PX = 6

export interface ActionMenuItem {
  label: string
  onSelect: () => void
  danger?: boolean
  disabled?: boolean
}

interface ActionMenuProps {
  items: ActionMenuItem[]
  label?: string
}

export function ActionMenu({ items, label = 'More actions' }: ActionMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const [menuPosition, setMenuPosition] = useState<CSSProperties>()

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !menuRef.current) return

    const trigger = triggerRef.current.getBoundingClientRect()
    const menuHeight = menuRef.current.offsetHeight
    const fitsBelow = trigger.bottom + MENU_GAP_PX + menuHeight <= window.innerHeight
    const fitsAbove = trigger.top - MENU_GAP_PX - menuHeight >= 0

    setMenuPosition({
      top: fitsBelow || !fitsAbove ? trigger.bottom + MENU_GAP_PX : trigger.top - MENU_GAP_PX - menuHeight,
      right: document.documentElement.clientWidth - trigger.right,
    })
  }, [open])

  useEffect(() => {
    if (!open) return

    menuRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()

    const handlePointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const handleViewportChange = () => setOpen(false)

    document.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('scroll', handleViewportChange, true)
    window.addEventListener('resize', handleViewportChange)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('scroll', handleViewportChange, true)
      window.removeEventListener('resize', handleViewportChange)
    }
  }, [open])

  const close = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  const handleMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      return
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return

    e.preventDefault()
    const buttons = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])]
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const step = e.key === 'ArrowDown' ? 1 : -1
    buttons[(current + step + buttons.length) % buttons.length]?.focus()
  }

  const select = (item: ActionMenuItem) => {
    setOpen(false)
    item.onSelect()
  }

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={triggerRef}
        type="button"
        className="icon-button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        ⋯
      </button>

      {open && (
        <div ref={menuRef} id={menuId} role="menu" className={styles.menu} style={menuPosition} onKeyDown={handleMenuKeyDown}>
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className={item.danger ? `${styles.item} ${styles.danger}` : styles.item}
              disabled={item.disabled}
              onClick={() => select(item)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
