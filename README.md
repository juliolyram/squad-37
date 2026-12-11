# CEPI Expansão — Squad 37

Protótipo de uma rede social escolar desenvolvido para a empresa **ZenixCode**. A proposta é centralizar a comunicação entre alunos, professores, responsáveis e administração em um único ambiente, com espaços de interação e acompanhamento da rotina escolar.

**Acesse a versão publicada:** https://squad-37.vercel.app/  
**Repositório:** https://github.com/juliolyram/squad-37

> **Importante:** este projeto é um protótipo demonstrativo. Os perfis e os dados apresentados não representam contas ou registros reais da escola.

## O problema

A comunicação entre escola, alunos e responsáveis costuma ficar distribuída em diferentes canais. A rede social do CEPI propõe reunir comunicados, conversas, atividades e informações escolares em uma única interface, permitindo que cada tipo de usuário acesse as áreas relacionadas ao seu perfil.

## Perfis disponíveis

Na tela inicial, selecione um dos quatro perfis para explorar a aplicação. A seleção é demonstrativa: não há autenticação real por usuário e senha.

| Perfil | Áreas disponíveis |
| --- | --- |
| **Aluno** | Feed, turmas e comunidades, mural, mensagens, fotos, notícias, agenda, notas, horários, calendário, ocorrências, secretaria e perfil |
| **Professor** | Feed da escola, minhas turmas, relatórios e perfil |
| **Responsável** | Início/resumo, comunicados, mensagens, notas e perfil |
| **Administração** | Painel, mensagens, solicitações, moderação, ocorrências e perfil |

## Funcionalidades

- **Feed e publicações:** visualizar publicações e interagir com o conteúdo. Conforme a área, é possível criar, editar, excluir, curtir, comentar e salvar publicações.
- **Turmas e comunidades:** explorar comunidades temáticas e visualizar suas publicações.
- **Mensagens:** acessar conversas demonstrativas entre os perfis.
- **Comunicados e notícias:** consultar informações divulgadas pela escola.
- **Agenda e calendário:** visualizar eventos, tarefas e informações da rotina escolar.
- **Notas e frequência:** consultar dados demonstrativos do aluno.
- **Secretaria e solicitações:** visualizar solicitações e documentos apresentados na interface.
- **Notificações:** acompanhar avisos relacionados ao perfil selecionado.
- **Denúncias e moderação:** encaminhar denúncias de publicações e comentários para a área de administração.
- **Interface responsiva:** adaptar a navegação para telas menores, incluindo menu próprio para dispositivos móveis.

A disponibilidade de cada recurso depende do perfil selecionado. Como se trata de um protótipo, algumas telas e informações são preenchidas com dados de exemplo.

## Moderação e uso de inteligência artificial

**A versão atual não integra modelos nem APIs de inteligência artificial.** Portanto, não há chamadas a serviços como OpenAI ou Anthropic, nem uso de chaves de API ou variáveis de ambiente relacionadas a IA.

A identificação de comentários para moderação é simulada por uma lista de palavras. Quando um comentário é sinalizado, ele fica visível apenas para seu autor enquanto aguarda uma decisão da Administração.

| Recurso | Situação no protótipo |
| --- | --- |
| Sinalização de comentários | Simulada por lista de palavras; não utiliza modelo de IA |
| Denúncia de publicações e comentários | Disponível na interface e encaminhada à área de Administração |
| Moderação de publicações e mensagens | Não implementada como análise automática |
| Classificação de conteúdo por disciplina | Não implementada; etiquetas são dados demonstrativos |
| Resumo semanal | Apresenta texto e números de exemplo |
| Remoção pela fila de moderação | A decisão é registrada na interface; não deve ser interpretada como exclusão efetiva do conteúdo |

Essa distinção é importante: a interface demonstra um fluxo possível de moderação, mas não representa um sistema de inteligência artificial em produção.

## Tecnologias utilizadas

- **HTML5:** estrutura das páginas e dos elementos da interface.
- **CSS3:** estilos, organização visual e adaptação para diferentes tamanhos de tela.
- **JavaScript (ES Modules):** lógica da aplicação, navegação, montagem das telas e funcionalidades.
- **JSON:** dados iniciais utilizados pelo protótipo.
- **localStorage:** armazenamento dos dados no navegador.
- **IndexedDB e File System Access API:** utilizados no fluxo opcional de conexão e gravação de um arquivo JSON local, quando o navegador oferece suporte.

O projeto utiliza JavaScript puro, sem framework de interface.

## Como executar localmente

### Requisitos

- [Node.js e npm](https://nodejs.org/) instalados; ou Visual Studio Code com a extensão [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer).
- Navegador atualizado. O uso de recursos de acesso a arquivos locais depende do suporte e das permissões do navegador.

### Opção 1 — Node.js

1. Clone o repositório:

   ```bash
   git clone https://github.com/juliolyram/squad-37.git
   ```

2. Entre na pasta do projeto:

   ```bash
   cd squad-37
   ```

3. Instale as dependências:

   ```bash
   npm install
   ```

4. Inicie o servidor HTTP:

   ```bash
   npx http-server . -p 5173 -c-1
   ```

5. Abra no navegador:

   ```text
   http://localhost:5173
   ```

   A página inicial é o arquivo `index.html`, localizado na raiz do projeto.

### Opção 2 — Visual Studio Code

1. Abra a pasta clonada no Visual Studio Code.
2. Instale a extensão **Live Server**, caso ainda não esteja instalada.
3. Clique com o botão direito no arquivo `index.html`.
4. Selecione **Open with Live Server**.
5. O navegador abrirá a aplicação em um endereço local.

## Dados e limitações

- Na primeira execução, a aplicação tenta carregar os dados iniciais de `src/data/banco_de_dados.json`.
- Os dados utilizados e alterados durante o uso são mantidos no `localStorage` do navegador.
- A aplicação também possui um mecanismo opcional para conectar e sincronizar um arquivo JSON local, conforme os recursos e as permissões oferecidos pelo navegador.
- O armazenamento local é específico de cada navegador e dispositivo. Alterações feitas em um aparelho não são automaticamente compartilhadas com outros usuários.
- Não há autenticação real, backend de produção ou controle de acesso seguro. A escolha de perfil serve apenas para demonstrar as diferentes interfaces.
- Não utilize informações pessoais, acadêmicas ou sensíveis reais neste protótipo.

## Estrutura do projeto

```text
squad-37/
├── index.html
├── favicon.ico
├── package.json
└── src/
    ├── App.js
    ├── main.js
    ├── assets/
    │   └── style.css
    ├── componentes/
    ├── data/
    │   └── banco_de_dados.json
    ├── features/
    ├── services/
    └── utils/
```

| Diretório/arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura inicial da aplicação e modelos de interface |
| `src/main.js` | Inicialização do projeto e montagem das telas por perfil |
| `src/App.js` | Navegação, seleção de perfil e associação de eventos |
| `src/assets/` | Estilos e recursos visuais |
| `src/componentes/` | Componentes reutilizáveis da interface |
| `src/data/` | Dados iniciais e informações demonstrativas |
| `src/features/` | Funcionalidades organizadas por área da aplicação |
| `src/services/` | Serviços de dados, armazenamento, comunidades, denúncias e notificações |
| `src/utils/` | Funções auxiliares |

## Publicação

A versão demonstrativa está hospedada na Vercel:

https://squad-37.vercel.app/

## Equipe

**Squad 37 — RiseUp 2026.2 (Porto Digital × Unit)**

- José Alexandre
- Luiz Felipe
- Maycon Antony
- Victor Kaua
- Felipe Dias
- Júlio César
- Bonner Vilela
- João Pedro