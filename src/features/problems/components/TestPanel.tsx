"use client";

import { useState, type ReactNode } from "react";
import { History, Terminal } from "lucide-react";
import type { Problem } from "../types";
import { useI18n } from "@/i18n/client";
import { format } from "@/i18n/config";

function formatCompactJson(value: string): string {
  try {
    return JSON.stringify(JSON.parse(value));
  } catch {
    return value;
  }
}

function formatInputs(input: string, inputNames: string[]): string {
  try {
    const values: unknown = JSON.parse(input);
    if (!Array.isArray(values)) return input;
    return values
      .map((value, index) => `${inputNames[index] ?? `arg${index + 1}`} = ${JSON.stringify(value)}`)
      .join("\n");
  } catch {
    return input;
  }
}

export type TestPanelTab = "testcase" | "result" | "submissions";

interface TestPanelProps {
  testCases: Problem["testCases"];
  inputNames: string[];
  activeTab: TestPanelTab;
  onTabChange: (tab: TestPanelTab) => void;
  resultContent?: ReactNode;
  submissionsContent?: ReactNode;
}

export function TestPanel({
  testCases,
  inputNames,
  activeTab,
  onTabChange,
  resultContent,
  submissionsContent,
}: TestPanelProps) {
  const { m } = useI18n();
  const visibleCases = testCases.filter((testCase) => !testCase.isHidden);
  const hiddenCasesCount = testCases.length - visibleCases.length;

  const [selectedTestCaseId, setSelectedTestCaseId] = useState<string | null>(
    visibleCases[0]?.id ?? null
  );

  const selectedTestCase =
    visibleCases.find((testCase) => testCase.id === selectedTestCaseId) ?? visibleCases[0];

  return (
    <section className="min-h-[210px] overflow-hidden rounded-lg border border-border bg-surface text-surface-foreground">
      <div role="tablist" aria-label={m.tests.panelAria} className="flex items-center gap-5 border-b border-border px-4">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "testcase"}
          onClick={() => onTabChange("testcase")}
          className={`border-b-2 py-3 text-xs font-semibold transition-colors ${
            activeTab === "testcase"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          {m.tests.testcase}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "result"}
          onClick={() => onTabChange("result")}
          className={`flex items-center gap-1.5 border-b-2 py-3 text-xs font-semibold transition-colors ${
            activeTab === "result"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Terminal className="h-3.5 w-3.5" /> {m.tests.result}
        </button>

        {submissionsContent && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "submissions"}
            onClick={() => onTabChange("submissions")}
            className={`flex items-center gap-1.5 border-b-2 py-3 text-xs font-semibold transition-colors ${
              activeTab === "submissions"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <History className="h-3.5 w-3.5" /> {m.tests.submissions}
          </button>
        )}
      </div>

      {activeTab === "submissions" && submissionsContent ? (
        <div role="tabpanel">{submissionsContent}</div>
      ) : activeTab === "testcase" ? (
        <div role="tabpanel" className="p-4">
          <div role="tablist" aria-label={m.tests.caseSelectAria} className="mb-4 flex gap-2 overflow-x-auto">
            {visibleCases.map((testCase, index) => (
              <button
                key={testCase.id}
                type="button"
                role="tab"
                aria-selected={(selectedTestCase?.id ?? null) === testCase.id}
                onClick={() => setSelectedTestCaseId(testCase.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  (selectedTestCase?.id ?? null) === testCase.id
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                {format(m.tests.case, { n: index + 1 })}
              </button>
            ))}
          </div>

          {selectedTestCase ? (
            <div className="space-y-3">
              <div>
                <h3 className="mb-1.5 text-[11px] font-semibold text-muted-foreground">{m.tests.input}</h3>
                <pre className="overflow-x-auto rounded-md border border-border bg-secondary/40 p-3 font-mono text-xs text-foreground">
                  {formatInputs(selectedTestCase.input, inputNames)}
                </pre>
              </div>
              <div>
                <h3 className="mb-1.5 text-[11px] font-semibold text-muted-foreground">{m.tests.expected}</h3>
                <pre className="overflow-x-auto rounded-md border border-border bg-secondary/40 p-3 font-mono text-xs text-accent">
                  {formatCompactJson(selectedTestCase.expectedOutput)}
                </pre>
              </div>
              {hiddenCasesCount > 0 && (
                <p className="text-[11px] text-muted-foreground">
                  {format(m.tests.hiddenCount, { n: hiddenCasesCount })}
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">{m.tests.none}</p>
          )}
        </div>
      ) : resultContent ? (
        <div role="tabpanel" className="p-4">
          {resultContent}
        </div>
      ) : (
        <div role="tabpanel" className="flex min-h-[155px] flex-col items-center justify-center gap-2 p-6 text-center">
          <Terminal className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">{m.tests.placeholderTitle}</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            {m.tests.placeholderText}
          </p>
        </div>
      )}
    </section>
  );
}