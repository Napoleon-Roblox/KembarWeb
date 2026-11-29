interface FooterProps {
  copyright: string;
}

export function Footer({ copyright }: FooterProps) {
  return (
    <footer
      className="animate-enter mt-7 pt-3 text-center"
      style={{ animationDelay: '440ms' }}
    >
      <p className="text-xs text-[var(--text-muted)]">{copyright}</p>
    </footer>
  );
}
