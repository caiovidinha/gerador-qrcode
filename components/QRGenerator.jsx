'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'

const QR_SIZE = 320

const COLORS = {
  vermelho: { main: '#9c0004', dark: '#7a0003', label: 'Vermelho', logo: '/img/fibra-vermelho.png', bg: '#ffffff', swatch: '#9c0004' },
  preto:    { main: '#111111', dark: '#000000', label: 'Preto',    logo: '/img/fibra.png',          bg: '#ffffff', swatch: '#111111' },
  branco:   { main: '#ffffff', dark: '#e5e5e5', label: 'Branco',   logo: '/img/fibra-branco.png',   bg: '#1a1a1a', swatch: '#ffffff' },
}

function buildOptions(color) {
  return {
    width: QR_SIZE,
    height: QR_SIZE,
    type: 'svg',
    image: color.logo,
    dotsOptions: {
      color: color.main,
      type: 'rounded',
    },
    backgroundOptions: {
      color: color.bg,
    },
    imageOptions: {
      crossOrigin: 'anonymous',
      margin: 6,
      imageSize: 0.28,
    },
    cornersSquareOptions: {
      type: 'extra-rounded',
      color: color.main,
    },
    cornersDotOptions: {
      type: 'dot',
      color: color.dark,
    },
    qrOptions: {
      errorCorrectionLevel: 'H',
    },
  }
}

function DownloadIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  )
}

export default function QRGenerator() {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [generated, setGenerated] = useState(false)
  const [ready, setReady] = useState(false)
  const [downloading, setDownloading] = useState(null)
  const [colorKey, setColorKey] = useState('vermelho')

  const qrRef = useRef(null)
  const qrInstance = useRef(null)
  const currentUrl = useRef('')

  // Load qr-code-styling client-side only
  useEffect(() => {
    import('qr-code-styling').then((mod) => {
      const QRCodeStyling = mod.default
      qrInstance.current = new QRCodeStyling({
        ...buildOptions(COLORS[colorKey]),
        data: 'https://predialnet.com.br',
      })
      if (qrRef.current) {
        qrInstance.current.append(qrRef.current)
        setReady(true)
      }
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Update color whenever it changes
  useEffect(() => {
    if (!qrInstance.current) return
    qrInstance.current.update({
      ...buildOptions(COLORS[colorKey]),
      data: currentUrl.current || 'https://predialnet.com.br',
    })
  }, [colorKey])

  function handleGenerate() {
    const trimmed = url.trim()
    if (!trimmed) {
      setError('Informe uma URL.')
      return
    }
    try {
      new URL(trimmed)
    } catch {
      setError('URL inválida. Inclua o protocolo, ex: https://exemplo.com')
      return
    }
    setError('')
    currentUrl.current = trimmed
    qrInstance.current?.update({
      ...buildOptions(COLORS[colorKey]),
      data: trimmed,
    })
    setGenerated(true)
  }

  async function handleDownload(format) {
    if (!qrInstance.current) return
    setDownloading(format)
    try {
      await qrInstance.current.download({
        name: 'qrcode-predialnet',
        extension: format,
      })
    } finally {
      setDownloading(null)
    }
  }

  const activeColor = COLORS[colorKey]

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col items-center justify-center p-3 sm:p-6">

      {/* Header */}
      <div className="flex flex-col items-center gap-2 mb-8">
        <Image
          src="/img/logo.webp"
          alt="Predialnet"
          width={160}
          height={40}
          className="object-contain"
          priority
        />
        <p className="text-sm text-gray-500 tracking-wide">Gerador de QR Code</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-white shadow-lg border border-gray-200 p-4 sm:p-8">

        {/* Input */}
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="url-input" className="block text-sm font-medium text-gray-700 mb-1.5">
              URL de destino
            </label>
            <input
              id="url-input"
              type="url"
              value={url}
              onChange={(e) => { setUrl(e.target.value); setError('') }}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              placeholder="https://predialnet.com.br"
              className="w-full bg-white border border-gray-300 px-3.5 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent transition"
              style={{ '--tw-ring-color': activeColor.main }}
            />
          </div>

          {/* Color picker */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-1.5">Cor do QR Code</p>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(COLORS).map(([key, c]) => (
                <button
                  key={key}
                  onClick={() => setColorKey(key)}
                  className="flex items-center justify-center gap-1.5 border px-2 py-2 text-xs sm:text-sm font-medium transition cursor-pointer whitespace-nowrap w-full"
                  style={{
                    borderColor: colorKey === key ? (key === 'branco' ? '#9c0004' : c.main) : '#d1d5db',
                    color: colorKey === key ? (key === 'branco' ? '#374151' : c.main) : '#374151',
                    backgroundColor: colorKey === key ? (key === 'branco' ? '#f5f5f5' : `${c.main}10`) : '#ffffff',
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full flex-shrink-0 border border-gray-300"
                    style={{ backgroundColor: c.swatch }}
                  />
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">
              {error}
            </p>
          )}

          <button
            onClick={handleGenerate}
            className="w-full cursor-pointer font-semibold py-2.5 transition border"
            style={{
              backgroundColor: activeColor.main,
              color: colorKey === 'branco' ? '#111111' : '#ffffff',
              borderColor: colorKey === 'branco' ? '#d1d5db' : activeColor.main,
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = activeColor.dark}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = activeColor.main}
          >
            Gerar QR Code
          </button>
        </div>

        {/* QR Preview */}
        <div className="mt-8 flex flex-col items-center gap-6">
          <div
            className="border border-gray-200 p-3 w-full max-w-[320px]"
            style={{ lineHeight: 0, opacity: ready ? 1 : 0, transition: 'opacity 0.3s', backgroundColor: activeColor.bg }}
          >
            <div ref={qrRef} className="qr-container" />
          </div>

          {/* Download buttons */}
          {generated && ready && (
            <div className="flex gap-3 w-full">
              {[
                { label: 'SVG', ext: 'svg' },
                { label: 'PNG', ext: 'png' },
                { label: 'JPG', ext: 'jpeg' },
              ].map(({ label, ext }) => (
                <button
                  key={ext}
                  onClick={() => handleDownload(ext)}
                  disabled={!!downloading}
                  className="flex items-center justify-center gap-1.5 flex-1 bg-white border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-gray-700 font-medium py-2 text-sm transition"
                  onMouseEnter={e => { e.currentTarget.style.borderColor = colorKey === 'branco' ? '#9c0004' : activeColor.main; e.currentTarget.style.color = colorKey === 'branco' ? '#9c0004' : activeColor.main }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.color = '#374151' }}
                >
                  {downloading === ext
                    ? <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    : <><DownloadIcon />{label}</>}
                </button>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Footer */}
      <p className="mt-8 text-xs text-gray-400">
        © {new Date().getFullYear()} Predialnet — Uso interno
      </p>

    </div>
  )
}
