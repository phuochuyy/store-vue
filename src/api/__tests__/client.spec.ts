import { describe, expect, it, vi } from 'vitest'
import { delay } from 'msw'
import { http, HttpResponse } from 'msw/http'
import { ApiError, request } from '@/api/client'
import { server } from '@/mocks/node'
import { apiUrl } from '@/__tests__/helpers'

describe('request', () => {
  it('resolves with the parsed JSON body', async () => {
    server.use(http.get(apiUrl('/status'), () => HttpResponse.json({ ok: true })))

    await expect(request('/status')).resolves.toEqual({ ok: true })
  })

  it('joins the base URL and path with exactly one slash', async () => {
    let url = ''
    server.use(
      http.get(apiUrl('/status'), ({ request }) => {
        url = new URL(request.url).pathname
        return HttpResponse.json({})
      }),
    )

    await request('status')
    expect(url).toBe('/api/status')
  })

  it('adds query params and leaves out null and undefined', async () => {
    let search = ''
    server.use(
      http.get(apiUrl('/items'), ({ request }) => {
        search = new URL(request.url).search
        return HttpResponse.json([])
      }),
    )

    await request('/items', { query: { q: 'a b', page: 2, on: true, x: null, y: undefined } })
    expect(search).toBe('?q=a+b&page=2&on=true')
  })

  it('sends a body as JSON and asks for JSON back', async () => {
    let received: { body: unknown; type: string | null; accept: string | null } | undefined
    server.use(
      http.post(apiUrl('/items'), async ({ request }) => {
        received = {
          body: await request.json(),
          type: request.headers.get('Content-Type'),
          accept: request.headers.get('Accept'),
        }
        return new HttpResponse(null, { status: 204 })
      }),
    )

    await expect(
      request('/items', { method: 'POST', body: { name: 'x' } }),
    ).resolves.toBeUndefined()
    expect(received).toEqual({
      body: { name: 'x' },
      type: 'application/json',
      accept: 'application/json',
    })
  })

  it('returns text for non-JSON responses', async () => {
    server.use(http.get(apiUrl('/hello'), () => HttpResponse.text('hi')))

    await expect(request('/hello')).resolves.toBe('hi')
  })

  it('rejects with ApiError carrying status and body', async () => {
    server.use(
      http.get(apiUrl('/missing'), () =>
        HttpResponse.json({ message: 'Not here' }, { status: 404 }),
      ),
    )

    const error = await request('/missing').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, body: { message: 'Not here' } })
  })

  it("passes the caller's abort signal to fetch, combined with the timeout", async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    server.use(http.get(apiUrl('/status'), () => HttpResponse.json({})))
    const controller = new AbortController()

    await request('/status', { signal: controller.signal })
    const signal = fetchSpy.mock.calls[0]![1]!.signal!
    expect(signal.aborted).toBe(false)

    controller.abort()
    expect(signal.aborted).toBe(true)
  })

  it('rejects when the caller has already cancelled', async () => {
    server.use(http.get(apiUrl('/status'), () => HttpResponse.json({})))

    await expect(request('/status', { signal: AbortSignal.abort() })).rejects.toMatchObject({
      name: 'AbortError',
    })
  })

  it('aborts after the timeout', async () => {
    vi.spyOn(AbortSignal, 'timeout').mockImplementation(() =>
      AbortSignal.abort(new DOMException('Timed out', 'TimeoutError')),
    )
    server.use(
      http.get(apiUrl('/slow'), async () => {
        await delay(50)
        return HttpResponse.json({})
      }),
    )

    await expect(request('/slow', { timeout: 5 })).rejects.toMatchObject({ name: 'TimeoutError' })
    expect(AbortSignal.timeout).toHaveBeenCalledWith(5)
  })
})
