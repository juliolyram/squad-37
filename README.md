# Residência 1

Protótipo de uma rede social escolar para a empresa ZenixCode: um espaço monitorado para alunos, professores, responsáveis e administração se comunicarem.

**Acesse:** https://squad-37.vercel.app/

## O problema

Alunos e responsáveis recebem informações pelos canais oficiais, mas não têm um meio direto de conversar com a escola. A proposta é reunir essa comunicação em um só lugar, nos dois sentidos.

## Perfis

Na tela inicial, escolha um perfil. Não há login nem senha.

| Perfil | O que encontra |
| --- | --- |
| **Aluno** | Feed, turmas, mensagens, fotos, notícias, agenda, notas, horários, calendário, ocorrências, secretaria e configurações |
| **Professor** | Feed da escola, turmas, publicação de avisos e relatórios |
| **Responsável** | Resumo semanal, comunicados, mensagens com a escola, notas e frequência |
| **Administração** | Painel, mensagens dos pais, pedidos da secretaria, comunicados, ocorrências e moderação |

## Moderação e IA

O protótipo **não usa um modelo ou uma API de inteligência artificial**.

| Recurso | Situação atual |
| --- | --- |
| Moderação de comentários | Simulada por uma lista de palavras. O comentário sinalizado fica visível só para o autor até a Administração decidir |
| Moderação de publicações e mensagens | Não implementada |
| Classificação por disciplina | Não implementada. As etiquetas existentes são dados de exemplo |
| Resumo semanal | Texto e números fixos, de exemplo |

Alunos também podem denunciar publicações e comentários. As denúncias vão para a Administração.

## Tecnologias

HTML, CSS e JavaScript.

## Estrutura

```
index.html          Telas e modelos da interface
src/
  main.js           Inicialização e montagem de cada perfil
  App.js            Controle de telas
  assets/           Estilos
  componentes/      Partes reutilizáveis da interface
  data/             Dados de exemplo
  features/         Funcionalidades (feed, mensagens, moderação etc.)
  services/         Armazenamento, comunidades, denúncias e notificações
  utils/            Funções auxiliares
```

## Dados e limitações

- Os dados ficam no armazenamento do navegador (`localStorage`). Na primeira visita, são carregados de `src/data/banco_de_dados.json`.
- Cada navegador tem os próprios dados: o que é publicado em um aparelho não aparece em outro.
- Para voltar aos dados de exemplo, limpe os dados do site no navegador.
- Não há autenticação nem controle de acesso seguro. **Não insira dados reais ou sensíveis.**

## Próximos passos

- Banco de dados e login com e-mail institucional
- Classificação por disciplina
- Moderação em publicações e mensagens
- Resumo semanal com dados reais
- Integração com uma API de IA
- Recomendação de comunidades e conteúdos

## Equipe

Squad 37, RiseUp 2026.2 (Porto Digital × Unit): José Alexandre, Luiz Felipe, Maycon Antony, Victor Kaua, Felipe Dias, Júlio César, Bonner Vilela e João Pedro.