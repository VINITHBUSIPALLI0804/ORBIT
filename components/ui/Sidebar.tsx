'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';

export default function Sidebar({ collapsed, setCollapsed }: { collapsed: boolean; setCollapsed: (v: boolean) => void }) {
  const pathname = usePathname();
  const [isClient] = useState(() => typeof window !== 'undefined');

  const items = [
    { href: '/', label: 'Overview', icon: 'home' },
    { href: '/command', label: 'Command', icon: 'map' },
    { href: '/network', label: 'Network', icon: 'map' },
    { href: '/simulate', label: 'Scenario', icon: 'map' },
    { href: '/video', label: 'Video', icon: 'video' },
    { href: '/decide', label: 'Decision', icon: 'decision' },
    { href: '/ledger', label: 'Ledger', icon: 'ledger' },
  ];

  return (
    <aside className={`flex flex-col h-screen z-50 ${collapsed ? 'w-16' : 'w-64'} transition-width duration-200 bg-orbit-panel border-r border-orbit-border`}>
      <div className="flex items-center gap-3 px-3 py-3 h-14">
        <button
          aria-label="Toggle sidebar"
          onClick={() => {
            const next = !collapsed;
            setCollapsed(next);
            try { localStorage.setItem('orbit-sidebar-collapsed', next ? '1' : '0'); } catch {}
          }}
          className="text-orbit-ink-dim hover:text-orbit-ink"
        >
          <Icon name="menu" size={18} />
        </button>
        {!collapsed ? (
          <div className="ml-1 flex items-center gap-3">
            <div className="brand-logo font-display">O</div>
            <div>
              <div className="text-sm font-semibold text-orbit-ink font-display">ORBIT</div>
              <div className="text-xs text-orbit-ink-dim">Maritime Energy</div>
            </div>
          </div>
        ) : (
          <div className="brand-logo-small brand-logo font-display">O</div>
        )}
      </div>

      <nav className="flex-1 overflow-auto px-1 py-3">
        <ul className="space-y-1">
          {items.map((it) => {
            const active = pathname === it.href || (it.href !== '/' && pathname?.startsWith(it.href));
            return (
              <li key={it.href}>
                <Link href={it.href} className={`flex items-center gap-3 py-2 px-3 rounded-md transition-colors ${active ? 'bg-orbit-panel-raised text-orbit-ink' : 'text-orbit-ink-dim hover:text-orbit-ink hover:bg-orbit-panel-subtle'}`}>
                  <span className="shrink-0 text-orbit-ink"> <Icon name={it.icon} size={16} /> </span>
                  {!collapsed && <span className="text-sm">{it.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-3 py-3 border-t border-orbit-border">
        <div className={`flex items-center gap-2 ${collapsed ? 'justify-center' : ''}`}>
          <Link href="/help" className="text-orbit-ink-dim hover:text-orbit-ink flex items-center gap-2">
            <Icon name="help" size={16} />
            {!collapsed && <div className="text-xs text-orbit-ink">Help</div>}
          </Link>
        </div>
        <div className={`mt-3 flex items-center gap-2 ${collapsed ? 'justify-center' : ''}`}>
          <Link href="/profile" className="text-orbit-ink-dim hover:text-orbit-ink flex items-center gap-2">
            <Icon name="profile" size={16} />
            {!collapsed && <div className="text-xs text-orbit-ink">Profile</div>}
          </Link>
        </div>
      </div>
    </aside>
  );
}
