# Portal Científico

Portal educacional responsivo sobre Biologia e Ciências, desenvolvido com HTML, CSS e JavaScript puro. O projeto reúne conteúdos teóricos, dados externos, exercícios, jogos e contas de usuário em uma navegação integrada, sem framework ou etapa de compilação.


## Funcionalidades

| Área | Funcionalidades disponíveis |
|---|---|
| Conteúdo científico | Páginas sobre recifes de coral, modelos atômicos, células, Darwin, seleção natural e BioQuântica |
| Dados externos | Consulta de ocorrências do GBIF e preenchimento automático de endereço pelo ViaCEP |
| Quizzes | Quatro matérias com 10 questões cada: citologia, genética, ecologia e evolução |
| Feedback | Indicação da alternativa correta, explicação das respostas incorretas e contagem de acertos |
| Memória celular | Jogo de pares com estruturas celulares e seus conceitos associados |
| Laboratório molecular | Busca de elementos, montagem de moléculas e consulta de dados atômicos na bancada interativa |
| Conta | Cadastro, confirmação por e-mail, login com e-mail/senha, recuperação de senha e login com Google |
| Perfil | Exibição do nome, e-mail, avatar inicial e opções de entrada ou saída da conta |
| Progresso | Quantidade de desafios iniciados, acertos e percentual por matéria no `localStorage` |
| Navegação | Menu responsivo, ações rápidas entre matérias e layout adaptado para celular e computador |

## Mapa do site

| Página | Caminho | Conteúdo e recursos |
|---|---|---|
| Recifes de coral | `index.html` | Estrutura do recife, biodiversidade, ameaças, conservação e registros do GBIF |
| Modelos atômicos | `atomos.html` | Evolução dos modelos atômicos, conceitos fundamentais e recursos visuais |
| Biologia celular | `celulas.html` | Tipos celulares, organelas, processos da célula e observações da espécie configurada no GBIF |
| Charles Darwin | `darwin.html` | Biografia, viagem de Darwin, evidências da evolução e registros relacionados |
| Seleção natural | `selecao-natural.html` | Variabilidade, adaptação, seleção natural, deriva genética e especiação |
| Jogos | `jogos.html` | Quatro quizzes temáticos e jogo de memória celular |
| BioQuântica | `bioquantica.html` | Tabela periódica pesquisável, bancada de átomos e montagem de moléculas |
| Login | `login.html` | Entrada por e-mail/senha, recuperação de senha e autenticação Google |
| Cadastro | `cadastro.html` | Dados pessoais, CEP automático pelo ViaCEP e criação da conta |
| Conta | `conta.html` | Perfil autenticado, estatísticas locais e saída da sessão |

## Tecnologias utilizadas e suas finalidades

O **HTML5** define a estrutura das páginas, incluindo textos, formulários, navegação, cards e elementos interativos. O **CSS3** é responsável pela aparência visual, pelo layout responsivo em diferentes tamanhos de tela e pelos estados visuais, como listas, botões, menus e resultados.

O **JavaScript** executa as funcionalidades do projeto no navegador. Ele controla os quizzes, valida os formulários, faz o jogo da memória funcionar, permite pesquisar elementos e montar moléculas na BioQuântica, registra o progresso no `localStorage` e integra as consultas externas.

O **Python** serve como linguagem do servidor local incluído no projeto. Por meio da biblioteca padrão `http.server`, o arquivo `server.py` disponibiliza as páginas e impede o acesso direto ao arquivo `.env`, além de entregar ao frontend as configurações locais do Supabase.

O **Supabase Auth** oferece cadastro, login com e-mail e senha, confirmação de conta, recuperação de senha e autenticação pelo Google. A API do **GBIF** fornece ocorrências reais de espécies, enquanto o **ViaCEP** completa informações de endereço a partir do CEP informado no cadastro.

A biblioteca **Supabase JavaScript** conecta o frontend aos métodos de autenticação. Os recursos nativos do navegador, como DOM, Fetch API e `localStorage`, são usados para criar elementos dinamicamente, consultar APIs e salvar o progresso dos quizzes. O **Google Fonts** fornece as fontes da interface, e o **VS Code** é o ambiente de desenvolvimento utilizado para editar e executar o projeto.

## Executar localmente

### Requisitos

- Python 3;
- navegador moderno;
- conexão com a internet para Google Fonts, Supabase, GBIF e ViaCEP.

Na pasta do projeto, execute:

```bash
python server.py
```

Acesse:

```text
http://localhost:5500/index.html
```

O servidor Python bloqueia o acesso direto ao `.env`, permite os arquivos estáticos e fornece a configuração do Supabase em `/env-config`.

Também é possível usar o Live Server ou outra hospedagem estática. Nesse caso, o cliente consulta `supabase-config.js` e a autenticação não depende do endpoint `/env-config`.

### Configuração do Supabase

Opcionalmente, crie um arquivo `.env` na raiz do projeto:

```dotenv
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_PUBLISHABLE_KEY=sua_chave_publicavel
```

Ao iniciar `python server.py`, o servidor entrega esses valores em `/env-config` sem expô-los como arquivo estático. Para Live Server ou implantação estática, configure a mesma chave publicável em `supabase-config.js`.

O `.env` e as chaves `secret` ou `service_role` não devem ser enviados ao repositório ou colocados no código JavaScript do navegador.

## Supabase Auth

As mesmas configurações estão no `.env` local e podem ser usadas como override quando o site é servido por `python server.py`. O `.env` é ignorado pelo Git; mantenha os valores sincronizados com `supabase-config.js` ao trocar de projeto.

A autenticação usa o Supabase Auth para gerenciar usuários. O nome e o endereço informados no cadastro ficam nos metadados do usuário; não é necessária uma tabela SQL própria para este escopo. O progresso dos jogos continua salvo somente no navegador e não é sincronizado entre dispositivos.

No painel do Supabase, habilite o provedor de e-mail e senha. Configure as URLs de redirecionamento para incluir os endereços locais usados no desenvolvimento, como `http://localhost:5500/**` e `http://127.0.0.1:5500/**`.

Este projeto exige confirmação do e-mail antes do primeiro login. Após o cadastro, abra o link enviado pelo Supabase; se o e-mail não chegar, confira as configurações de SMTP e a caixa de spam. Contas criadas em outro projeto Supabase não podem autenticar neste projeto.

O login com Google é opcional. Para usá-lo, habilite o provedor Google no Supabase e configure as credenciais OAuth; use como callback a URL de retorno indicada pelo painel do Supabase para o projeto. A chave publicável pode ser usada no navegador; nunca use uma chave `secret` ou `service_role` no frontend.

## APIs e recursos externos

### GBIF

O arquivo `gbif.js` busca registros de espécies na API do GBIF. Ele cria os cards com o nome científico, local, ano e um link para o registro original.

Cada painel pode ser configurado pelos atributos `data-*` no HTML:

- `data-taxon-key`: taxa que será pesquisada;
- `data-country`: país opcional, usando o código do país;
- `data-unique-species`: permite mostrar espécies diferentes sem repetir nomes.

### ViaCEP

No cadastro, o CEP pode preencher automaticamente logradouro, bairro, cidade e estado.

## Estrutura principal

```text
index.html, atomos.html, ... Páginas HTML e conteúdo visual
style.css                       Estilos compartilhados e responsividade
script.js                       Navegação, formulários e validações gerais
database.js                     Operações de autenticação no Supabase
supabase-config.js              Inicialização do cliente Supabase
gbif.js                         Consulta e exibição de ocorrências do GBIF
jogos.js                        Dados dos quizzes e jogo da memória
conta.js                        Perfil e leitura do progresso local
*.js específicos                Animações e interações das páginas relacionadas
server.py                       Servidor local estático e endpoint de configuração
.env                            Configuração local privada do Supabase
```

## Dados e privacidade

O projeto usa duas formas de armazenamento:

- **Supabase Auth:** autentica usuários e guarda metadados como nome e endereço enviados no cadastro.
- **`localStorage`:** guarda somente o progresso dos jogos na chave `study_progress`, incluindo quantidade de desafios, acertos e percentual por matéria.

O progresso não é enviado ao Supabase e não é sincronizado entre navegadores ou dispositivos. Limpar os dados do site remove esse progresso.

## Solução de problemas

| Sintoma | Verificação |
|---|---|
| Página não abre no navegador | Confirme que o servidor está ativo em `http://localhost:5500` |
| Supabase não conecta | Confira `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` no `.env` ou em `supabase-config.js` |
| Cadastro confirmado, mas login não funciona | Confirme o provedor de e-mail no Supabase e abra o link de confirmação recebido |
| Login com Google não retorna | Habilite o provedor Google e configure a URL de callback do projeto |
| Dados do GBIF não aparecem | Verifique a conexão com a internet e o console do navegador |
| CEP não é preenchido | Confirme o formato de oito números e a disponibilidade da API ViaCEP |
| Progresso desapareceu | Dados locais podem ter sido removidos pelo navegador ou pelo modo privado |

## Publicação

O projeto pode ser publicado em uma hospedagem de arquivos estáticos, como GitHub Pages, Netlify ou Vercel.

Para hospedagem estática, mantenha a URL e a chave publicável em `supabase-config.js`. Configure no painel do Supabase as URLs autorizadas e os redirects correspondentes ao domínio de produção.

O servidor `server.py` não é necessário para arquivos estáticos e não deve ser usado com uma chave `secret` ou `service_role`. Para versões privadas ou servidores dinâmicos, mantenha credenciais sensíveis apenas no ambiente do servidor.
