'use server'

import { revalidatePath } from 'next/cache'

import { revalidarSite, type ResultadoAcao } from '../../../lib/admin/revalidar'
import { clienteServidor } from '../../../lib/supabase/servidor'
import type { Configuracoes } from '../../../lib/tipos'

const DATA = /^\d{4}-\d{2}-\d{2}$/

/**
 * Salva o que a Simone edita em Configurações: o WhatsApp para onde vão
 * todas as conversas do site, o Instagram, a mensagem que abre quando a
 * cliente pede uma peça, e a faixa de aviso do topo. Vale no site na hora.
 */
export async function salvarConfiguracoes(dados: Configuracoes): Promise<ResultadoAcao> {
  const whatsapp = dados.contato.whatsapp.replace(/\D/g, '')
  if (whatsapp.length < 12 || whatsapp.length > 13) {
    return { ok: false, erro: 'O WhatsApp precisa do código do país e do DDD. Ex.: 5531988843406.' }
  }
  if (!dados.mensagemPeca.includes('{peca}')) {
    return { ok: false, erro: 'A mensagem precisa conter {peca}, senão a cliente chega sem dizer qual peça quer.' }
  }

  const aviso = dados.aviso
  const textoAviso = aviso.texto.trim()
  const linkAviso = aviso.link.trim()
  if (aviso.ativo && !textoAviso) return { ok: false, erro: 'Escreva o recado da faixa, ou desligue a faixa.' }
  if (textoAviso.length > 120) return { ok: false, erro: 'O recado da faixa pode ter até 120 letras: é uma linha no celular.' }
  if (linkAviso && !/^(https:\/\/|\/)/.test(linkAviso)) {
    return { ok: false, erro: 'O link da faixa precisa começar com https:// ou com / (uma página do site).' }
  }
  if ((aviso.inicio && !DATA.test(aviso.inicio)) || (aviso.fim && !DATA.test(aviso.fim))) {
    return { ok: false, erro: 'Confira as datas da faixa.' }
  }
  if (aviso.inicio && aviso.fim && aviso.fim < aviso.inicio) {
    return { ok: false, erro: 'A data de fim da faixa vem antes da data de início.' }
  }

  const instagram = dados.contato.instagram.trim()
  const supabase = await clienteServidor()
  const { error } = await supabase.from('configuracoes').upsert([
    {
      chave: 'contato',
      valor: {
        whatsapp,
        whatsappExibicao: dados.contato.whatsappExibicao.trim(),
        instagram: instagram && !instagram.startsWith('@') ? `@${instagram}` : instagram,
      },
    },
    { chave: 'mensagem', valor: { peca: dados.mensagemPeca.trim() } },
    {
      chave: 'aviso',
      valor: { ativo: aviso.ativo, texto: textoAviso, link: linkAviso, inicio: aviso.inicio, fim: aviso.fim },
    },
  ])
  if (error) return { ok: false, erro: 'Não foi possível salvar.' }

  revalidarSite('configuracoes')
  revalidatePath('/admin/configuracoes')
  return { ok: true }
}
