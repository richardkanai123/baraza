/**
 * POSTs a JSON body to a text-stream endpoint (result.toTextStreamResponse())
 * and invokes `onDelta` with the accumulated text as chunks arrive.
 * Resolves with the full text once the stream ends. Throws on non-OK status.
 */
export async function streamTextRequest(
  url: string,
  body: unknown,
  onDelta: (fullText: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok || !res.body) {
    throw new Error(`Request to ${url} failed with status ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    full += decoder.decode(value, { stream: true });
    onDelta(full);
  }

  full += decoder.decode();
  onDelta(full);
  return full;
}
