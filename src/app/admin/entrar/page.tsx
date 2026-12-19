import FormularioEntrada from '../../../components/admin/FormularioEntrada'

export const metadata = { title: 'Entrar' }

export default function Entrar() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex flex-col gap-3">
          <span className="eyebrow">Simone Sá Atelier</span>
          <h1 className="text-h3 uppercase tracking-luxo">Painel do atelier</h1>
          <span className="filete" />
          <p className="text-sm text-cinza">Entre para cuidar das peças e ver os resultados do site.</p>
        </div>
        <FormularioEntrada />
      </div>
    </main>
  )
}
