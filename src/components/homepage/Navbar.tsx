import Link from "next/link";
import { auth } from "@/auth";
import { getMessages } from "@/i18n/server";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { UserAvatar } from "../ui/UserAvatar";

export default async function Navbar() {
  const [{ m }, session] = await Promise.all([getMessages(), auth()]);
  const user = session?.user;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
      <a
        href="#hero"
        className="font-extrabold text-xl tracking-tight text-foreground hover:opacity-90 transition-opacity"
      >
        Try<span className="text-primary">Finally</span>
      </a>

      <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
        <a
          href="#features"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          {m.nav.features}
        </a>
        <a
          href="#gamification"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          {m.nav.gamification}
        </a>
        <a
          href="#community"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          {m.nav.community}
        </a>
      </nav>

      <div className="flex items-center gap-4">
        <LanguageSwitcher />
        {user ? (
          <Link
            href="/user"
            title={user.name ?? user.email ?? undefined}
            className="rounded-full focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <UserAvatar
              src={user.image}
              name={user.name ?? user.email}
              sizeClassName="h-9 w-9"
            />
          </Link>
        ) : (
          <Link
            href="/login"
            className="px-5 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 shadow-sm transition-opacity"
          >
            {m.common.login}
          </Link>
        )}
      </div>
    </div>
  );
}
