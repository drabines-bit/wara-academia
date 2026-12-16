'use client'

import { useState, useTransition, type ReactNode } from 'react'
import Link from 'next/link'
import { CloudUpload, Xmark } from 'iconoir-react'
import {
  findExistingDriveIds,
  bulkCreateContents,
  scanDriveFolder,
  type BulkImportResult,
} from '@/app/actions/admin'
import { Alert } from '@/components/wara/Alert'
import { Button, buttonLook } from '@/components/wara/Button'
import { FormSection, SelectField, InputField, TextareaField } from '@/components/wara/FormField'
import { St } from '@/components/wara/List'
import { Steps } from '@/components/wara/Steps'
import type { ComplexityLevel, ContentType, Product } from '@/types/database'

const COMPLEXITY = [
  { value: 'basico', label: 'Básico' },
  { value: 'intermedio', label: 'Intermedio' },
  { value: 'avanzado', label: 'Avanzado' },
] as const

const TYPES = [
  { value: 'video', label: 'Video' },
  { value: 'pdf', label: 'PDF' },
  { value: 'audio', label: 'Audio' },
  { value: 'otro', label: 'Otro (descargable)' },
] as const

const STEPS = [
  { title: 'Origen', description: 'Links o carpeta de Drive' },
  { title: 'Revisión', description: 'Títulos, formato y nivel' },
  { title: 'Resultado' },
]

const plural = (n: number, one: string, many: string) => `${n.toLocaleString('es-AR')} ${n === 1 ? one : many}`

/** Pie fijo del asistente (WARA.md §11): mensaje de validación + Volver / Continuar */
function WizardFoot({ message, tone, back, next }: { message: string; tone: 'ok' | 'warn'; back: ReactNode; next: ReactNode }) {
  return (
    <div className="savebar aw-savebar" role="region" aria-label="Acciones del asistente">
      <div className="savebar-status" aria-live="polite">
        <i aria-hidden="true" style={{ background: tone === 'ok' ? 'var(--color-success)' : 'var(--color-warning)' }} />
        <span className="body-md">{message}</span>
      </div>
      <div className="savebar-row aw-savebar-row">
        <div className="aw-savebar-danger" />
        <div className="page-actions">
          {back}
          {next}
        </div>
      </div>
    </div>
  )
}

/** Select compacto dentro de una celda de la tabla de revisión */
function CellSelect<V extends string>({
  label,
  value,
  onChange,
  options,
  disabled,
}: {
  label: string
  value: V
  onChange: (v: V) => void
  options: readonly { value: V; label: string }[]
  disabled?: boolean
}) {
  return (
    <select
      className="input-field input-outlined aw-cell-input"
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as V)}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

type ParsedRow = {
  key: number
  title: string
  description: string
  complexity: ComplexityLevel
  type: ContentType
  driveFileId: string
  rawLine: string
  problem: 'duplicado' | 'invalido' | null
}

/** Extrae el ID de archivo de las distintas formas de URL de Drive, o de un ID pelado */
function extractDriveId(raw: string): string | null {
  const s = raw.trim()
  if (!s) return null
  if (/\/drive\/folders\//.test(s)) return null // carpeta, no archivo
  const fileMatch = s.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)
  if (fileMatch) return fileMatch[1]
  const idParam = s.match(/[?&]id=([a-zA-Z0-9_-]+)/)
  if (idParam) return idParam[1]
  if (/^[a-zA-Z0-9_-]{20,}$/.test(s)) return s // ID pelado
  return null
}

/** Normaliza nivel escrito a mano ("Básico", "basico", "INTERMEDIO"…) */
function parseComplexity(raw: string | undefined, fallback: ComplexityLevel): ComplexityLevel {
  const s = (raw ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
  if (s.startsWith('bas')) return 'basico'
  if (s.startsWith('inter')) return 'intermedio'
  if (s.startsWith('avan')) return 'avanzado'
  return fallback
}

function parseType(raw: string | undefined, fallback: ContentType): ContentType {
  const s = (raw ?? '').toLowerCase().trim()
  if (s.startsWith('vid')) return 'video'
  if (s === 'pdf') return 'pdf'
  if (s.startsWith('aud')) return 'audio'
  if (s) return 'otro'
  return fallback
}

export function BulkImportForm({
  products,
  driveApiEnabled,
  initialProductId,
}: {
  products: Pick<Product, 'id' | 'name'>[]
  driveApiEnabled: boolean
  initialProductId?: string
}) {
  const [step, setStep] = useState<'paste' | 'preview' | 'done'>('paste')
  const [mode, setMode] = useState<'links' | 'folder'>('links')
  const [productId, setProductId] = useState(initialProductId ?? '')
  const [defaultLevel, setDefaultLevel] = useState<ComplexityLevel>('basico')
  const [defaultType, setDefaultType] = useState<ContentType>('video')
  const [rawText, setRawText] = useState('')
  const [folderUrl, setFolderUrl] = useState('')
  const [subfolders, setSubfolders] = useState<string[]>([])
  const [rows, setRows] = useState<ParsedRow[]>([])
  const [invalidLines, setInvalidLines] = useState<string[]>([])
  const [result, setResult] = useState<BulkImportResult | null>(null)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function analyze() {
    setError('')
    if (!productId) { setError('Elegí el curso de destino.'); return }

    const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean)
    if (lines.length === 0) { setError('Pegá al menos un link de Google Drive.'); return }
    if (lines.length > 200) { setError('Máximo 200 líneas por importación.'); return }

    const parsed: ParsedRow[] = []
    const bad: string[] = []
    const seen = new Set<string>()

    lines.forEach((line, i) => {
      // Con tabs (pegado desde Excel/Sheets): Título ⇥ Link ⇥ Nivel ⇥ Tipo ⇥ Descripción
      const cols = line.includes('\t') ? line.split('\t').map((c) => c.trim()) : null
      const linkRaw = cols ? cols[1] ?? '' : line
      const driveFileId = extractDriveId(linkRaw)

      if (!driveFileId) { bad.push(line); return }

      const isDupInBatch = seen.has(driveFileId)
      seen.add(driveFileId)

      parsed.push({
        key: i,
        title: cols?.[0] ?? '',
        description: cols?.[4] ?? '',
        complexity: parseComplexity(cols?.[2], defaultLevel),
        type: parseType(cols?.[3], defaultType),
        driveFileId,
        rawLine: line,
        problem: isDupInBatch ? 'duplicado' : null,
      })
    })

    if (parsed.length === 0) {
      setInvalidLines(bad)
      setError('Ninguna línea contiene un link o ID de Drive válido.')
      return
    }

    startTransition(async () => {
      const existing = await findExistingDriveIds(parsed.map((r) => r.driveFileId))
      const existingSet = new Set(existing)
      setRows(
        parsed.map((r) => ({
          ...r,
          problem: r.problem ?? (existingSet.has(r.driveFileId) ? 'duplicado' : null),
        }))
      )
      setInvalidLines(bad)
      setStep('preview')
    })
  }

  function analyzeFolder() {
    setError('')
    if (!productId) { setError('Elegí el curso de destino.'); return }
    if (!folderUrl.trim()) { setError('Pegá la URL de la carpeta de Drive.'); return }

    startTransition(async () => {
      const scan = await scanDriveFolder(folderUrl)
      if (scan.error) { setError(scan.error); return }

      const existing = await findExistingDriveIds(scan.files.map((f) => f.driveFileId))
      const existingSet = new Set(existing)

      setRows(
        scan.files.map((f, i) => ({
          key: i,
          title: f.suggestedTitle,
          description: '',
          complexity: defaultLevel,
          type: f.type,
          driveFileId: f.driveFileId,
          rawLine: f.fileName,
          problem: existingSet.has(f.driveFileId) ? ('duplicado' as const) : null,
        }))
      )
      setSubfolders(scan.subfolders)
      setInvalidLines([])
      setStep('preview')
    })
  }

  function updateRow(key: number, patch: Partial<ParsedRow>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))
  }

  function removeRow(key: number) {
    setRows((rs) => rs.filter((r) => r.key !== key))
  }

  const importable = rows.filter((r) => !r.problem)
  const missingTitles = importable.filter((r) => !r.title.trim()).length
  const duplicates = rows.filter((r) => r.problem === 'duplicado')

  function doImport() {
    setError('')
    startTransition(async () => {
      const res = await bulkCreateContents(
        productId,
        importable.map((r) => ({
          title: r.title,
          description: r.description || null,
          complexity: r.complexity,
          type: r.type,
          drive_file_id: r.driveFileId,
        }))
      )
      if (res.error) { setError(res.error); return }
      setResult(res)
      setStep('done')
    })
  }

  function reset() {
    setStep('paste')
    setRawText('')
    setFolderUrl('')
    setSubfolders([])
    setRows([])
    setInvalidLines([])
    setResult(null)
    setError('')
  }

  const cancelLook = buttonLook({ variant: 'outlined', color: 'neutral', height: 48 })
  const stepIndex = step === 'paste' ? 0 : step === 'preview' ? 1 : 2
  const productName = products.find((p) => p.id === productId)?.name

  // ── Paso 3: resultado ────────────────────────────────────────────────────────
  if (step === 'done' && result) {
    const listLook = buttonLook({ variant: 'fill', height: 44 })
    return (
      <div className="page-body aw-form-body">
        <Steps steps={STEPS} current={2} />
        <Alert tone="success" title={`${plural(result.created, 'contenido importado', 'contenidos importados')}`}>
          {productName ? `Ya están en ${productName}. ` : ''}
          {result.skipped.length > 0 ? `${plural(result.skipped.length, 'fila se omitió', 'filas se omitieron')}: el detalle está abajo.` : 'No se omitió ninguna fila.'}
        </Alert>

        {result.skipped.length > 0 && (
          <div className="tb-wrap" role="region" aria-label="Filas omitidas" tabIndex={0}>
            <table className="tb">
              <caption className="sr-only">Filas que no se importaron y el motivo</caption>
              <thead>
                <tr>
                  <th scope="col">Título</th>
                  <th scope="col">Motivo</th>
                </tr>
              </thead>
              <tbody>
                {result.skipped.map((s, i) => (
                  <tr key={i}>
                    <th scope="row" className="row-h aw-cell-main">
                      {s.title}
                    </th>
                    <td>
                      <St tone="warn">{s.reason}</St>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Link
            href={productId ? `/admin/contenidos?producto=${productId}` : '/admin/contenidos'}
            className={listLook.className}
            style={listLook.style}
          >
            <span>Ver contenidos</span>
          </Link>
          <Button variant="outlined" height={44} onClick={reset}>
            Importar más
          </Button>
        </div>
      </div>
    )
  }

  // ── Paso 2: revisión editable ────────────────────────────────────────────────
  if (step === 'preview') {
    const message =
      importable.length === 0
        ? 'No hay filas para importar: todas están duplicadas o las quitaste.'
        : missingTitles > 0
          ? `Completá el título de ${missingTitles === 1 ? 'la fila marcada' : `las ${missingTitles} filas marcadas`} para importar.`
          : `${plural(importable.length, 'contenido listo', 'contenidos listos')} para importar${productName ? ` en ${productName}` : ''}.`
    return (
      <>
        <div className="page-body aw-form-body is-wide">
          <Steps steps={STEPS} current={1} />

          <div className="flex flex-wrap items-center gap-2" aria-live="polite">
            <St tone="ok">{plural(importable.length, 'para importar', 'para importar')}</St>
            {duplicates.length > 0 && <St tone="warn">{plural(duplicates.length, 'duplicado: se omite', 'duplicados: se omiten')}</St>}
            {invalidLines.length > 0 && <St tone="danger">{plural(invalidLines.length, 'línea sin link válido', 'líneas sin link válido')}</St>}
          </div>

          {subfolders.length > 0 && (
            <Alert tone="info" title="Hay subcarpetas sin escanear">
              {subfolders.join(', ')}. Si tienen contenido, escanealas por separado.
            </Alert>
          )}
          {error && (
            <Alert tone="danger" title="No se importó" role="alert">
              {error}
            </Alert>
          )}

          <div className="tb-wrap" role="region" aria-label="Contenidos a importar" tabIndex={0}>
            <table className="tb">
              <caption className="sr-only">Contenidos detectados; editá el título, el formato y el nivel antes de importar</caption>
              <thead>
                <tr>
                  <th scope="col">Título</th>
                  <th scope="col">Formato</th>
                  <th scope="col">Nivel</th>
                  <th scope="col">Estado</th>
                  <th scope="col" className="col-actions">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const missing = !row.problem && !row.title.trim()
                  const name = row.title.trim() || `fila ${i + 1}`
                  return (
                    <tr key={row.key} className={row.problem ? 'is-disabled' : missing ? 'is-invalid' : undefined}>
                      <td style={{ minWidth: 280 }}>
                        <input
                          type="text"
                          className={`input-field input-outlined aw-cell-input${missing ? ' is-invalid' : ''}`}
                          aria-label={`Título de la fila ${i + 1}`}
                          aria-invalid={missing || undefined}
                          value={row.title}
                          onChange={(e) => updateRow(row.key, { title: e.target.value })}
                          placeholder="Título del contenido"
                          disabled={!!row.problem}
                        />
                        <span className="sub font-mono" title={row.rawLine}>
                          {row.driveFileId}
                        </span>
                      </td>
                      <td>
                        <CellSelect
                          label={`Formato de ${name}`}
                          value={row.type}
                          onChange={(v) => updateRow(row.key, { type: v })}
                          options={TYPES}
                          disabled={!!row.problem}
                        />
                      </td>
                      <td>
                        <CellSelect
                          label={`Nivel de ${name}`}
                          value={row.complexity}
                          onChange={(v) => updateRow(row.key, { complexity: v })}
                          options={COMPLEXITY}
                          disabled={!!row.problem}
                        />
                      </td>
                      <td>
                        {row.problem === 'duplicado' ? (
                          <St tone="warn">Ya existe</St>
                        ) : missing ? (
                          <St tone="danger">Falta título</St>
                        ) : (
                          <St tone="ok">Lista</St>
                        )}
                      </td>
                      <td className="col-actions">
                        <div className="row-act">
                          <button
                            type="button"
                            className="ms-icon-btn"
                            aria-label={`Quitar ${name} de la importación`}
                            title="Quitar de la importación"
                            onClick={() => removeRow(row.key)}
                          >
                            <Xmark width={16} height={16} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {invalidLines.length > 0 && (
            <Alert tone="danger" title="Líneas sin link de Drive válido (no se importan)">
              <span className="flex flex-col gap-0.5">
                {invalidLines.map((l, i) => (
                  <span key={i} className="block truncate font-mono text-[11px]">
                    {l}
                  </span>
                ))}
              </span>
            </Alert>
          )}
        </div>

        <WizardFoot
          message={message}
          tone={importable.length > 0 && missingTitles === 0 ? 'ok' : 'warn'}
          back={
            <Button variant="outlined" color="neutral" height={48} onClick={() => setStep('paste')} disabled={isPending}>
              Volver
            </Button>
          }
          next={
            <Button
              height={48}
              busy={isPending}
              onClick={doImport}
              aria-disabled={importable.length === 0 || missingTitles > 0 || undefined}
              disabled={importable.length === 0 || missingTitles > 0}
              icon={<CloudUpload width={20} height={20} />}
            >
              {isPending ? 'Importando…' : `Importar ${plural(importable.length, 'contenido', 'contenidos')}`}
            </Button>
          }
        />
      </>
    )
  }

  // ── Paso 1: origen ───────────────────────────────────────────────────────────
  const canContinue = Boolean(productId) && (mode === 'links' ? Boolean(rawText.trim()) : driveApiEnabled && Boolean(folderUrl.trim()))
  const pasteMessage = !productId
    ? 'Elegí el curso de destino.'
    : mode === 'links'
      ? rawText.trim()
        ? `${plural(rawText.split('\n').filter((l) => l.trim()).length, 'línea pegada', 'líneas pegadas')}. Revisás cada fila en el paso siguiente.`
        : 'Pegá al menos un link de Google Drive.'
      : !driveApiEnabled
        ? 'El escaneo de carpetas no está configurado: usá «Pegar links».'
        : folderUrl.trim()
          ? 'Revisás los archivos detectados en el paso siguiente.'
          : 'Pegá el link de la carpeta de Google Drive.'

  return (
    <>
      <div className="page-body aw-form-body">
        <Steps steps={STEPS} current={stepIndex} />
        {error && (
          <Alert tone="danger" title="No pudimos analizar el origen" role="alert">
            {error}
          </Alert>
        )}

        <FormSection title="Destino">
          <SelectField
            label="Curso"
            required
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            options={[{ value: '', label: 'Elegí un curso' }, ...products.map((p) => ({ value: p.id, label: p.name }))]}
          />
          <SelectField
            label="Nivel por defecto"
            value={defaultLevel}
            onChange={(e) => setDefaultLevel(e.target.value as ComplexityLevel)}
            options={[...COMPLEXITY]}
            help="Se aplica a las filas que no lo indican."
          />
        </FormSection>

        <FormSection title="Origen">
          <div className="fb-field is-wide">
            <span className="fb-label" id="import-mode">
              Desde dónde
            </span>
            <div className="fb-seg aw-seg" role="group" aria-labelledby="import-mode">
              {(
                [
                  { id: 'links', label: 'Pegar links' },
                  { id: 'folder', label: 'Carpeta de Drive' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={mode === m.id}
                  onClick={() => {
                    setMode(m.id)
                    setError('')
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {mode === 'links' ? (
            <>
              <SelectField
                label="Formato por defecto"
                value={defaultType}
                onChange={(e) => setDefaultType(e.target.value as ContentType)}
                options={[...TYPES]}
                help="Para las líneas que no lo indican."
              />
              <TextareaField
                label="Links de Google Drive"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                className="font-mono"
                minHeight={220}
                placeholder={
                  'Un link por línea:\nhttps://drive.google.com/file/d/ABC123…/view\n\nO filas copiadas de una planilla:\nTítulo ⇥ Link ⇥ Nivel ⇥ Formato ⇥ Descripción'
                }
                help="Acepta links, IDs sueltos o filas copiadas de Excel o Google Sheets (con tabulaciones). Hasta 200 líneas."
              />
            </>
          ) : driveApiEnabled ? (
            <InputField
              label="Link de la carpeta"
              type="url"
              wide
              value={folderUrl}
              onChange={(e) => setFolderUrl(e.target.value)}
              placeholder="https://drive.google.com/drive/folders/…"
              autoComplete="off"
              help="Compartida como «Cualquier persona con el enlace». El formato y el título salen del nombre de cada archivo."
            />
          ) : (
            <div style={{ gridColumn: '1 / -1' }}>
              <Alert tone="info" title="El escaneo de carpetas no está configurado">
                Necesita una API key de Google Cloud con la Drive API habilitada, en la variable de entorno{' '}
                <span className="font-mono">GOOGLE_DRIVE_API_KEY</span> (ver SETUP.md). Mientras tanto, usá «Pegar links».
              </Alert>
            </div>
          )}
        </FormSection>
      </div>

      <WizardFoot
        message={pasteMessage}
        tone={canContinue ? 'ok' : 'warn'}
        back={
          <Link href="/admin/contenidos" className={cancelLook.className} style={cancelLook.style}>
            <span>Cancelar</span>
          </Link>
        }
        next={
          <Button height={48} busy={isPending} onClick={mode === 'links' ? analyze : analyzeFolder} disabled={!canContinue}>
            {isPending ? 'Analizando…' : mode === 'links' ? 'Analizar links' : 'Escanear carpeta'}
          </Button>
        }
      />
    </>
  )
}
