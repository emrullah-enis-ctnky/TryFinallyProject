"use client";

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { Search, Filter, X, ChevronLeft, ChevronRight } from "lucide-react";
import { DifficultyBadge, TopicBadges } from "@/features/problems/ui";
import { ProblemDifficulty } from "@/features/problems";
import { useI18n } from "@/i18n/client";
import { format } from "@/i18n/config";

interface Problem {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: ProblemDifficulty;
  topics: string[];
  points: number;
}

interface ProblemsListProps {
  problems: Problem[];
}

const DIFFICULTY_FILTERS: ("ALL" | ProblemDifficulty)[] = [
  "ALL",
  "kolay",
  "orta",
  "zor",
];

const ITEMS_PER_PAGE = 15; // 10 veya 15 olarak ayarlanabilir

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  if (current <= 3) {
    return [1, 2, 3, 4, "...", total];
  }

  if (current >= total - 2) {
    return [1, "...", total - 3, total - 2, total - 1, total];
  }

  return [1, "...", current - 1, current, current + 1, "...", total];
}

export function ProblemsList({ problems }: ProblemsListProps) {
  const { m } = useI18n();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    "ALL" | ProblemDifficulty
  >("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredProblems = useMemo(() => {
    return problems.filter((problem) => {
      // Zorluk Filtresi
      const matchesDifficulty =
        selectedDifficulty === "ALL" ||
        problem.difficulty.toLowerCase().trim() ===
          selectedDifficulty.toLowerCase();

      // Arama Filtresi (Başlık, açıklama veya etiketlerde arıyor)
      const query = searchQuery.toLocaleLowerCase("tr-TR").trim();
      if (!query) return matchesDifficulty;

      const matchesTitle = problem.title
        .toLocaleLowerCase("tr-TR")
        .includes(query);
      const matchesDescription = problem.description
        .toLocaleLowerCase("tr-TR")
        .includes(query);
      const matchesTopics = problem.topics?.some((topic) =>
        topic.toLocaleLowerCase("tr-TR").includes(query),
      );

      return (
        matchesDifficulty &&
        (matchesTitle || matchesDescription || matchesTopics)
      );
    });
  }, [problems, searchQuery, selectedDifficulty]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProblems.length / ITEMS_PER_PAGE),
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedProblems = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredProblems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProblems, safeCurrentPage]);

  const handlePageChange = (page: number) => {
    const nextPage = Math.min(Math.max(1, page), totalPages);
    setCurrentPage(nextPage);
    containerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleDifficultyChange = (filter: "ALL" | ProblemDifficulty) => {
    setSelectedDifficulty(filter);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedDifficulty("ALL");
    setCurrentPage(1);
  };

  const startItem =
    filteredProblems.length === 0
      ? 0
      : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(
    safeCurrentPage * ITEMS_PER_PAGE,
    filteredProblems.length,
  );
  const pageNumbers = getPageNumbers(safeCurrentPage, totalPages);

  return (
    <div ref={containerRef} className="space-y-6 scroll-mt-6">
      {/* Arama ve Filtreleme Barı */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={m.problems.searchPlaceholder}
            className="w-full pl-9 pr-8 py-2 rounded-lg bg-surface border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => handleSearchChange("")}
              aria-label={m.common.clearSearch}
              className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          <Filter className="w-4 h-4 text-muted-foreground mr-1 shrink-0" />
          {DIFFICULTY_FILTERS.map((filter) => {
            const isActive = selectedDifficulty === filter;
            return (
              <button
                key={filter}
                onClick={() => handleDifficultyChange(filter)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {filter === "ALL" ? m.problems.all : m.difficulty[filter]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Soru Listesi veya Boş Durum */}
      {paginatedProblems.length > 0 ? (
        <>
          <div className="space-y-3">
            {paginatedProblems.map((problem) => (
              <Link
                key={problem.id}
                href={`/problems/${problem.slug}`}
                className="block p-5 rounded-lg border border-border bg-surface text-surface-foreground hover:border-primary/50 transition-all shadow-sm group"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <DifficultyBadge difficulty={problem.difficulty} />
                      <TopicBadges topics={problem.topics} />
                    </div>
                    <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                      {problem.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                      {problem.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground shrink-0">
                    <span className="font-semibold text-foreground">
                      +{format(m.common.points, { n: problem.points })}
                    </span>
                    <span className="px-3 py-1.5 rounded-md bg-secondary text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors font-medium">
                      {m.problems.solve}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Klasik Sayfalandırma Çubuğu */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                {format(m.problems.showingRange, {
                  total: filteredProblems.length,
                  start: startItem,
                  end: endItem,
                })}
              </p>

              <nav
                aria-label={m.problems.paginationAria}
                className="flex items-center gap-1.5"
              >
                <button
                  onClick={() => handlePageChange(safeCurrentPage - 1)}
                  disabled={safeCurrentPage === 1}
                  aria-label={m.problems.previousPage}
                  className="p-2 rounded-lg border border-border bg-surface text-foreground hover:bg-secondary disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {pageNumbers.map((page, index) =>
                  page === "..." ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-2 py-1 text-xs text-muted-foreground select-none"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      aria-current={
                        safeCurrentPage === page ? "page" : undefined
                      }
                      className={`min-w-8 h-8 px-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        safeCurrentPage === page
                          ? "bg-primary text-primary-foreground"
                          : "bg-surface border border-border text-foreground hover:bg-secondary"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}

                <button
                  onClick={() => handlePageChange(safeCurrentPage + 1)}
                  disabled={safeCurrentPage === totalPages}
                  aria-label={m.problems.nextPage}
                  className="p-2 rounded-lg border border-border bg-surface text-foreground hover:bg-secondary disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </nav>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 border border-dashed border-border rounded-lg bg-surface/50">
          <p className="text-sm text-muted-foreground">
            {m.problems.noResults}
          </p>
          <button
            onClick={resetFilters}
            className="mt-3 text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            {m.common.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
}
