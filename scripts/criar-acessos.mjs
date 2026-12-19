/**
 * Cria os acessos do painel (Edson e Simone) sem passar pelo site do Supabase.
 *
 *   npm run acessos
 *
 * Na primeira vez, cria o arquivo `.env.acessos.local` para preencher. Na
 * segunda, lê o arquivo, cria as contas, põe as duas na lista do painel
 * (`administradoras`) e testa o login de cada uma.
 *
 * A chave secreta passa por cima de todas as regras do banco. Por isso o
 * arquivo é ignorado pelo git, nada dele aparece na tela e, quando tudo dá
 * certo, a chave e as senhas são apagadas dele.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

const ARQUIVO = '.env.acessos.local'
const SECRETOS = ['CHAVE_SECRETA', 'SENHA_EDSON', 'SENHA_SIMONE']

const MODELO = `# Acessos do painel da Simone. Este arquivo fica só nesta máquina: o git ignora.
#
# 1. Preencha depois do sinal de igual, sem aspas, e salve.
# 2. Rode no terminal:  npm run acessos
#
# Quando der certo, a chave e as senhas são apagadas deste arquivo.
# Guarde as senhas em outro lugar antes.

# Supabase > Project Settings > API Keys > Secret keys (começa com sb_secret_)
CHAVE_SECRETA=

EMAIL_EDSON=
SENHA_EDSON=

# Para criar só o acesso do Edson, deixe a senha da Simone vazia.
EMAIL_SIMONE=
SENHA_SIMONE=
`

/** Tudo depois do primeiro "=" é o valor: senha pode ter #, = e espaço no meio. */
function ler(caminho) {
  const valores = {}
  for (const linha of readFileSync(caminho, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const achado = linha.match(/^\s*([A-Z_]+)\s*=(.*)$/)
    if (achado) valores[achado[1]] = achado[2].trim().replace(/^(["'])(.*)\1$/, '$2')
  }
  return valores
}

function parar(mensagem) {
  console.error(`\n${mensagem}\n`)
  process.exit(1)
}

if (!existsSync(ARQUIVO)) {
  writeFileSync(ARQUIVO, MODELO)
  console.log(`\nCriei o arquivo ${ARQUIVO}. Preencha, salve e rode de novo: npm run acessos\n`)
  process.exit(0)
}

const site = existsSync('.env.local') ? ler('.env.local') : {}
const url = site.NEXT_PUBLIC_SUPABASE_URL
const chavePublica = site.NEXT_PUBLIC_SUPABASE_ANON_KEY
if (!url || !chavePublica) parar('Falta o .env.local com o endereço e a chave pública do Supabase (ver PAINEL.md).')

const dados = ler(ARQUIVO)
const chave = dados.CHAVE_SECRETA ?? ''
if (!chave) parar(`Falta a CHAVE_SECRETA no arquivo ${ARQUIVO}.`)
if (!chave.startsWith('sb_secret_') && !chave.startsWith('eyJ')) {
  parar('A CHAVE_SECRETA não parece certa: ela começa com sb_secret_. A que começa com sb_publishable_ é a pública.')
}

const pessoas = [
  { nome: 'Edson', email: dados.EMAIL_EDSON, senha: dados.SENHA_EDSON },
  { nome: 'Simone', email: dados.EMAIL_SIMONE, senha: dados.SENHA_SIMONE },
].filter((p) => p.senha)

if (pessoas.length === 0) parar(`Nenhuma senha preenchida no arquivo ${ARQUIVO}.`)
for (const p of pessoas) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email ?? '')) parar(`O e-mail de ${p.nome} está vazio ou incompleto.`)
  if (p.senha.length < 8) parar(`A senha de ${p.nome} precisa ter pelo menos 8 caracteres.`)
}

const semSessao = { auth: { persistSession: false, autoRefreshToken: false } }
const dono = createClient(url, chave, semSessao)

async function criarAcesso({ nome, email, senha }) {
  let id
  const criada = await dono.auth.admin.createUser({ email, password: senha, email_confirm: true })
  if (!criada.error) {
    id = criada.data.user.id
    console.log(`${nome}: conta criada.`)
  } else if (criada.error.code === 'email_exists') {
    const { data, error } = await dono.auth.admin.listUsers({ perPage: 1000 })
    id = data?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id
    if (!id) throw new Error(`a conta já existe, mas não consegui achá-la (${error?.message ?? 'não está na lista'})`)
    console.log(`${nome}: a conta já existia, a senha dela não foi trocada.`)
  } else {
    throw new Error(`não criei a conta: ${criada.error.message}`)
  }

  const lista = await dono.from('administradoras').upsert({ user_id: id }, { onConflict: 'user_id', ignoreDuplicates: true })
  if (lista.error) throw new Error(`não consegui pôr na lista do painel: ${lista.error.message}`)
  console.log(`${nome}: liberado no painel.`)

  // O mesmo caminho do site: entra com a senha e lê a própria linha da lista.
  const visitante = createClient(url, chavePublica, semSessao)
  const entrada = await visitante.auth.signInWithPassword({ email, password: senha })
  if (entrada.error) throw new Error('a conta existe, mas o login com esta senha não passou')
  const { data, error } = await visitante.from('administradoras').select('user_id').eq('user_id', id).maybeSingle()
  await visitante.auth.signOut({ scope: 'local' })
  if (error || !data) throw new Error('o login passou, mas o painel não reconheceu o acesso')
  console.log(`${nome}: login testado, entra no painel.`)
}

let falhas = 0
console.log('')
for (const pessoa of pessoas) {
  try {
    await criarAcesso(pessoa)
  } catch (erro) {
    falhas++
    console.error(`${pessoa.nome}: ${erro.message}.`)
  }
}

if (falhas > 0) {
  // Sem `process.exit`: no Windows, sair com a conexão ainda fechando quebra.
  console.error(`\nNão terminou. O arquivo ${ARQUIVO} ficou como estava: corrija e rode de novo.\n`)
  process.exitCode = 1
} else {
  const limpo = readFileSync(ARQUIVO, 'utf8').replace(new RegExp(`^(\\s*(?:${SECRETOS.join('|')})\\s*=).*$`, 'gm'), '$1')
  writeFileSync(ARQUIVO, limpo)
  console.log(`\nPronto. Apaguei a chave e as senhas do arquivo ${ARQUIVO}.\n`)
}
