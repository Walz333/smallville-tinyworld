import './globals.css';

import Nav from './nav';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Northbridge / UEIA Control',
  description:
    'UEIA v0.2 local-first control console for control state, projects, packets, services, evidence, session state, archive, and loader posture.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">
        <Suspense>
          <Nav />
        </Suspense>
        <div className="mx-auto min-h-[calc(100vh-5rem)] max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </body>
    </html>
  );
}
