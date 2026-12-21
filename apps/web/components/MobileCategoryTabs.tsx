import Link from 'next/link';

const TABS = [
  ['Tout', '/catalogue'],
  ['Smartphones', '/catalogue?category=smartphones'],
  ['iPhone', '/catalogue?brand=apple'],
  ['Samsung', '/catalogue?brand=samsung'],
  ['Google Pixel', '/catalogue?brand=google'],
  ['Nouveautés', '/catalogue?sort=newest'],
] as const;

export function MobileCategoryTabs() {
  return (
    <nav className="mobile-category-tabs" aria-label="Catégories mobiles">
      <div className="mobile-category-tabs__scroll">
        {TABS.map(([label, href]) => (
          <Link key={label} href={href}>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
