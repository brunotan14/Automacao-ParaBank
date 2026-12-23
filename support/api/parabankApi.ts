import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { Beneficiario, DadosDoCliente } from '../dadosFicticios';
import { registrarBloqueio } from '../ritmo';

export type TipoDeConta = 'CHECKING' | 'SAVINGS';
type Conta = { id: number; type: string; balance: number };

const CODIGO_DO_TIPO: Record<TipoDeConta, number> = { CHECKING: 0, SAVINGS: 1 };
const API = 'services_proxy/bank';

/** Pré-condições montadas pelas mesmas chamadas que a tela faz. Não verifica critério. */
export function createParabankApi(req: APIRequestContext) {
  async function exigirSucesso(resposta: APIResponse, operacao: string): Promise<void> {
    if (resposta.ok()) return;
    if (resposta.status() === 429) registrarBloqueio(resposta);
    const corpo = (await resposta.text()).slice(0, 300);
    expect(resposta.status(), `Massa: ${operacao} falhou. Resposta: ${corpo}`).toBe(200);
  }

  return {
    /** O produto não tem endpoint REST de cadastro: envia o próprio formulário e fica logado. */
    async cadastrar(dados: DadosDoCliente): Promise<void> {
      await exigirSucesso(await req.get('register.htm'), 'abrir o cadastro');
      const resposta = await req.post('register.htm', {
        form: {
          'customer.firstName': dados.nome,
          'customer.lastName': dados.sobrenome,
          'customer.address.street': dados.endereco,
          'customer.address.city': dados.cidade,
          'customer.address.state': dados.estado,
          'customer.address.zipCode': dados.cep,
          'customer.phoneNumber': dados.telefone,
          'customer.ssn': dados.ssn,
          'customer.username': dados.usuario,
          'customer.password': dados.senha,
          repeatedPassword: dados.senha,
        },
      });
      await exigirSucesso(resposta, 'cadastrar o cliente');
      expect((await resposta.text()).includes('created successfully'), 'Massa: o cadastro não foi confirmado').toBe(true);
    },

    /** O id do cliente só aparece no script da visão de contas. */
    async idDoClienteLogado(): Promise<string> {
      const resposta = await req.get('overview.htm');
      await exigirSucesso(resposta, 'ler o id do cliente');
      const id = (await resposta.text()).match(/customers\/" \+ (\d+)/)?.[1];
      if (!id) throw new Error('Massa: id do cliente não encontrado em overview.htm');
      return id;
    },

    async contas(idDoCliente: string): Promise<Conta[]> {
      const resposta = await req.get(`${API}/customers/${idDoCliente}/accounts`, { headers: { Accept: 'application/json' } });
      await exigirSucesso(resposta, 'listar as contas');
      return resposta.json();
    },

    async abrirConta(idDoCliente: string, tipo: TipoDeConta, origem: string): Promise<string> {
      const resposta = await req.post(`${API}/createAccount`, {
        params: { customerId: idDoCliente, newAccountType: CODIGO_DO_TIPO[tipo], fromAccountId: origem },
        headers: { Accept: 'application/json' },
      });
      await exigirSucesso(resposta, 'abrir conta');
      return String((await resposta.json()).id);
    },

    async pagar(origem: string, valor: string, beneficiario: Beneficiario): Promise<void> {
      const resposta = await req.post(`${API}/billpay`, {
        params: { accountId: origem, amount: valor },
        data: {
          name: beneficiario.nome,
          address: {
            street: beneficiario.endereco,
            city: beneficiario.cidade,
            state: beneficiario.estado,
            zipCode: beneficiario.cep,
          },
          phoneNumber: beneficiario.telefone,
          accountNumber: beneficiario.conta,
        },
      });
      await exigirSucesso(resposta, 'pagar conta');
    },
  };
}
