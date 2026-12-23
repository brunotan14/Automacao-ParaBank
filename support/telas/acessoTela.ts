import type { Locator, Page } from '@playwright/test';
import type { DadosDoCliente } from '../dadosFicticios';
import { esperarFocoInicial } from './focoInicial';

export const MENSAGENS_DE_ACESSO = {
  cadastrado: 'Your account was created successfully. You are now logged in.',
  usuarioRepetido: 'This username already exists.',
  senhasDiferentes: 'Passwords did not match.',
  cadastroObrigatorios: [
    'First name is required.',
    'Last name is required.',
    'Address is required.',
    'City is required.',
    'State is required.',
    'Zip Code is required.',
    'Social Security Number is required.',
    'Username is required.',
    'Password is required.',
    'Password confirmation is required.',
  ],
  loginVazio: 'Please enter a username and password.',
  loginInvalido: 'The username and password could not be verified.',
  localizado: 'Your login information was located successfully. You are now logged in.',
  naoLocalizado: 'The customer information provided could not be found.',
  recuperacaoObrigatorios: [
    'First name is required.',
    'Last name is required.',
    'Address is required.',
    'City is required.',
    'State is required.',
    'Zip Code is required.',
    'Social Security Number is required.',
  ],
};

/** `fill()` grava o valor no título do passo do relatório; por aqui a senha não aparece nele. */
async function preencherSegredo(campo: Locator, valor: string): Promise<void> {
  await campo.evaluate((elemento, segredo) => {
    (elemento as HTMLInputElement).value = segredo;
  }, valor);
}

export function createAcessoTela(page: Page) {
  const login = page.locator('form[name="login"]');
  const cadastro = page.locator('#customerForm');
  const recuperacao = page.locator('#lookupForm');
  const conteudo = page.locator('#rightPanel');

  return {
    painelDeLogin: login,
    conteudo,

    async abrirLogin(): Promise<void> {
      await page.goto('index.htm');
    },
    async entrar(usuario: string, senha: string): Promise<void> {
      await login.locator('[name="username"]').fill(usuario);
      await preencherSegredo(login.locator('[name="password"]'), senha);
      await login.getByRole('button', { name: 'Log In' }).click();
    },
    /** Abre a visão de contas pela URL, como quem volta a um endereço salvo. */
    async abrirContasPelaUrl(): Promise<void> {
      await page.goto('overview.htm');
    },

    async abrirCadastro(): Promise<void> {
      await page.goto('index.htm');
      await page.getByRole('link', { name: 'Register' }).click();
      await esperarFocoInicial(page, 'register.htm');
    },
    async preencherCadastro(dados: DadosDoCliente, confirmacao = dados.senha): Promise<void> {
      await cadastro.locator('[name="customer.firstName"]').fill(dados.nome);
      await cadastro.locator('[name="customer.lastName"]').fill(dados.sobrenome);
      await cadastro.locator('[name="customer.address.street"]').fill(dados.endereco);
      await cadastro.locator('[name="customer.address.city"]').fill(dados.cidade);
      await cadastro.locator('[name="customer.address.state"]').fill(dados.estado);
      await cadastro.locator('[name="customer.address.zipCode"]').fill(dados.cep);
      await cadastro.locator('[name="customer.phoneNumber"]').fill(dados.telefone);
      await cadastro.locator('[name="customer.ssn"]').fill(dados.ssn);
      await cadastro.locator('[name="customer.username"]').fill(dados.usuario);
      await preencherSegredo(cadastro.locator('[name="customer.password"]'), dados.senha);
      await preencherSegredo(cadastro.locator('[name="repeatedPassword"]'), confirmacao);
    },
    async enviarCadastro(): Promise<void> {
      await cadastro.getByRole('button', { name: 'Register' }).click();
    },

    async abrirRecuperacao(): Promise<void> {
      await page.goto('index.htm');
      await page.getByRole('link', { name: 'Forgot login info?' }).click();
      await esperarFocoInicial(page, 'lookup.htm');
    },
    async preencherRecuperacao(dados: DadosDoCliente): Promise<void> {
      await recuperacao.locator('[name="firstName"]').fill(dados.nome);
      await recuperacao.locator('[name="lastName"]').fill(dados.sobrenome);
      await recuperacao.locator('[name="address.street"]').fill(dados.endereco);
      await recuperacao.locator('[name="address.city"]').fill(dados.cidade);
      await recuperacao.locator('[name="address.state"]').fill(dados.estado);
      await recuperacao.locator('[name="address.zipCode"]').fill(dados.cep);
      await recuperacao.locator('[name="ssn"]').fill(dados.ssn);
    },
    async enviarRecuperacao(): Promise<void> {
      await recuperacao.getByRole('button', { name: 'Find My Login Info' }).click();
    },
  };
}
