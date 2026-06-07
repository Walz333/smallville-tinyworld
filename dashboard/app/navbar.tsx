'use client';

import { Disclosure } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigation = [
  { name: 'Control Room', href: '/' },
  { name: 'Projects', href: '/projects' },
  { name: 'Packets', href: '/packets' },
  { name: 'Services', href: '/services' },
  { name: 'Evidence', href: '/evidence' },
  { name: 'Session State', href: '/session-state' },
  { name: 'Archive', href: '/archive' },
  { name: 'Launch / Registry', href: '/launch' },
  { name: 'Settings', href: '/settings' }
];

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}

export default function Navbar() {
  const pathname = usePathname();

  return (
    <Disclosure
      as="nav"
      className="border-b border-[var(--border)] bg-[rgba(8,12,18,0.88)] shadow-xl shadow-black/20 backdrop-blur"
    >
      {({ open }) => (
        <>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex min-h-[5rem] items-center justify-between gap-6 py-4">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[rgba(11,23,39,0.92)] text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
                  NB
                </div>
                <div className="min-w-0">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.34em] text-[var(--accent)]">
                    Northbridge / UEIA
                  </p>
                  <p className="truncate text-sm text-[var(--text-muted)]">
                    Local-first control surface for project, packet, service, evidence, and
                    session governance
                  </p>
                </div>
              </div>
              <div className="hidden items-center gap-2 xl:flex">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={classNames(
                      pathname === item.href
                        ? 'border-[var(--border-strong)] bg-[rgba(56,189,248,0.14)] text-[var(--text)]'
                        : 'border-transparent text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[rgba(15,23,36,0.72)] hover:text-[var(--text)]',
                      'rounded-full border px-4 py-2 text-sm transition'
                    )}
                    aria-current={pathname === item.href ? 'page' : undefined}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
              <div className="-mr-2 flex xl:hidden">
                <Disclosure.Button className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[rgba(15,23,36,0.72)] p-2 text-[var(--text-muted)] hover:text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]">
                  <span className="sr-only">Open navigation</span>
                  {open ? (
                    <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                  )}
                </Disclosure.Button>
              </div>
            </div>
          </div>

          <Disclosure.Panel className="border-t border-[var(--border)] xl:hidden">
            <div className="mx-auto grid max-w-7xl gap-2 px-4 py-4 sm:px-6 lg:px-8">
              {navigation.map((item) => (
                <Disclosure.Button
                  key={item.name}
                  as={Link}
                  href={item.href}
                  className={classNames(
                    pathname === item.href
                      ? 'border-[var(--border-strong)] bg-[rgba(56,189,248,0.14)] text-[var(--text)]'
                      : 'border-[var(--border)] text-[var(--text-muted)] hover:bg-[rgba(15,23,36,0.72)] hover:text-[var(--text)]',
                    'rounded-2xl border px-4 py-3 text-left text-sm transition'
                  )}
                  aria-current={pathname === item.href ? 'page' : undefined}
                >
                  {item.name}
                </Disclosure.Button>
              ))}
            </div>
          </Disclosure.Panel>
        </>
      )}
    </Disclosure>
  );
}
