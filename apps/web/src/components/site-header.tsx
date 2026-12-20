import Link from 'next/link';

const links = [
  ['Discover', '/discover'],
  ['For businesses', '/business'],
  ['Partners', '/partners'],
  ['Help', '/help'],
];

export function SiteHeader() {
  return (
    <header className="topbar">
      <Link className="brand" href="/">FANLINK<span>AFRICA</span></Link>
      <nav aria-label="Main navigation">
        {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        <Link href="/login">Sign in</Link>
        <Link className="nav-cta" href="/register">Get started</Link>
      </nav>
    </header>
  );
}
