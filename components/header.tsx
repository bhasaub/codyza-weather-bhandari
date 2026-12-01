import Image from 'next/image';
import type { Unit } from '../lib/types';
import styles from './header.module.css';

export function Header({ unit, onUnit }: { unit: Unit; onUnit: (unit: Unit) => void }) {
  return (
    <header>
      <a className={`brand ${styles.brand}`} href="/">
        <Image
          src="/weather_app_logo.jpeg"
          alt=""
          width={48}
          height={48}
          className={styles.logo}
        />
        <span>Codyza<span className="accent"> Weather</span></span>
      </a>
      <small>POWERED BY CODYZA</small>
      <div className="units">
        <button aria-pressed={unit === 'imperial'} className={unit === 'imperial' ? 'selected' : ''} onClick={() => onUnit('imperial')}>°F</button>
        <button aria-pressed={unit === 'metric'} className={unit === 'metric' ? 'selected' : ''} onClick={() => onUnit('metric')}>°C</button>
      </div>
    </header>
  );
}
