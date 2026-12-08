# InvestLab

InvestLab é uma plataforma web educacional e gamificada para simulação de investimentos.

O projeto foi criado para proporcionar uma experiência prática de educação financeira, permitindo que o participante monte uma carteira fictícia, analise diferentes investimentos, enfrente cenários econômicos e acompanhe as consequências de suas decisões ao longo do tempo.

## Objetivo

O InvestLab foi desenvolvido com finalidade exclusivamente educacional.

O participante pode:

- definir seu perfil;
- receber uma missão de investimento;
- analisar ativos fictícios;
- selecionar investimentos;
- montar sua carteira;
- distribuir seu capital;
- manter dinheiro em caixa;
- acompanhar rendimentos;
- reinvestir recursos;
- enfrentar crises e eventos econômicos;
- comprar, vender, manter ou rebalancear posições;
- acompanhar a carteira ao longo do tempo;
- receber um relatório final;
- revisar suas decisões;
- receber referências educacionais;
- visualizar seu Score do Investidor.

## Categorias

### Renda Fixa

- Tesouro Direto
- CDB
- LCI e LCA
- Poupança
- LC
- LF
- CRI
- CRA
- Debêntures

### Renda Variável

- Ações
- FIIs
- ETFs
- BDRs

### Fundos e Alternativos

- Fundos de Investimento
- Previdência Privada
- Criptomoedas
- Imóveis

## Simulação

Os ativos, empresas, instituições, preços, indicadores e eventos apresentados no InvestLab são fictícios.

A simulação pode incluir:

- crescimento econômico;
- recessões;
- inflação;
- mudanças de juros;
- crises de crédito;
- crises imobiliárias;
- eventos corporativos;
- redução de dividendos;
- recuperação de empresas;
- defaults;
- falências fictícias;
- períodos de alta e queda do mercado.

O participante precisa tomar decisões sem conhecer antecipadamente os acontecimentos futuros.

## Jornada

O fluxo principal é:

Perfil
→ Missão
→ Mercado
→ Seleção de ativos
→ Montagem da carteira
→ Simulação
→ Eventos
→ Decisões
→ Relatório
→ Score

## Score do Investidor

O resultado financeiro não é o único elemento considerado.

O InvestLab também considera aspectos educacionais como:

- diversificação;
- gestão de risco;
- coerência com o perfil;
- utilização de caixa;
- decisões durante eventos;
- justificativas;
- reinvestimento;
- resultado ajustado ao risco.

## Tecnologias

- Next.js
- React
- TypeScript
- Tailwind CSS
- Git
- GitHub
- Supabase Auth e Postgres com RLS para turmas

## Executando localmente

Instale as dependências:

```bash
npm install
```

Execute o ambiente de desenvolvimento:

```bash
npm run dev
```

Depois abra:

http://localhost:3000

Para validar a aplicação:

```bash
npm run lint
npm run build
```

## Painel do Professor

1. Crie um projeto Supabase e copie sua Project URL e publishable/anon key para
   `.env.local`, usando `.env.example` como modelo. Não use a `service_role` key
   no navegador ou neste projeto.
2. Aplique `supabase/migrations/20261208000000_teacher_classrooms.sql` no banco
   do projeto Supabase.
3. Crie/convide as contas de professor e aluno pelo Supabase Auth. O gatilho da
   migração cria todo perfil novo com o papel `student`; não existe cadastro
   público que possa conceder papel de professor.
4. Promova somente as contas autorizadas usando o SQL Editor do Supabase:

   ```sql
   update public.profiles
   set role = 'teacher'
   where id = (
     select id
     from auth.users
     where email = 'professor@exemplo.com'
   );
   ```

5. Inicie o InvestLab. Professores entram em `/professor`; alunos entram em
   `/turma` e usam o código recebido. Ao iniciar a jornada pela área da turma,
   o capital e a semente configurados são aplicados. O prazo é armazenado como
   configuração, sem alterar o horizonte atual de 10 anos. O status é
   sincronizado sem enviar o rascunho local, XP, conquistas ou carteira.

As telas e Server Actions verificam a sessão e o perfil, e as políticas RLS
restringem a leitura de turmas e participantes ao professor responsável ou ao
próprio aluno. O prazo e a semente da turma ficam armazenados para esta etapa;
a simulação atual mantém seu horizonte e cálculos existentes.

## Aviso

O InvestLab é uma ferramenta de educação financeira.

Todos os ativos, empresas, instituições, indicadores, cenários e resultados são fictícios.

O conteúdo apresentado não constitui recomendação, oferta ou indicação de compra ou venda de investimentos.

## Autor

**Silas Ribeiro da Silveira**

Criador e desenvolvedor do InvestLab.

## Licença e uso

Os direitos sobre o projeto pertencem ao autor. A definição de uma licença de código aberto poderá ser feita posteriormente.
