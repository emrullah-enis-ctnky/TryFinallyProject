import Link from "next/link";
import { auth } from "@/auth";
import { getMessages } from "@/i18n/server";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { NavLink } from "./NavLink";
import { ProfileLink } from "./ProfileLink";

export async function Navbar() {
  const [session, { m }] = await Promise.all([auth(), getMessages()]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
      {/* logo */}
      <Link
        href="/"
        className="font-extrabold text-base tracking-tight text-foreground hover:opacity-90 transition-opacity"
      >
        Try<span className="text-primary">Finally</span>
      </Link>

      {/* linkler */}
      <nav className="flex items-center gap-6 text-sm font-medium">
        {session?.user && <NavLink href="/user">{m.nav.dashboard}</NavLink>}

        <NavLink href="/problems">{m.nav.problems}</NavLink>

        <NavLink href="/learnpath">{m.nav.lernpfad}</NavLink>

        <NavLink href="/leaderboard">{m.nav.leaderboard}</NavLink>

        <NavLink href="/forum">{m.nav.forum}</NavLink>

        <LanguageSwitcher />

        {session?.user ? (
          <ProfileLink />
        ) : (
          <div className="flex items-center gap-4 ml-2 pl-4 border-l border-border/60">
            <Link
              href="/login"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {m.common.login}
            </Link>
          </div>
        )}
      </nav>
    </div>
  );
}
