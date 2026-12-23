import { randomBytes, randomInt } from 'node:crypto';

export type DadosDoCliente = {
  nome: string;
  sobrenome: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
  telefone: string;
  ssn: string;
  usuario: string;
  senha: string;
};

/** Um cliente fictício e único. SSN iniciado em 000 nunca é emitido, então não pertence a ninguém. */
export function novoCliente(): DadosDoCliente {
  const sufixo = `${Date.now().toString(36)}${randomBytes(2).toString('hex')}`;
  const doisDigitos = String(randomInt(10, 100));
  const quatroDigitos = String(randomInt(1000, 10_000));
  return {
    nome: 'Teste',
    sobrenome: `Argos${sufixo}`,
    endereco: `${quatroDigitos} Test Street`,
    cidade: 'Testville',
    estado: 'CA',
    cep: '90000',
    telefone: '555-0100',
    ssn: `000-${doisDigitos}-${quatroDigitos}`,
    usuario: `argos${sufixo}`,
    senha: randomBytes(8).toString('hex'),
  };
}

export type Beneficiario = {
  nome: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
  telefone: string;
  conta: string;
};

export const BENEFICIARIO: Beneficiario = {
  nome: 'Fornecedor Teste',
  endereco: '2 Test Street',
  cidade: 'Testville',
  estado: 'CA',
  cep: '90000',
  telefone: '555-0101',
  conta: '99887',
};
