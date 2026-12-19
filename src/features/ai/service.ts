/**
 * ==============================================================================
 * TryFinally — Google Gemini AI Servisi (AI Service)
 * ==============================================================================
 * Model: GEMINI_MODEL (varsayılan gemini-3.8-flash) — tek izinli harici API.
 *
 * Sunduğu işlevler:
 *  - explainCodeError : Judge/Runner hatasını sade dille açıklar
 *  - generateCodeHint : 3 seviyeli yönlendirici ipucu üretir
 *  - reviewCode       : Kodu inceler, olası hataları ve karmaşıklığı söyler
 *  - chatWithAssistant: Problemle ilgili serbest soru-cevap
 *
 * Doğrudan tam cevabı verip öğrenmeyi baltalamak yerine pedagojik yönlendirme yapar.
 * GEMINI_API_KEY tanımlı değilse şablon (fallback) yanıtlar döner; böylece
 * anahtarı olmayan ekip üyeleri de arayüzü geliştirebilir.
 *
 * ⚠️ SADECE SUNUCUDA ÇAĞRILIR (API rotası: src/app/api/ai/route.ts).
 * Tarayıcıdan erişim için `client.ts` içindeki fonksiyonlar kullanılır.
 * ==============================================================================
 */

import { logger } from "@/lib/logger";
import { format, type Locale } from "@/i18n/config";
import { MESSAGES } from "@/i18n/messages";
import {
  GeminiError,
  callGemini,
  getGeminiModel,
  isGeminiConfigured,
  parseGeminiJson,
  type GeminiMessage,
} from "./gemini";
import {
  AI_LIMITS,
  ERROR_EXPLANATION_SCHEMA,
  HINT_SCHEMA,
  REVIEW_SCHEMA,
  buildChatContextPrompt,
  buildErrorPrompt,
  buildHintPrompt,
  buildReviewPrompt,
  buildSystemInstruction,
  truncate,
} from "./prompts";
import type {
  AiApiRequest,
  AiChatMessage,
  AiChatRequest,
  AiChatResponse,
  AiProblemContext,
  AiResponseLanguage,
  CodeErrorExplanationRequest,
  CodeErrorExplanationResponse,
  CodeHintRequest,
  CodeHintResponse,
  CodeReviewRequest,
  CodeReviewResponse,
  HintLevel,
} from "./types";

/** Servis sonucu: `fallback` true ise yanıt Gemini'den değil şablondan gelmiştir. */
export interface AiResult<T> {
  data: T;
  fallback: boolean;
}

function resolveLang(lang?: AiResponseLanguage): AiResponseLanguage {
  return lang === "en" || lang === "de" ? lang : "tr";
}

/** Geçersiz API anahtarı (400/401/403) durumunda da FA-17 gereği genel fallback ipucu döndürülür. */
function isInvalidKeyError(error: unknown): boolean {
  return (
    error instanceof GeminiError &&
    (error.status === 400 || error.status === 401 || error.status === 403)
  );
}

const FALLBACK_ERROR_EXPLANATION: Record<
  AiResponseLanguage,
  (errorSnippet: string) => CodeErrorExplanationResponse
> = {
  tr: (errorSnippet) => ({
    simpleExplanation: `Kodunuzda bir hata oluştu: "${errorSnippet}". Hata mesajındaki satır numarasına ve başarısız teste bakarak değişken isimlerini, tipleri, sınır durumlarını ve dönüş değerini kontrol edin.`,
    suggestedConcept: "Hata Mesajlarını Okuma ve Hata Ayıklama",
    encouragingMessage:
      "Hata yapmak yazılım öğrenmenin en doğal parçasıdır, tekrar dene!",
  }),
  en: (errorSnippet) => ({
    simpleExplanation: `An error occurred in your code: "${errorSnippet}". Check the line number or failing test details and verify your variable names, data types, edge cases, and return value.`,
    suggestedConcept: "Reading Error Messages and Debugging",
    encouragingMessage:
      "Making mistakes is a natural part of learning to code — keep going!",
  }),
  de: (errorSnippet) => ({
    simpleExplanation: `In deinem Code ist ein Fehler aufgetreten: „${errorSnippet}“. Prüfe die Zeilennummer bzw. den fehlgeschlagenen Test und kontrolliere Variablennamen, Datentypen, Grenzfälle und den Rückgabewert.`,
    suggestedConcept: "Fehlermeldungen lesen und Fehlersuche (Debugging)",
    encouragingMessage:
      "Fehler gehören ganz natürlich zum Programmierenlernen – versuch es noch einmal!",
  }),
};

// ---------------------------------------------------------------------------
// 1) Hata açıklaması
// ---------------------------------------------------------------------------
export async function explainCodeError(
  request: CodeErrorExplanationRequest,
): Promise<AiResult<CodeErrorExplanationResponse>> {
  const lang = resolveLang(request.responseLanguage);
  logger.info("AI", "Kod hatası açıklaması talep edildi", {
    model: getGeminiModel(),
    problem: request.problemSlug,
    language: request.language,
  });

  const buildFallback = (): AiResult<CodeErrorExplanationResponse> => ({
    fallback: true,
    data: FALLBACK_ERROR_EXPLANATION[lang](truncate(request.errorMessage, 200)),
  });

  if (!isGeminiConfigured()) {
    logger.warn("AI", "GEMINI_API_KEY tanımlanmamış, şablon yanıt döndürülüyor");
    return buildFallback();
  }

  try {
    const text = await callGemini({
      systemInstruction: buildSystemInstruction(lang),
      messages: [{ role: "user", text: buildErrorPrompt(request, request.errorMessage) }],
      responseSchema: ERROR_EXPLANATION_SCHEMA,
      temperature: 0.3,
    });
    return { fallback: false, data: parseGeminiJson<CodeErrorExplanationResponse>(text) };
  } catch (error) {
    if (isInvalidKeyError(error)) {
      logger.warn("AI", "Geçersiz GEMINI_API_KEY, şablon yanıt döndürülüyor");
      return buildFallback();
    }
    throw error;
  }
}

// ---------------------------------------------------------------------------
// 2) Kademeli ipucu
// ---------------------------------------------------------------------------
const FALLBACK_HINTS: Record<AiResponseLanguage, Record<HintLevel, string>> = {
  tr: {
    1: "Problemi küçük bir örnek üzerinde elle çözmeyi dene. Her adımda hangi bilgiye ihtiyaç duyduğuna dikkat et.",
    2: "Girdiyi bir kez dolaşırken daha önce gördüğün değerleri uygun bir veri yapısında saklamak işini kolaylaştırabilir.",
    3: "1) Girdiyi dolaş\n2) Her eleman için gereken kontrolü yap\n3) Koşul sağlanırsa sonucu döndür\n4) Döngü bitince varsayılan sonucu döndür",
  },
  en: {
    1: "Try solving the problem by hand on a small example. Pay attention to what information you need at each step.",
    2: "As you iterate through the input once, storing previously seen values in a suitable data structure can simplify the lookup.",
    3: "1) Iterate over the input\n2) Check the required condition for each element\n3) Return the result as soon as the condition is met\n4) Return the default value after the loop ends",
  },
  de: {
    1: "Versuche, die Aufgabe zunächst an einem kleinen Beispiel von Hand zu lösen. Achte darauf, welche Information du in jedem Schritt brauchst.",
    2: "Wenn du die Eingabe einmal durchläufst, kannst du bereits gesehene Werte in einer passenden Datenstruktur speichern, um sie schnell wiederzufinden.",
    3: "1) Eingabe Schritt für Schritt durchlaufen\n2) Für jedes Element die gesuchte Bedingung prüfen\n3) Bei Erfolg das Ergebnis direkt zurückgeben\n4) Nach der Schleife den Standardwert zurückgeben",
  },
};

export async function generateCodeHint(request: CodeHintRequest): Promise<AiResult<CodeHintResponse>> {
  const lang = resolveLang(request.responseLanguage);
  logger.info("AI", "Akıllı ipucu talep edildi", {
    model: getGeminiModel(),
    problem: request.problemSlug,
    hintLevel: request.hintLevel,
  });

  const buildFallback = (): AiResult<CodeHintResponse> => ({
    fallback: true,
    data: { hint: FALLBACK_HINTS[lang][request.hintLevel], hintLevel: request.hintLevel },
  });

  if (!isGeminiConfigured()) {
    logger.warn("AI", "GEMINI_API_KEY tanımlanmamış, şablon ipucu döndürülüyor");
    return buildFallback();
  }

  try {
    const text = await callGemini({
      systemInstruction: buildSystemInstruction(lang),
      messages: [{ role: "user", text: buildHintPrompt(request, request.hintLevel) }],
      responseSchema: HINT_SCHEMA,
      temperature: 0.5,
    });
    const { hint } = parseGeminiJson<{ hint: string }>(text);
    return { fallback: false, data: { hint, hintLevel: request.hintLevel } };
  } catch (error) {
    if (isInvalidKeyError(error)) {
      logger.warn("AI", "Geçersiz GEMINI_API_KEY, şablon ipucu döndürülüyor");
      return buildFallback();
    }
    throw error;
  }
}

// ---------------------------------------------------------------------------
// 3) Kod incelemesi
// ---------------------------------------------------------------------------
const FALLBACK_REVIEW: Record<AiResponseLanguage, CodeReviewResponse> = {
  tr: {
    summary:
      "Geçerli bir AI anahtarı tanımlı olmadığı için genel kontrol listesi gösteriliyor. Aşağıdaki adımlarla kodunu kendin inceleyebilirsin.",
    issues: [
      "Boş veya tek elemanlı girdide kodun ne yaptığını kontrol et.",
      "Döngü sınırlarında bir eksik/fazla (off-by-one) hata olup olmadığına bak.",
    ],
    complexity:
      "Döngü sayısına bakarak tahmin et: tek döngü genelde O(n), iç içe iki döngü O(n²).",
    nextStep: "Kodunu örnek test durumlarıyla adım adım elle takip et.",
  },
  en: {
    summary:
      "No valid AI key is configured, so a general checklist is shown below. Use these points to review your code.",
    issues: [
      "Check how your code behaves on empty or single-element inputs.",
      "Verify your loop boundaries for potential off-by-one errors.",
    ],
    complexity:
      "Estimate from your loops: a single pass is typically O(n), two nested loops are typically O(n²).",
    nextStep: "Trace your code by hand with the visible sample test cases.",
  },
  de: {
    summary:
      "Da kein gültiger KI-Schlüssel hinterlegt ist, wird eine allgemeine Checkliste angezeigt. Prüfe deinen Code anhand dieser Punkte.",
    issues: [
      "Prüfe, wie sich dein Code bei leeren oder einelementigen Eingaben verhält.",
      "Kontrolliere die Schleifengrenzen auf mögliche Off-by-one-Fehler.",
    ],
    complexity:
      "Schätze anhand der Schleifen: eine einfache Schleife ist meist O(n), zwei verschachtelte Schleifen O(n²).",
    nextStep: "Verfolge deinen Code Schritt für Schritt anhand der Beispieltests.",
  },
};

export async function reviewCode(request: CodeReviewRequest): Promise<AiResult<CodeReviewResponse>> {
  const lang = resolveLang(request.responseLanguage);
  logger.info("AI", "Kod incelemesi talep edildi", {
    model: getGeminiModel(),
    problem: request.problemSlug,
    language: request.language,
    codeLength: request.userCode.length,
  });

  const buildFallback = (): AiResult<CodeReviewResponse> => ({
    fallback: true,
    data: FALLBACK_REVIEW[lang],
  });

  if (!isGeminiConfigured()) {
    logger.warn("AI", "GEMINI_API_KEY tanımlanmamış, şablon inceleme döndürülüyor");
    return buildFallback();
  }

  try {
    const text = await callGemini({
      systemInstruction: buildSystemInstruction(lang),
      messages: [{ role: "user", text: buildReviewPrompt(request) }],
      responseSchema: REVIEW_SCHEMA,
      temperature: 0.3,
    });
    return { fallback: false, data: parseGeminiJson<CodeReviewResponse>(text) };
  } catch (error) {
    if (isInvalidKeyError(error)) {
      logger.warn("AI", "Geçersiz GEMINI_API_KEY, şablon inceleme döndürülüyor");
      return buildFallback();
    }
    throw error;
  }
}

// ---------------------------------------------------------------------------
// 4) Serbest soru (sohbet)
// ---------------------------------------------------------------------------
const FALLBACK_CHAT: Record<AiResponseLanguage, string> = {
  tr: "Şu anda geçerli bir AI anahtarı yapılandırılmadığı için genel yönlendirme gösteriliyor: Problemi küçük bir örnekle adım adım izle, sınır durumlarını kontrol et ve kodunu örnek testlerle çalıştır.",
  en: "No valid AI key is configured right now, so here is a general tip: trace the problem step by step on a small example, check edge cases, and test your code with the sample cases.",
  de: "Derzeit ist kein gültiger KI-Schlüssel hinterlegt, daher ein allgemeiner Hinweis: Gehe die Aufgabe an einem kleinen Beispiel Schritt für Schritt durch, prüfe Grenzfälle und teste deinen Code mit den Beispieltests.",
};

const CHAT_ACK_MESSAGE: Record<AiResponseLanguage, string> = {
  tr: "Anladım, problem ve kodu inceledim. Sorunu bekliyorum.",
  en: "Understood, I have reviewed the problem and your code. Please go ahead with your question.",
  de: "Verstanden, ich habe mir die Aufgabe und deinen Code angesehen. Stell gern deine Frage.",
};

export async function chatWithAssistant(request: AiChatRequest): Promise<AiResult<AiChatResponse>> {
  const lang = resolveLang(request.responseLanguage);
  logger.info("AI", "AI sohbet sorusu alındı", {
    model: getGeminiModel(),
    problem: request.problemSlug,
    historyLength: request.history?.length ?? 0,
  });

  const buildFallback = (): AiResult<AiChatResponse> => ({
    fallback: true,
    data: { answer: FALLBACK_CHAT[lang] },
  });

  if (!isGeminiConfigured()) {
    logger.warn("AI", "GEMINI_API_KEY tanımlanmamış, şablon sohbet yanıtı döndürülüyor");
    return buildFallback();
  }

  // Bağlam ilk kullanıcı mesajı olarak verilir; ardından geçmiş ve yeni soru eklenir.
  const messages: GeminiMessage[] = [
    { role: "user", text: buildChatContextPrompt(request) },
    { role: "model", text: CHAT_ACK_MESSAGE[lang] },
    ...(request.history ?? []).map((message) => ({
      role: message.role === "assistant" ? ("model" as const) : ("user" as const),
      text: message.content,
    })),
    { role: "user", text: request.question },
  ];

  try {
    const answer = await callGemini({
      systemInstruction: buildSystemInstruction(lang),
      messages,
      temperature: 0.6,
    });
    return { fallback: false, data: { answer } };
  } catch (error) {
    if (isInvalidKeyError(error)) {
      logger.warn("AI", "Geçersiz GEMINI_API_KEY, şablon sohbet yanıtı döndürülüyor");
      return buildFallback();
    }
    throw error;
  }
}

// ---------------------------------------------------------------------------
// İstek doğrulama — API rotası gelen gövdeyi buradan geçirir
// ---------------------------------------------------------------------------
export class AiValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiValidationError";
  }
}

const CODE_LANGUAGES = ["cpp", "java", "python"] as const;
const RESPONSE_LANGUAGES = ["tr", "en", "de"] as const;

function requireString(
  value: unknown,
  field: string,
  maxLength: number,
  locale: Locale,
  allowEmpty = false,
): string {
  const aiErrors = MESSAGES[locale].api.ai;
  if (typeof value !== "string") {
    throw new AiValidationError(format(aiErrors.fieldMustBeString, { field }));
  }
  const trimmed = value.trim();
  if (!allowEmpty && trimmed.length === 0) {
    throw new AiValidationError(format(aiErrors.fieldEmpty, { field }));
  }
  if (value.length > maxLength) {
    throw new AiValidationError(format(aiErrors.fieldTooLong, { field, max: maxLength }));
  }
  return value;
}

function parseContext(body: Record<string, unknown>, locale: Locale): AiProblemContext {
  const aiErrors = MESSAGES[locale].api.ai;
  const language = body.language;
  if (!CODE_LANGUAGES.includes(language as (typeof CODE_LANGUAGES)[number])) {
    throw new AiValidationError(aiErrors.invalidLanguage);
  }
  const responseLanguage = body.responseLanguage ?? locale;
  if (!RESPONSE_LANGUAGES.includes(responseLanguage as (typeof RESPONSE_LANGUAGES)[number])) {
    throw new AiValidationError(aiErrors.invalidResponseLanguage);
  }

  return {
    problemSlug: requireString(body.problemSlug, "problemSlug", 200, locale),
    problemTitle: requireString(body.problemTitle, "problemTitle", 300, locale),
    // Problem metni sunucuda kırpılır; burada sadece kaba bir üst sınır uygulanır.
    problemDescription: requireString(body.problemDescription, "problemDescription", 50_000, locale),
    userCode: requireString(body.userCode, "userCode", AI_LIMITS.userCode, locale, true),
    language: language as AiProblemContext["language"],
    responseLanguage: responseLanguage as AiProblemContext["responseLanguage"],
  };
}

function parseHistory(value: unknown, locale: Locale): AiChatMessage[] {
  const aiErrors = MESSAGES[locale].api.ai;
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new AiValidationError(aiErrors.historyMustBeArray);
  return value.slice(-AI_LIMITS.historyMessages).map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new AiValidationError(format(aiErrors.historyItemInvalid, { index }));
    }
    const { role, content } = item as Record<string, unknown>;
    if (role !== "user" && role !== "assistant") {
      throw new AiValidationError(format(aiErrors.historyRoleInvalid, { index }));
    }
    if (typeof content !== "string") {
      throw new AiValidationError(format(aiErrors.historyContentInvalid, { index }));
    }
    return { role, content: truncate(content, AI_LIMITS.historyMessageLength) };
  });
}

/** Ham JSON gövdesini doğrular ve tipli bir isteğe dönüştürür. */
export function parseAiRequest(raw: unknown, locale: Locale = "tr"): AiApiRequest {
  const aiErrors = MESSAGES[locale].api.ai;
  if (!raw || typeof raw !== "object") throw new AiValidationError(aiErrors.invalidBody);
  const body = raw as Record<string, unknown>;
  const effectiveLocale =
    body.responseLanguage === "tr" || body.responseLanguage === "en" || body.responseLanguage === "de"
      ? body.responseLanguage
      : locale;
  const context = parseContext(body, effectiveLocale);

  switch (body.action) {
    case "explain-error":
      return {
        action: "explain-error",
        ...context,
        errorMessage: requireString(body.errorMessage, "errorMessage", AI_LIMITS.errorMessage, effectiveLocale),
      };
    case "hint": {
      const level = body.hintLevel;
      if (level !== 1 && level !== 2 && level !== 3) {
        throw new AiValidationError(MESSAGES[effectiveLocale].api.ai.invalidHintLevel);
      }
      return { action: "hint", ...context, hintLevel: level };
    }
    case "review":
      if (!context.userCode.trim()) {
        throw new AiValidationError(MESSAGES[effectiveLocale].api.ai.emptyReviewCode);
      }
      return { action: "review", ...context };
    case "chat":
      return {
        action: "chat",
        ...context,
        question: requireString(body.question, "question", AI_LIMITS.question, effectiveLocale),
        history: parseHistory(body.history, effectiveLocale),
      };
    default:
      throw new AiValidationError(MESSAGES[effectiveLocale].api.ai.invalidAction);
  }
}

// ---------------------------------------------------------------------------
// Basit hız sınırlayıcı (kullanıcı/IP başına dakikalık istek limiti)
// ---------------------------------------------------------------------------
// Not: Bellek içi çalışır; tek sunucu örneği için yeterlidir. Birden fazla
// sunucuya geçilirse bu sayaç veritabanına/Redis'e taşınmalıdır.
const RATE_WINDOW_MS = 60_000;
const rateBuckets = new Map<string, number[]>();

export function checkAiRateLimit(key: string, now = Date.now()): { allowed: boolean; retryAfterSeconds: number } {
  const limit = Number(process.env.AI_RATE_LIMIT_PER_MINUTE) || 10;
  const recent = (rateBuckets.get(key) ?? []).filter((time) => now - time < RATE_WINDOW_MS);

  if (recent.length >= limit) {
    rateBuckets.set(key, recent);
    const retryAfterSeconds = Math.ceil((RATE_WINDOW_MS - (now - recent[0])) / 1000);
    logger.warn("AI", "AI hız sınırı aşıldı", { key, limit });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  rateBuckets.set(key, recent);

  // Bellek şişmesin diye ara sıra eski kayıtları temizle
  if (rateBuckets.size > 5_000) {
    for (const [bucketKey, times] of rateBuckets) {
      if (times.every((time) => now - time >= RATE_WINDOW_MS)) rateBuckets.delete(bucketKey);
    }
  }
  return { allowed: true, retryAfterSeconds: 0 };
}
