export function Footer() {
  return (
    <footer className="border-t border-crash-border bg-crash-card/50 py-6">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-gray-500">
          DEGEN CRASH — Built on Solana. Play responsibly.
        </p>
        <div className="flex items-center gap-4">
          <a
            href="#"
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            How It Works
          </a>
          <a
            href="#"
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            Provably Fair
          </a>
          <a
            href="#"
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            Token
          </a>
        </div>
      </div>
    </footer>
  );
}
