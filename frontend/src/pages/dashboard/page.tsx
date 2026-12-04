import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Users, UserPlus, FileText, ArrowRight } from 'lucide-react'

const cards = [
  {
    title: 'Clientes',
    description: 'Cadastre e gerencie clientes com e-mails e telefones.',
    icon: Users,
    to: '/customers',
    label: 'Gerenciar Clientes',
    color: 'bg-emerald-50 text-emerald-700',
  },
  {
    title: 'Contatos',
    description: 'Adicione contatos vinculados aos seus clientes.',
    icon: UserPlus,
    to: '/contacts',
    label: 'Gerenciar Contatos',
    color: 'bg-stone-100 text-stone-700',
  },
  {
    title: 'Relatório',
    description: 'Visualize clientes e seus contatos de forma consolidada.',
    icon: FileText,
    to: '/report',
    label: 'Ver Relatório',
    color: 'bg-stone-100 text-stone-700',
  },
]

const DashboardPage = () => {
  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Bem-vindo de volta 👋
        </h1>
        <p className="text-sm text-muted-foreground">
          Gerencie seus clientes e contatos em um só lugar.
        </p>
      </div>

      {/* Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ title, description, icon: Icon, to, label, color }) => (
          <Link
            key={title}
            to={to}
            className="group flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all duration-200"
          >
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1 space-y-1">
              <h2 className="font-semibold text-foreground">{title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            </div>
            <div className="flex items-center gap-1 text-sm font-medium text-emerald-700 group-hover:gap-2 transition-all">
              {label} <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>

      {/* Quick action */}
      <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 px-6 py-5 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-800">Adicione seu primeiro cliente</p>
          <p className="text-xs text-emerald-600 mt-0.5">Comece cadastrando um cliente para vincular contatos.</p>
        </div>
        <Link to="/customers/new">
          <Button size="sm" className="bg-emerald-700 hover:bg-emerald-600 text-white">
            Novo Cliente
          </Button>
        </Link>
      </div>
    </div>
  )
}

export default DashboardPage
