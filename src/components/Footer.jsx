import { Wordmark, scrollToId } from './ui.jsx';

export default function Footer() {
  const links = [
    ['Features', 'features'],
    ['Dashboard', 'dashboard'],
    ['Pricing', 'pricing'],
    ['FAQ', 'faq'],
  ];
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Wordmark size={16} />
          <span className="footer-tag">Your personal AI command center.</span>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {links.map(([l, id]) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToId(id);
              }}
            >
              {l}
            </a>
          ))}
        </nav>
        <p className="footer-legal mono">© 2026 NOVA Labs · A fictional product · Demo data</p>
      </div>
    </footer>
  );
}
