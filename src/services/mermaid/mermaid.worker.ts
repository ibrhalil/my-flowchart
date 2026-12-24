/**
 * Çizim worker'ı: Mermaid 13'ün DOM'suz çekirdeği burada, arayüzü kilitlemeden çalışır.
 * İşler geliş sırasında tek tek işlenir; aralarında `await` olduğundan iç içe girmesinler diye
 * bir kuyrukla sıralanır.
 */
import { createEngine } from './engine'
import type { MermaidWorkerRequest, MermaidWorkerResponse, RenderErrorInfo } from './types'

const engine = createEngine()
const scope = self as unknown as {
  postMessage(data: unknown): void
  onmessage: ((event: MessageEvent<MermaidWorkerRequest>) => void) | null
}

function toErrorInfo(err: unknown): RenderErrorInfo {
  if (err instanceof Error) {
    const code = (err as unknown as { code?: unknown }).code
    return typeof code === 'string' ? { message: err.message, code } : { message: err.message }
  }
  return { message: typeof err === 'string' ? err : 'Unknown render error.' }
}

let queue: Promise<void> = Promise.resolve()

scope.onmessage = (event) => {
  const { id, ...job } = event.data
  queue = queue.then(async () => {
    try {
      const result =
        job.type === 'parse'
          ? await engine.parse(job.code)
          : job.type === 'tree'
            ? await engine.syntaxTree(job.request)
            : await engine.render(job.request)
      const response: MermaidWorkerResponse = { id, ok: true, result }
      scope.postMessage(response)
    } catch (err) {
      const response: MermaidWorkerResponse = { id, ok: false, error: toErrorInfo(err) }
      scope.postMessage(response)
    }
  })
}
