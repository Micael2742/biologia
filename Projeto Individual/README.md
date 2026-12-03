# Portal Científico

Este projeto reúne páginas de estudo de Biologia e Ciências em um único portal. Foi feito com HTML, CSS e JavaScript, sem framework ou processo de compilação.

O principal conteúdo é uma apresentação sobre recifes de coral, mas o site também possui matérias sobre átomos, células, Charles Darwin e seleção natural. Além das explicações, existem quizzes, jogos e uma área de progresso.

## O que tem no site

- Páginas educativas sobre recifes de coral, modelos atômicos, células, evolução e seleção natural.
- Cadastro e login com e-mail e senha, recuperação de senha e login opcional com Google.
- Consulta de ocorrências reais por meio da API do GBIF.
- Preenchimento de endereço pelo CEP usando ViaCEP.
- Quizzes de citologia, genética, ecologia e evolução.
- Jogo de memória com conceitos de biologia celular.
- Laboratório molecular chamado BioQuântica.
- Estatísticas simples de progresso guardadas no navegador.
- Layout responsivo para celular e computador.

## Páginas

- `index.html` - recifes de coral
- `atomos.html` - modelos atômicos
- `celulas.html` - biologia celular
- `darwin.html` - Charles Darwin
- `selecao-natural.html` - seleção natural
- `jogos.html` - quizzes e jogos
- `bioquantica.html` - laboratório molecular
- `login.html` - entrada na conta
- `cadastro.html` - criação da conta
- `conta.html` - perfil e progresso

## Tecnologias usadas

- HTML5
- CSS3
- JavaScript
- Supabase Auth
- API do GBIF
- ViaCEP
- Google Fonts
- Canvas API

## Como abrir o projeto

Para usar o servidor local incluído no projeto, com Python instalado execute na pasta:

```bash
python server.py
```

Depois, abra (recomendado):

```text
http://localhost:5500/index.html
```

O projeto também funciona com um servidor estático, como o Live Server do VS Code. A URL e a chave publicável ficam em `supabase-config.js`, pois esse tipo de servidor não consegue ler `.env`. A chave publicável foi feita para ser usada no frontend; nunca coloque uma chave `secret` ou `service_role` nesse arquivo.

É necessário ter internet para carregar as fontes e consultar as APIs externas.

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

## Arquivos principais

```text
index.html                  página principal
atomos.html                 modelos atômicos
celulas.html                biologia celular
darwin.html                 Charles Darwin
selecao-natural.html        teoria da seleção natural
jogos.html                  quizzes e memória celular
bioquantica.html            laboratório molecular
login.html                  login
cadastro.html               cadastro
conta.html                  perfil e progresso

style.css                   estilos compartilhados
script.js                   navegação e interações gerais
database.js                 operações de autenticação
supabase-config.js          configuração do cliente Supabase
gbif.js                     dados do GBIF
jogos.js                    quizzes e memória
conta.js                    leitura do progresso local
```

As páginas também possuem arquivos JavaScript próprios para animações e interações específicas.

## Progresso dos jogos

Os resultados dos quizzes são guardados no `localStorage` do navegador. Isso inclui:

- quantidade de desafios iniciados;
- acertos por matéria;
- porcentagem de acertos.

Esse progresso aparece na página `conta.html`. Como fica salvo apenas no navegador, ele não é compartilhado automaticamente entre computadores ou usuários.

## Publicação

O projeto pode ser enviado a qualquer hospedagem de arquivos estáticos, como GitHub Pages, Netlify ou Vercel.

Em produção, a configuração publicável em `supabase-config.js` também funciona em hospedagem estática. Se preferir injetar os valores pelo servidor, configure as mesmas variáveis no ambiente de hospedagem.
