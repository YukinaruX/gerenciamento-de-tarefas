# TaskFlow - Sistema de Gerenciamento de Tarefas

O **TaskFlow** é um sistema web responsivo e moderno para gerenciamento de tarefas do dia a dia. Desenvolvido como uma **Single Page Application (SPA)** usando tecnologias web nativas (**HTML5, CSS3, e JavaScript ES Modules**), ele dispensa a necessidade de frameworks robustos (como React ou Vue) para entregar uma experiência premium, rápida e com persistência de dados.

---

## 🚀 Tecnologias Utilizadas

1. **HTML5**: Estrutura semântica para acessibilidade e otimização de SEO.
2. **CSS3 (Custom Properties / Variáveis CSS)**: Sistema de design responsivo com suporte nativo a temas **Claro (Light)** e **Escuro (Dark)**, efeitos de *Glassmorphism* (`backdrop-filter`) e micro-animações interativas.
3. **JavaScript (ES Modules)**: Modularização nativa do código utilizando diretivas de `import` e `export`, garantindo que o escopo global do navegador permaneça limpo e facilitando a manutenção.
4. **LocalStorage**: Persistência de dados local segura para credenciais de usuários, controle de sessões ativas e isolamento de listas de tarefas por conta cadastrada.
5. **NPM & http-server**: Mínimo setup local para entrega estática segura das dependências modulares do JS (tratando restrições de CORS no protocolo `file://`).

---

## 🛠️ Arquitetura do Sistema e Estrutura de Pastas

O projeto adota uma estrutura modular focada em separação de responsabilidades (SoC - Separation of Concerns):

```
c:\gerenciamento-de-tarefas\
├── index.html                  # Interface SPA (Wrapper único)
├── package.json                # Configuração de dependências e script de execução
├── README.md                   # Documentação técnica do sistema (este arquivo)
├── assets/
│   ├── css/
│   │   ├── variables.css       # Tokens de design, cores HSL e declarações dos temas Light/Dark
│   │   ├── base.css            # Resets, grids estruturais e animações utilitárias (@keyframes)
│   │   ├── components.css      # Estilização de botões, modais, alertas de formulário e Toasts
│   │   ├── auth.css            # Formatação visual das telas de login e cadastro
│   │   ├── dashboard.css       # Grade do painel de controle e charts com anéis dinâmicos SVG
│   │   └── tasks.css           # Lista de cards, checkboxes customizados e barras de ferramentas
│   └── js/
│       ├── app.js              # Controlador principal da aplicação e rotas internas (SPA Router)
│       ├── storage.js          # Driver de acesso e escrita no localStorage (Isolamento por ID)
│       ├── auth.js             # Gerenciamento de sessão, login, cadastro e validações
│       ├── dashboard.js        # Consolidação de estatísticas, prazos e rendering de gráficos SVG
│       ├── tasks.js            # Regras do CRUD, buscas em texto, filtragem e desfazer exclusões
│       └── ui.js               # Utilitários globais de interface (Toasts animados e Modais)
```

### Decisões Arquiteturais Relevantes:
- **Navegação SPA Nativa**: A transição entre telas (Login, Cadastro, Dashboard, Tarefas) é orquestrada em JS manipulando a visibilidade no DOM (`.view-section` ativa) de forma síncrona.
- **Gráficos SVG Dinâmicos**: A taxa de conclusão de tarefas no Dashboard é renderizada através de um anel SVG interativo. O cálculo de preenchimento (`stroke-dashoffset`) é realizado dinamicamente no JavaScript com base no diâmetro do vetor.
- **Sincronização reativa via Custom Events**: Quando uma tarefa é modificada na tela de tarefas (ex: marcada como concluída ou excluída), o sistema dispara um evento global customizado (`taskStateChanged`). O Dashboard escuta esse evento e recalcula instantaneamente os gráficos e contadores sem precisar de recargas de página.
- **Isolamento de Dados**: As tarefas de cada usuário são armazenadas em chaves exclusivas vinculadas ao ID gerado no cadastro (`todo_tasks_{userId}`), impedindo vazamento de dados entre sessões.

---

## 🌟 Funcionalidades Detalhadas

1. **Autenticação Segura**:
   - Cadastro completo de novos usuários com verificação de unicidade (evita e-mails ou nomes de usuário duplicados).
   - Validações em tempo real com mensagens de alerta detalhadas (ex: senha muito curta, e-mail inválido, senhas divergentes).
   - Sessão ativa mantida localmente (`todo_active_session`), mantendo o login ativo mesmo após fechar o navegador.

2. **Dashboard de Produtividade**:
   - 4 Cartões estatísticos: Total de Tarefas, Concluídas, Pendentes (Em Andamento/Pendentes) e Atrasadas (tarefas não finalizadas cujo prazo venceu).
   - Gráfico de progresso circular dinâmico que calcula a taxa geral de eficiência.
   - Gráficos de barras que exibem o volume pendente por nível de prioridade (Alta, Média, Baixa).
   - Sessão de **Prazos Urgentes** exibindo de forma clara as próximas 5 tarefas com prazo mais apertado (e alertas visuais vermelhos para itens atrasados).

3. **CRUD Completo de Tarefas**:
   - Criação e Edição unificadas em um modal interativo (Título limitado a 80 caracteres, Descrição opcional, Prazo, Prioridade, Categoria e Status).
   - Checkbox estilizado para conclusão rápida direto no card da tarefa.
   - Exclusão com sistema de **Desfazer (Undo)**: Ao excluir uma tarefa, um Toast de aviso contendo a ação "Desfazer" permanece na tela por 4 segundos. Clicar em Desfazer restaura a tarefa imediatamente ao seu local de origem com as datas originais.

4. **Painel de Busca, Ordenação e Filtros**:
   - Campo de busca instantâneo filtrando em tempo real por termos presentes no título ou descrição da tarefa.
   - Filtros de seleção rápida por Status, Nível de Prioridade e Categoria.
   - Ordenação customizada: Prazo (Crescente/Decrescente), Prioridade (Alta->Baixa/Baixa->Alta) ou Título (A-Z/Z-A).
   - Alternador de visualização rápida em **Grade (Cards)** ou **Lista** com adaptação flexível.

5. **Dados de Integração (Seeds)**:
   - Para que o sistema não inicie vazio ao cadastrar um novo usuário, o driver carrega automaticamente 4 tarefas fictícias realistas que servem de demonstração imediata do Dashboard e das listagens de prazos.

---

## 🚀 Como Executar o Projeto Localmente

Devido ao uso de **JavaScript ES Modules** (`import`/`export`), o navegador exige que os arquivos sejam servidos via protocolo HTTP seguro (evitando erros de CORS disparados ao abrir o arquivo `index.html` diretamente da pasta do sistema).

Siga os passos abaixo para rodar o projeto:

### Pré-requisitos
Certifique-se de possuir o **Node.js** instalado em sua máquina.

### Execução

1. **Instalar Dependências**:
   No diretório do projeto (`c:\gerenciamento-de-tarefas`), abra o terminal e execute:
   ```bash
   npm install
   ```
   *(Este comando instalará o `http-server` local configurado no package.json).*

2. **Iniciar o Servidor de Desenvolvimento**:
   Inicie o servidor estático executando:
   ```bash
   npm run dev
   ```

3. **Acessar a Aplicação**:
   O terminal exibirá o endereço local para acesso. Abra seu navegador e navegue até:
   [http://localhost:3000](http://localhost:3000)

4. **Credenciais para Teste Rápido**:
   Você pode criar qualquer conta nova de usuário no formulário de Cadastro. O sistema se encarregará de preencher dados de exemplo automaticamente após o seu primeiro acesso.
