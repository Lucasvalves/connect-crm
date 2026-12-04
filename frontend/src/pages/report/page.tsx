import useSWR from 'swr'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { ICustomer } from '@/interfaces'
import { CustomerService } from '@/services/CustomerService'
import { Button } from '@/components/ui/button'
import { FileDown, UserRound, Users } from 'lucide-react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { enqueueSnackbar } from 'notistack'

const customerService = new CustomerService()

const ReportsPage = () => {
  const { data: customers = [], error } = useSWR<ICustomer[]>(
    '/customers',
    () => customerService.listAll()
  )

  const handleExportPDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text('Relatório de Clientes e Contatos', 14, 20)
    let currentY = 30
    customers?.forEach((customer: ICustomer, index: number) => {
      doc.setFontSize(12)
      doc.text(`${index + 1}. ${customer.fullName}`, 14, currentY)
      currentY += 5
      autoTable(doc, {
        startY: currentY,
        head: [['E-mails', 'Telefones', 'Contatos']],
        body: [[
          customer.emails?.map((e) => e.email).join(', ') || '-',
          customer.phones?.map((p) => p.phone).join(', ') || '-',
          customer.contacts?.map((c) => c.fullName).join(', ') || '-',
        ]],
        styles: { fontSize: 10 },
        theme: 'striped',
        margin: { left: 14, right: 14 },
        didDrawPage: (data) => { if (data.cursor?.y) currentY = data.cursor.y + 10 },
      })
    })
    doc.save('relatorio-clientes.pdf')
    enqueueSnackbar('PDF gerado com sucesso!', { variant: 'success' })
  }

  const totalCustomers = customers.length
  const totalContacts  = customers.reduce((acc, c) => acc + (c.contacts?.length || 0), 0)

  if (error) return <p className="text-red-500 text-center mt-6">Erro ao carregar clientes.</p>

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-0.5">
          <h1 className="text-2xl font-semibold tracking-tight">Relatório</h1>
          <p className="text-sm text-muted-foreground">Clientes e contatos vinculados</p>
        </div>
        <Button onClick={handleExportPDF} variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
          <FileDown className="h-4 w-4 mr-2" />
          Exportar PDF
        </Button>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Clientes</CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50">
              <Users className="h-4 w-4 text-emerald-700" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{totalCustomers}</div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Contatos</CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100">
              <UserRound className="h-4 w-4 text-stone-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{totalContacts}</div>
          </CardContent>
        </Card>
      </div>

      {/* Lista */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        {customers.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-12">Nenhum cliente encontrado.</p>
        ) : (
          <div className="divide-y divide-border">
            {customers.map((customer) => (
              <div key={customer.id} className="px-6 py-5 hover:bg-stone-50 transition-colors">
                <p className="font-semibold text-sm text-foreground mb-3">{customer.fullName}</p>
                <div className="grid sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">E-mails</p>
                    {customer.emails?.length
                      ? customer.emails.map((e) => <p key={e.id} className="text-stone-700">{e.email}</p>)
                      : <p className="italic text-muted-foreground">—</p>}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Telefones</p>
                    {customer.phones?.length
                      ? customer.phones.map((p) => <p key={p.id} className="text-stone-700">{p.phone}</p>)
                      : <p className="italic text-muted-foreground">—</p>}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Contatos</p>
                    {customer.contacts?.length
                      ? customer.contacts.map((c) => <p key={c.id} className="text-stone-700">{c.fullName}</p>)
                      : <p className="italic text-muted-foreground">—</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ReportsPage
