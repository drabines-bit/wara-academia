import { Footer } from '@/components/Footer'

/** Marco de las pantallas de acceso: fondo bg-sunken, card centrada de 440px y pie */
export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-sunken)]">
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-[440px]">{children}</div>
      </main>
      <Footer />
    </div>
  )
}
