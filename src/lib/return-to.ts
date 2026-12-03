const LIST_PATHS = new Set(["/income", "/expenses", "/properties"]);

/** 一覧の現在のフィルター状態を戻り先 URL にする */
export function buildReturnToPath(
  pathname: string,
  searchParams: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value) {
      params.set(key, value);
    }
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/** オープンリダイレクトを防ぎつつ、許可した一覧 URL だけ受け入れる */
export function safeReturnTo(
  value: string | undefined | null,
  fallback: string,
): string {
  if (!value) {
    return fallback;
  }
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  if (trimmed.includes("\\")) {
    return fallback;
  }

  const qIndex = trimmed.indexOf("?");
  const path = qIndex === -1 ? trimmed : trimmed.slice(0, qIndex);
  if (!LIST_PATHS.has(path)) {
    return fallback;
  }

  if (qIndex !== -1) {
    const query = trimmed.slice(qIndex + 1);
    try {
      const parsed = new URLSearchParams(query);
      for (const key of parsed.keys()) {
        if (!/^[a-zA-Z0-9_-]+$/.test(key)) {
          return fallback;
        }
      }
    } catch {
      return fallback;
    }
  }

  return trimmed;
}

export function returnToFromForm(formData: FormData, fallback: string): string {
  return safeReturnTo(String(formData.get("returnTo") ?? ""), fallback);
}

export function editHrefWithReturn(editPath: string, returnTo: string): string {
  return `${editPath}?returnTo=${encodeURIComponent(returnTo)}`;
}

export function newHrefWithReturn(newPath: string, returnTo: string): string {
  return `${newPath}?returnTo=${encodeURIComponent(returnTo)}`;
}