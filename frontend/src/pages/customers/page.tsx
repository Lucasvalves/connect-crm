import { useState } from 'react'
import useSWR from 'swr'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Plus, Pencil, Trash2, Eye, Mail, Phone } from 'lucide-react'
import { enqueueSnackbar } from 'notistack'
import { CustomerService } from '@/services/CustomerService'
import { ICustomer, IPaginated } from '@/interfaces'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Pagination } from '@/components/pagination'

const LIMIT = 10
const customerService = new CustomerService()

const CustomersPage = () => {
  const [page, setPage] = useState(1)
  const [customerToDelete, setCustomerToDelete] = useState<ICustomer | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { data, error, mutate } = useSWR<IPaginated<ICustomer>>(
    ['/customers', page],
    () => customerService.list(page, LIMIT)
  )

  const customers = data?.data ?? []
  const meta      = data?.meta

  const handleDelete = async () => {
    if (!customerToDelete?.id) return
    setDeleting(true)
    try {
      await customerService.delete(customerToDelete.id)
      // se deletou o único item da página, volta uma página
      if (customers.length === 1 && page > 1) setPage((p) => p - 1)
      await mutate()
      setCustomerToDelete(null)
      enqueueSnackbar('Cliente excluído com sucesso!', { variant: 'success' })
    } catch (err) {
      console.error('Erro ao excluir cliente:', err)
      enqueueSnackbar('Erro ao excluir cliente. Tente novamente.', { variant: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  if (error) return <p className="text-red-500">Erro ao carregar clientes.</p>

  if (!data && !error) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Carregando clientes...</p>
      </div>
    )
  }

  if (customers.length === 0 && page === 1) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Clientes</h1>
          <Link to="/customers/new">
            <Button><Plus className="h-4 w-4 mr-2" />Novo Cliente</Button>
          </Link>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">Nenhum cliente cadastrado ainda.</p>
            <Link to="/customers/new">
              <Button><Plus className="h-4 w-4 mr-2" />Cadastrar Primeiro Cliente</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground">Cadastre e gerencie seus clientes</p>
        </div>
        <Link to="/customers/new">
          <Button><Plus className="h-4 w-4 mr-2" />Novo Cliente</Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {customers.map((customer) => (
          <Card key={customer.id} className="hover:shadow-md hover:border-emerald-200 transition-all duration-200">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle>{customer.fullName}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Cadastrado em{' '}
                    {customer.createdAt
                      ? new Date(customer.createdAt).toLocaleDateString('pt-BR')
                      : 'Data não disponível'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link to={`/customers/${customer.id}`}>
                    <Button variant="ghost" size="icon" title="Visualizar"><Eye className="h-4 w-4" /></Button>
                  </Link>
                  <Link to={`/customers/${customer.id}/edit`}>
                    <Button variant="ghost" size="icon" title="Editar"><Pencil className="h-4 w-4" /></Button>
                  </Link>
                  <Button variant="ghost" size="icon" title="Excluir" onClick={() => setCustomerToDelete(customer)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <Mail className="h-4 w-4 mt-1 text-muted-foreground" />
                <div className="flex flex-wrap gap-2">
                  {customer.emails?.map((e) => (
                    <Badge key={e.id} variant="secondary">{e.email}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 mt-1 text-muted-foreground" />
                <div className="flex flex-wrap gap-2">
                  {customer.phones?.map((p) => (
                    <Badge key={p.id} variant="secondary">{p.phone}</Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {meta && meta.totalPages > 1 && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          limit={meta.limit}
          onPageChange={setPage}
        />
      )}

      <AlertDialog open={!!customerToDelete} onOpenChange={() => setCustomerToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o cliente{' '}
              <strong>{customerToDelete?.fullName}</strong>? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Excluindo...' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default CustomersPage
