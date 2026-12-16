'use client'

import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MoreHoriz } from 'iconoir-react'

export type RowMenuItem =
  | {
      label: string
      onSelect: () => void
      danger?: boolean
      disabled?: boolean
      /** Motivo visible cuando el ítem está deshabilitado */
      hint?: string
      separatorBefore?: boolean
    }

/**
 * Menú de fila (WARA.md §10.12): botón ⋯ + panel `ms-menu`. Las acciones
 * destructivas van al final y en danger. El panel se posiciona fijo respecto
 * del botón porque el contenedor de la tabla tiene scroll propio.
 */
export function RowMenu({ label, items }: { label: string; items: RowMenuItem[] }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  function openMenu() {
    const r = btnRef.current?.getBoundingClientRect()
    if (!r) return
    const estimated = items.length * 40 + 24
    const below = window.innerHeight - r.bottom
    const top = below < estimated && r.top > estimated ? r.top - estimated - 4 : r.bottom + 4
    setPos({ top, right: Math.max(8, window.innerWidth - r.right) })
    setOpen(true)
  }

  function close(returnFocus = true) {
    setOpen(false)
    if (returnFocus) btnRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const first = menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')
    first?.focus()

    function onDown(e: MouseEvent) {
      if (menuRef.current?.contains(e.target as Node) || btnRef.current?.contains(e.target as Node)) return
      setOpen(false)
    }
    function onScroll() {
      setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [open])

  function onMenuKey(e: React.KeyboardEvent) {
    const els = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? []
    )
    const i = els.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      els[(i + 1) % els.length]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      els[(i - 1 + els.length) % els.length]?.focus()
    } else if (e.key === 'Home') {
      e.preventDefault()
      els[0]?.focus()
    } else if (e.key === 'End') {
      e.preventDefault()
      els[els.length - 1]?.focus()
    } else if (e.key === 'Tab') {
      close(false)
    }
  }

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="ms-icon-btn"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close() : openMenu())}
      >
        <MoreHoriz width={16} height={16} aria-hidden="true" />
      </button>
      {open &&
        pos &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            className="ms-menu aw-row-menu"
            role="menu"
            aria-label={label}
            onKeyDown={onMenuKey}
            style={{ position: 'fixed', top: pos.top, right: pos.right }}
          >
            {items.map((item) => (
              <Fragment key={item.label}>
                {item.separatorBefore && <div className="ms-menu-sep" role="separator" />}
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  disabled={item.disabled}
                  className={`ms-menu-item${item.danger ? ' is-danger' : ''}`}
                  onClick={() => {
                    close()
                    item.onSelect()
                  }}
                >
                  <span className="aw-row-menu-label">
                    {item.label}
                    {item.hint && <small className="aw-row-menu-hint">{item.hint}</small>}
                  </span>
                </button>
              </Fragment>
            ))}
          </div>,
          document.body
        )}
    </>
  )
}
