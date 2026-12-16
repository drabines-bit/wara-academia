'use client'

import { useState, useTransition } from 'react'
import { DataTransferBoth, Search } from 'iconoir-react'
import { adminCheckEmailInOdoo, adminTestOdooConnection } from '@/app/actions/admin'
import { Alert } from '@/components/wara/Alert'
import { Button } from '@/components/wara/Button'
import { FormSection, InputField } from '@/components/wara/FormField'

type ConnState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; uid: number; contactsTotal: number; authMs: number; queryMs: number; usedCachedAuth: boolean }
  | { status: 'error'; error: string }

type EmailState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; email: string; found: boolean; ms: number }
  | { status: 'error'; error: string }

const ms = (n: number) => `${n.toLocaleString('es-AR')} ms`

export function OdooDiagnostics() {
  const [conn, setConn] = useState<ConnState>({ status: 'idle' })
  const [email, setEmail] = useState('')
  const [emailResult, setEmailResult] = useState<EmailState>({ status: 'idle' })
  const [, startTransition] = useTransition()

  function runConnectionTest() {
    setConn({ status: 'loading' })
    startTransition(async () => {
      const res = await adminTestOdooConnection()
      setConn(res.ok ? { status: 'ok', ...res } : { status: 'error', error: res.error })
    })
  }

  function runEmailCheck(e: React.FormEvent) {
    e.preventDefault()
    const value = email.trim()
    if (!value) return
    setEmailResult({ status: 'loading' })
    startTransition(async () => {
      const res = await adminCheckEmailInOdoo(value)
      setEmailResult(
        res.ok ? { status: 'ok', email: value, found: res.found, ms: res.ms } : { status: 'error', error: res.error }
      )
    })
  }

  return (
    <div className="page-body aw-form-body">
      <FormSection
        title="Conexión"
        description="Verifica la autenticación y el permiso de lectura sobre los contactos."
        aside={
          <div className="flex flex-col gap-4">
            <div>
              <Button
                variant="outlined"
                height={44}
                onClick={runConnectionTest}
                busy={conn.status === 'loading'}
                icon={<DataTransferBoth width={20} height={20} />}
              >
                {conn.status === 'loading' ? 'Probando…' : 'Probar conexión'}
              </Button>
            </div>
            <div aria-live="polite">
              {conn.status === 'ok' && (
                <Alert tone="success" title={`Conexión correcta · usuario ${conn.uid}`}>
                  {conn.contactsTotal.toLocaleString('es-AR')} contactos visibles · autenticación {ms(conn.authMs)}
                  {conn.usedCachedAuth ? ' (sesión reutilizada)' : ''} · consulta {ms(conn.queryMs)}.
                </Alert>
              )}
              {conn.status === 'error' && (
                <Alert tone="danger" title="No pudimos conectar con Odoo">
                  {conn.error}
                </Alert>
              )}
            </div>
          </div>
        }
      >
        {null}
      </FormSection>

      <FormSection
        title="Verificar un email"
        description="El mismo chequeo que corre cuando alguien se registra: si el email figura en Odoo, el acceso se aprueba solo."
        aside={
          <div aria-live="polite">
            {emailResult.status === 'ok' &&
              (emailResult.found ? (
                <Alert tone="success" title="Figura en Odoo">
                  {emailResult.email} se aprobaría automáticamente al registrarse. Consulta en {ms(emailResult.ms)}.
                </Alert>
              ) : (
                <Alert tone="info" title="No figura en Odoo">
                  {emailResult.email} quedaría pendiente de aprobación manual. Consulta en {ms(emailResult.ms)}.
                </Alert>
              ))}
            {emailResult.status === 'error' && (
              <Alert tone="danger" title="No se pudo verificar">
                {emailResult.error}
              </Alert>
            )}
          </div>
        }
      >
        <form onSubmit={runEmailCheck} className="aw-inline-form" style={{ gridColumn: '1 / -1' }}>
          <InputField
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alumno@empresa.com.ar"
            autoComplete="off"
          />
          <Button type="submit" height={44} busy={emailResult.status === 'loading'} disabled={!email.trim()} icon={<Search width={20} height={20} />}>
            {emailResult.status === 'loading' ? 'Verificando…' : 'Verificar email'}
          </Button>
        </form>
      </FormSection>
    </div>
  )
}
