import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' }
];

export function StatusDropdown({ value, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 152, openUp: false });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const current = STATUS_OPTIONS.find((o) => o.value === value) || STATUS_OPTIONS[0];

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuWidth = Math.max(156, rect.width);
    const estimatedHeight = 148;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    let left = rect.left;
    if (left + menuWidth > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - menuWidth - 12);
    }

    setMenuPos({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left,
      width: menuWidth,
      openUp
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    function handleOutside(e) {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target) &&
        menuRef.current &&
        !menuRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    }

    function handleKey(e) {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = STATUS_OPTIONS.findIndex((o) => o.value === value);
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        const next = STATUS_OPTIONS[(idx + delta + STATUS_OPTIONS.length) % STATUS_OPTIONS.length];
        if (next && next.value !== value) {
          onChange(next.value);
        }
      }
    }

    function handleScrollOrResize() {
      updatePosition();
    }

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open, updatePosition, value, onChange]);

  function handleSelect(nextVal) {
    setOpen(false);
    if (nextVal !== value) {
      onChange(nextVal);
    }
    triggerRef.current?.focus();
  }

  return (
    <div className="status-dropdown-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`status-dropdown-trigger ${current.value} ${open ? 'open' : ''}`}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={`status-dot ${current.value}`} aria-hidden="true" />
        <span>{current.label}</span>
        <ChevronDown size={14} className={`status-chevron ${open ? 'rotated' : ''}`} />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label="Order status"
            className={`status-dropdown-menu ${menuPos.openUp ? 'open-up' : ''}`}
            style={{
              top: menuPos.top,
              left: menuPos.left,
              minWidth: menuPos.width
            }}
          >
            {STATUS_OPTIONS.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`status-dropdown-option ${opt.value} ${selected ? 'selected' : ''}`}
                  onClick={() => handleSelect(opt.value)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span className={`status-dot ${opt.value}`} aria-hidden="true" />
                    <span>{opt.label}</span>
                  </span>
                  {selected && <Check size={14} />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
