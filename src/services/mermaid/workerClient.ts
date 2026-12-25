/**
 * Çizim worker'ının ana iş parçacığındaki yüzü. Worker açılamazsa ya da çökerse `broken` olur
 * ve çağıran ana iş parçacığındaki motora döner.
 */
import type {
  MermaidWorkerCall,
  MermaidWorkerRequest,
  MermaidWorkerResponse,
  RenderErrorInfo,
} from './types'

/** Zaman aşımında worker sonlandırılır: takılmış bir çizim ana iş parçacığını asla kilitlemez. */
const CALL_TIMEOUT_MS = 30_000

export class MermaidRenderError extends Error {
  readonly code: string | undefined

  constructor(info: RenderErrorInfo) {
    super(info.message)
    this.name = 'MermaidRenderError'
    this.code = info.code
  }
}

export type WorkerFailure = 'unavailable' | 'crash' | 'timeout'

/**
 * Worker işi veremedi. Yalnız `timeout` değilse aynı iş ana iş parçacığında tekrar denenir:
 * zaman aşımına uğratan çizim orada da takılır ve arayüzü kilitlerdi.
 */
export class WorkerFailedError extends Error {
  readonly reason: WorkerFailure

  constructor(reason: WorkerFailure, message: string) {
    super(message)
    this.name = 'WorkerFailedError'
    this.reason = reason
  }
}

interface Pending {
  resolve: (value: unknown) => void
  reject: (err: Error) => void
  timer: ReturnType<typeof setTimeout>
}

export class MermaidWorkerClient {
  private worker: Worker | null = null
  private nextId = 1
  private readonly pending = new Map<number, Pending>()
  /** Worker bu ortamda çalışmıyor (açılamadı ya da çöktü): sonraki işler ana iş parçacığında. */
  broken = false
  /** Zaman aşımında sonlandırıldı; bir sonraki işte yeniden başlatılır. */
  stopped = false

  constructor() {
    if (typeof Worker !== 'undefined') {
      try {
        this.worker = new Worker(new URL('./mermaid.worker.ts', import.meta.url), { type: 'module' })
      } catch (err) {
        console.error('Mermaid render worker could not be started:', err)
      }
    }
    const worker = this.worker
    if (!worker) {
      this.broken = true
      return
    }
    worker.onmessage = (event: MessageEvent<MermaidWorkerResponse>) => this.onMessage(event.data)
    worker.onerror = (event) => {
      console.error('Mermaid render worker failed:', event.message)
      event.preventDefault()
      this.abort(new WorkerFailedError('crash', event.message || 'Render worker failed'))
      this.broken = true
    }
  }

  call(job: MermaidWorkerCall): Promise<unknown> {
    const worker = this.worker
    if (this.broken || this.stopped || !worker) {
      return Promise.reject(new WorkerFailedError('unavailable', 'Render worker is not available'))
    }
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.abort(new WorkerFailedError('timeout', 'Render worker timed out'))
        this.stopped = true
      }, CALL_TIMEOUT_MS)
      this.pending.set(id, { resolve, reject, timer })
      try {
        const request: MermaidWorkerRequest = { id, ...job }
        worker.postMessage(request)
      } catch (err) {
        clearTimeout(timer)
        this.pending.delete(id)
        reject(err instanceof Error ? err : new Error(String(err)))
      }
    })
  }

  /** Worker'ı kapatır (belleği bırakmak için); bekleyen iş olmamalıdır. */
  dispose(): void {
    this.abort(new WorkerFailedError('timeout', 'Render worker was closed'))
    this.stopped = true
  }

  private onMessage(response: MermaidWorkerResponse) {
    const pending = this.pending.get(response.id)
    if (!pending) return
    this.pending.delete(response.id)
    clearTimeout(pending.timer)
    if (response.ok) {
      pending.resolve(response.result)
    } else {
      pending.reject(new MermaidRenderError(response.error))
    }
  }

  /** Worker'ı sonlandırır ve bekleyen işleri `err` ile reddeder. */
  private abort(err: WorkerFailedError) {
    this.worker?.terminate()
    this.worker = null
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer)
      pending.reject(err)
    }
    this.pending.clear()
  }
}
