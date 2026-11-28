# CEPI Conecta

## Banco JSON local

O projeto possui uma camada JavaScript para ler e gravar
dados em um arquivo chamado `cepi-conecta.json`.

O arquivo é acessado usando a File System Access API
do navegador.

### Como conectar

1. Abra o CEPI Conecta em um navegador compatível.
2. Clique em "Conectar pasta do banco JSON".
3. Selecione a pasta onde o arquivo será armazenado.
4. Se o arquivo não existir, ele será criado com os
   dados demonstrativos iniciais.

### Funcionalidades da camada de dados

O arquivo `src/services/banco.js` disponibiliza operações
para consultar, inserir, atualizar e excluir registros.

A publicação de novos posts é a primeira funcionalidade
adaptada para utilizar essa camada.

As demais funcionalidades ainda precisam ser migradas.

### Limitações

Esta solução foi projetada para desenvolvimento local.

O banco JSON não oferece, por si só, autenticação,
controle de acesso ou sincronização segura entre
vários usuários simultâneos.

Não utilize dados escolares reais ou sensíveis
nesta versão de protótipo.