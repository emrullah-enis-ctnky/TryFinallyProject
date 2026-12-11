import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ArrowLeft, Send } from "lucide-react";
import { createThreadAction } from "@/features/forum/actions";
import { getMessages } from "@/i18n/server";

export default async function CreateThreadPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const { m } = await getMessages();
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/forum"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{m.forum.backToForum}</span>
      </Link>

      <div className="p-6 rounded-lg border border-border bg-surface text-surface-foreground shadow-sm space-y-6">
        <div className="space-y-1">
          <h1 className="text-xl font-black text-foreground">
            {m.forum.newThread}
          </h1>
          <p className="text-xs text-muted-foreground">
            {m.forum.createSubtitle}
          </p>
        </div>

        <form action={createThreadAction} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="title"
              className="text-xs font-bold text-foreground"
            >
              {m.forum.titleLabel}
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              placeholder={m.forum.titlePlaceholder}
              className="w-full p-2.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-primary text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="category"
              className="text-xs font-bold text-foreground"
            >
              {m.forum.categoryLabel}
            </label>
            <select
              id="category"
              name="category"
              defaultValue="genel"
              className="w-full p-2.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-primary text-sm"
            >
              {Object.entries(m.forum.categories).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="content"
              className="text-xs font-bold text-foreground"
            >
              {m.forum.contentLabel}
            </label>
            <textarea
              id="content"
              name="content"
              rows={6}
              required
              placeholder={m.forum.contentPlaceholder}
              className="w-full p-3 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-primary text-sm resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tags" className="text-xs font-bold text-foreground">
              {m.forum.tagsLabel}
            </label>
            <input
              id="tags"
              name="tags"
              type="text"
              placeholder={m.forum.tagsPlaceholder}
              className="w-full p-2.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-primary text-sm"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-primary text-primary-foreground text-xs font-semibold cursor-pointer hover:opacity-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{m.forum.publish}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
