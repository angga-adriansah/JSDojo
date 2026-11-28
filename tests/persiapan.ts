/// <reference types="vitest" />
import '@testing-library/dom'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Tanpa ini, DOM dari tes sebelumnya menumpuk dan query bisa menemukan
// elemen ganda. `globals: true` tidak dipakai, jadi cleanup didaftarkan manual.
afterEach(() => {
  cleanup()
})

// jsdom tidak menyediakan PointerEvent. Tanpa polyfill ini,
// `fireEvent.pointerMove(...)` tidak membawa clientX/clientY sehingga uji
// parallax lolos secara palsu (selalu 0) atau gagal tanpa sebab jelas.
if (typeof window !== 'undefined' && typeof window.PointerEvent !== 'function') {
  class PointerEventPolyfill extends window.MouseEvent {
    pointerId: number
    pointerType: string
    isPrimary: boolean

    constructor(tipe: string, param: PointerEventInit = {}) {
      super(tipe, param)
      this.pointerId = param.pointerId ?? 1
      this.pointerType = param.pointerType ?? 'mouse'
      this.isPrimary = param.isPrimary ?? true
    }
  }

  // @ts-expect-error — memang mengisi API yang belum ada di jsdom
  window.PointerEvent = PointerEventPolyfill
}
