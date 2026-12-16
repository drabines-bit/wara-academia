'use client'

import { useActionState, useState, useTransition } from 'react'
import Link from 'next/link'
import { Whatsapp } from 'iconoir-react'
import { signIn, resendConfirmationEmail } from '@/app/actions/auth'
import { TextField } from '@/components/wara/TextField'
import { Button, buttonLook } from '@/components/wara/Button'
import { Alert } from '@/components/wara/Alert'
import { footerConfig } from '@/config/footer'

const SOPORTE_WHATSAPP_MENSAJE = 'Hola, tengo problemas para acceder a la Academia WARA GPS.'
const ERROR_EMAIL_SIN_CONFIRMAR = 'Confirmá tu email antes de ingresar.'

export function LoginForm({
  rechazado,
  passwordActualizado,
}: {
  rechazado?: boolean
  passwordActualizado?: boolean
}) {
  const [state, action, isPending] = useActionState(signIn, undefined)
  const [email, setEmail] = useState('')
  const [isResending, startResend] = useTransition()
  const [resendState, setResendState] = useState<{ ok: boolean; text: string } | null>(null)

  function handleResend() {
    setResendState(null)
    startResend(async () => {
      const result = await resendConfirmationEmail(email)
      setResendState(
        result.ok
          ? { ok: true, text: 'Te reenviamos el email de confirmación. Revisá tu bandeja de entrada.' }
          : { ok: false, text: result.error ?? 'No pudimos reenviar el email. Probá de nuevo en unos minutos.' }
      )
    })
  }

  // 'ink' (no 'neutral'): el gris #666 no llega a 4.5:1 sobre el fondo oscuro
  const whatsappLook = buttonLook({ variant: 'outlined', color: 'ink', size: 'l', height: 44, fullWidth: true })

  return (
    <form action={action} className="flex flex-col gap-5">
      {rechazado && (
        <Alert tone="danger" title="Tu solicitud de acceso no fue aprobada">
          Si creés que es un error, escribile al equipo WARA GPS.
        </Alert>
      )}
      {passwordActualizado && (
        <Alert tone="success" title="Contraseña actualizada">
          Ya podés ingresar con tu nueva contraseña.
        </Alert>
      )}

      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        placeholder="nombre@empresa.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <div className="flex flex-col gap-2">
        <TextField
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          revealable
        />
        <Link href="/olvide-contrasena" className="aw-link body-md self-end">
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      {state?.error && (
        <div className="flex flex-col gap-3">
          <Alert tone="danger" role="alert" title="No pudimos iniciar sesión">
            {state.error}
          </Alert>

          {state.error === ERROR_EMAIL_SIN_CONFIRMAR && !resendState && (
            <Button
              variant="link"
              size="m"
              onClick={handleResend}
              busy={isResending}
              style={{ alignSelf: 'flex-start' }}
            >
              {isResending ? 'Reenviando…' : 'Reenviar email de confirmación'}
            </Button>
          )}

          {resendState && (
            <Alert tone={resendState.ok ? 'success' : 'danger'}>{resendState.text}</Alert>
          )}
        </div>
      )}

      <Button type="submit" variant="fill" size="l" height={48} fullWidth busy={isPending}>
        {isPending ? 'Ingresando…' : 'Ingresar'}
      </Button>

      <p className="body-lg m-0 text-center text-[var(--text-secondary)]">
        ¿No tenés cuenta?{' '}
        <Link href="/registro" className="aw-link">
          Registrate
        </Link>
      </p>

      {footerConfig.whatsapp && (
        <div className="flex flex-col gap-3 border-t border-[var(--border-default)] pt-5">
          <a
            href={`https://wa.me/${footerConfig.whatsapp}?text=${encodeURIComponent(SOPORTE_WHATSAPP_MENSAJE)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={whatsappLook.className}
            style={{ ...whatsappLook.style, whiteSpace: 'normal', textAlign: 'center' }}
          >
            <span className="icon-glyph" aria-hidden="true">
              <Whatsapp width={20} height={20} />
            </span>
            <span>¿Problemas para acceder? Escribinos</span>
          </a>
        </div>
      )}
    </form>
  )
}
