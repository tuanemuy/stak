import Link from "next/link";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header with Logo */}
      <header className="py-6">
        <div className="container flex justify-center">
          <Link href="/" className="text-2xl font-bold text-primary">
            Stak
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">{children}</div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-gray-200 dark:border-gray-800">
        <div className="container">
          <div className="flex justify-center gap-6 text-sm text-muted-foreground">
            <Link href="/terms" className="hover:text-primary hover:underline">
              Terms of Service
            </Link>
            <Link
              href="/privacy"
              className="hover:text-primary hover:underline"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
