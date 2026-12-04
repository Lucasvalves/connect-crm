import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import LoginForm from './components/login-form'
import SignUpForm from './components/sign-up-form'

const AuthenticationPage = () => {
  return (
    <div className="flex min-h-screen bg-stone-50">
      {/* Painel esquerdo decorativo */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-stone-900 px-12 py-10">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white text-xs font-bold">
            CC
          </div>
          <span className="text-white font-semibold">ConnectCRM</span>
        </div>

        <div className="space-y-4">
          <blockquote className="text-stone-300 text-lg leading-relaxed">
            "Organize seus clientes, centralize seus contatos e tome decisões mais rápidas."
          </blockquote>
          <p className="text-stone-500 text-sm">Gestão de relacionamentos simples e eficiente.</p>
        </div>

        <div className="flex gap-6 text-stone-500 text-xs">
          <span>© 2025 ConnectCRM</span>
        </div>
      </div>

      {/* Painel direito — formulário */}
      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm space-y-6">
          {/* Logo mobile */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white text-xs font-bold">
              CC
            </div>
            <span className="font-semibold text-stone-900">ConnectCRM</span>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-stone-900">Acesse sua conta</h1>
            <p className="text-sm text-stone-500">Entre ou crie uma nova conta para continuar.</p>
          </div>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-stone-100">
              <TabsTrigger value="login">Entrar</TabsTrigger>
              <TabsTrigger value="register">Criar conta</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <LoginForm />
            </TabsContent>
            <TabsContent value="register">
              <SignUpForm />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

export default AuthenticationPage
