import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
export function SiteFooter() { return <footer><p>Powered by Codyza · Weather data: <a href="https://open-meteo.com/">Open-Meteo</a> · <a href="https://www.rainviewer.com/">RainViewer</a></p><p>About Codyza: a community of builders who learn by shipping real projects.</p><a className="action-link" href="https://www.codyza.com/" target="_blank" rel="noreferrer">Visit Codyza ↗</a></footer>; }
export function PageChrome({ children }: {
    children: ReactNode;
}) { return <main className="extended"><header><Link className="brand extended-brand" href="/"><Image src="/weather_app_logo.jpeg" alt="" width={40} height={40}/><span>Codyza <span className="accent">Weather</span></span></Link><small>POWERED BY CODYZA</small><Link href="/">Weather dashboard</Link></header>{children}<SiteFooter /></main>; }
