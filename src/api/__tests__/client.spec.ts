import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import apiClient, { request, TOKEN_STORAGE_KEY } from '@/api/client'

function okAdapter(data: unknown) {
  return vi.fn<AxiosAdapter>(async (config) => ({
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: config as InternalAxiosRequestConfig,
  }))
}

function failingAdapter(status: number) {
  return vi.fn<AxiosAdapter>(async (config) => {
    const cfg = config as InternalAxiosRequestConfig
    throw new AxiosError(`Request failed with status code ${status}`, 'ERR_BAD_RESPONSE', cfg, null, {
      data: {},
      status,
      statusText: 'Error',
      headers: {},
      config: cfg,
    })
  })
}

describe('apiClient', () => {
  const originalAdapter = apiClient.defaults.adapter

  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter
  })

  it('uses a 10s timeout and JSON content type', () => {
    expect(apiClient.defaults.timeout).toBe(10000)
    expect(apiClient.defaults.headers['Content-Type']).toBe('application/json')
  })

  it('adds a Bearer token from localStorage', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'abc123')
    const adapter = okAdapter({})
    apiClient.defaults.adapter = adapter

    await apiClient.get('/me')

    expect(adapter.mock.calls[0]![0].headers.Authorization).toBe('Bearer abc123')
  })

  it('sends no Authorization header without a token', async () => {
    const adapter = okAdapter({})
    apiClient.defaults.adapter = adapter

    await apiClient.get('/products')

    expect(adapter.mock.calls[0]![0].headers.Authorization).toBeUndefined()
  })

  it('returns the full response, matching axios types', async () => {
    apiClient.defaults.adapter = okAdapter({ ok: true })

    const response = await apiClient.get<{ ok: boolean }>('/status')

    expect(response.status).toBe(200)
    expect(response.data).toEqual({ ok: true })
  })

  it('request() resolves with just the body', async () => {
    apiClient.defaults.adapter = okAdapter([1, 2, 3])

    const body = await request<number[]>({ url: '/numbers' })

    expect(body).toEqual([1, 2, 3])
  })

  it('clears the stored token on 401', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'expired')
    apiClient.defaults.adapter = failingAdapter(401)

    await expect(apiClient.get('/me')).rejects.toBeInstanceOf(AxiosError)
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull()
  })

  it.each([403, 404, 500])('keeps the token and rejects on HTTP %i', async (status) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'valid')
    apiClient.defaults.adapter = failingAdapter(status)

    const error = await apiClient.get('/products').catch((e: unknown) => e)

    expect((error as AxiosError).response?.status).toBe(status)
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('valid')
  })
})
