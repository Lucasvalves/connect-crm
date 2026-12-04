import { useState } from 'react'
import useSWR from 'swr'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
import { Plus, Pencil, Trash2, Eye, Mail, Phone, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ContactService } from '@/services/ContactService'
import { CustomerService } from '@/services/CustomerService'
import { enqueueSnackbar } from 'notistack'
import { IContact, ICustomer, IPaginated } from '@/interfaces'
import { Pagination } from '@/components/pagination'

const LIMIT = 10
const contactService  = new ContactService()
const customerService = new CustomerService()

const ContactsPage = () => {
  const [page, setPage] = useState(1)
  const [contactToDelete, setContactToDelete] = useState<IContact | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { data, error, mutate } = useSWR<IPaginated<IContact>>(
    ['/contacts', page],
    () => contactService.list(page, LIMIT)
  )

  // lista completa de customers só para resolver os nomes — sem paginação
  const { data: customers } = useSWR<ICustomer[]>(
    '/customers/all',
    () => customerService.listAll()
  )

  const contacts = data?.data ?? []
  const meta     = data?.meta

  const getCustomerName = (customerId: string) =>
    customers?.find((c) => c.id === customerId)?.fullName ?? 'Cliente não encontrado'

  const handleDelete = async () => {
    if (!contactToDelete?.id) return
    setDeleting(true)
    try {
      await contactService.delete(contactToDelete.id)
      if (contacts.length === 1 && page > 1) setPage((p) => p - 1)
      await mutate()
      setContactToDelete(null)
      enqueueSnackbar('Contato excluído com sucesso!', { variant: 'success' })
    } catch (err) {
      console.error('Erro ao excluir contato:', err)
      enqueueSnackbar('Erro ao excluir contato. Tente novamente.', { variant: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  if (error) return <p className="text-red-500">Erro ao carregar contatos.</p>

  if (!data && !error) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Carregando contatos...</p>
      </div>
    )
  }

  if (contacts.length === 0 && page === 1) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Contatos</h1>
            <p className="text-muted-foreground">Gerencie os contatos vinculados aos clientes</p>
          </div>
          <Link to="/contacts/new">
            <Button><Plus className="h-4 w-4 mr-2" />Novo Contato</Button>
          </Link>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">Nenhum contato cadastrado ainda.</p>
            <Link to="/contacts/new">
              <Button><Plus className="h-4 w-4 mr-2" />Cadastrar Primeiro Contato</Button>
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
          <h1 className="text-2xl font-semibold tracking-tight">Contatos</h1>
          <p className="text-muted-foreground">Gerencie os contatos vinculados aos clientes</p>
        </div>
        <Link to="/contacts/new">
          <Button><Plus className="h-4 w-4 mr-2" />Novo Contato</Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {contacts.map((contact) => (
          <Card key={contact.id} className="hover:shadow-md hover:border-emerald-200 transition-all duration-200">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle>{contact.fullName}</CardTitle>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>Cliente: {getCustomerName(contact.customerId)}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link to={`/contacts/${contact.id}`}>
                    <Button variant="ghost" size="icon" title="Visualizar"><Eye className="h-4 w-4" /></Button>
                  </Link>
                  <Link to={`/contacts/${contact.id}/edit`}>
                    <Button variant="ghost" size="icon" title="Editar"><Pencil className="h-4 w-4" /></Button>
                  </Link>
                  <Button variant="ghost" size="icon" title="Excluir" onClick={() => setContactToDelete(contact)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <Mail className="h-4 w-4 mt-1 text-muted-foreground" />
                <div className="flex flex-wrap gap-2">
                  {contact.emails.map((e) => (
                    <Badge key={e.id} variant="secondary">{e.email}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 mt-1 text-muted-foreground" />
                <div className="flex flex-wrap gap-2">
                  {contact.phones.map((p) => (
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

      <AlertDialog open={!!contactToDelete} onOpenChange={() => setContactToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o contato{' '}
              <strong>{contactToDelete?.fullName}</strong>? Esta ação não pode ser desfeita.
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

export default ContactsPage
