import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white px-4 py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <p className="text-sm text-zinc-500">
          © {new Date().getFullYear()} VidMax — AI Short Video Generator
        </p>
        <div className="flex gap-6 text-sm text-zinc-600">
          <Link href="/sign-in" className="hover:text-zinc-900">
            Sign in
          </Link>
          <Link href="/sign-up" className="hover:text-zinc-900">
            Sign up
          </Link>
          <a href="#features" className="hover:text-zinc-900">
            Features
          </a>
        </div>
      </div>
    </footer>
  );
}
