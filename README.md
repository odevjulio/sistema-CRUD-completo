# TaskPro ✅

Sistema de gerenciamento de tarefas feito com HTML, CSS e JavaScript puro — sem frameworks, sem dependências.

---

## 📁 Estrutura de Arquivos

```
taskpro/
├── index.html   → Estrutura da página
├── style2.css   → Estilos e layout
└── app.js       → Toda a lógica do sistema
```

---

## 🚀 Como usar

1. Baixe os três arquivos na mesma pasta
2. Abra o `index.html` no navegador

Pronto. Não precisa instalar nada.

---

## ⚙️ Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| ✅ Criar tarefa | Clique em **Nova Tarefa** e preencha o formulário |
| ✏️ Editar tarefa | Clique no ícone de lápis na linha da tarefa |
| 🗑️ Excluir tarefa | Clique no ícone de lixeira (pede confirmação) |
| 👁️ Visualizar | Clique no ícone de olho para ver os detalhes |
| ☑️ Concluir | Marque o checkbox para marcar como concluída |
| 🔍 Buscar | Use a barra de busca por título ou descrição |
| 🔽 Filtrar | Filtre por status: Pendente, Em Progresso ou Concluída |
| 📊 Dashboard | Resumo automático com totais e taxa de conclusão |
| 📋 Visualizações | Alterne entre tabela e cards |
| 📄 Paginação | Navegue entre páginas, escolha 10, 20 ou 50 por página |

---

## 📝 Campos de uma Tarefa

- **Título** — obrigatório
- **Descrição** — opcional
- **Status** — Pendente / Em Progresso / Concluída
- **Prioridade** — Baixa / Média / Alta
- **Data de vencimento**
- **Atribuído a** — João Silva, Maria Santos ou Carlos Oliveira

---

## 📱 Responsivo

O sistema funciona em celular, tablet e desktop.

- Em telas pequenas a sidebar vira um menu lateral deslizante (botão ☰ no topo)
- Abaixo de 480px a visualização de tabela é substituída automaticamente pelos cards

---

## 🛠️ Personalização rápida

**Trocar as cores principais** → edite as variáveis no topo do `style2.css`:
```css
--color-primary: #5B7CFA;
--color-success: #31A24C;
--color-danger:  #DC2626;
```

**Adicionar usuários** → edite o array no select do `index.html` e o objeto `assignedLabel` no `app.js`:
```js
function assignedLabel(value) {
  return { 1: 'João Silva', 2: 'Maria Santos', 3: 'Carlos Oliveira' }[value] || '—';
}
```

**Mudar tarefas iniciais** → edite o array `State.tasks` no início do `app.js`.

---

## ⚠️ Observações

- Os dados ficam **apenas na memória** — ao recarregar a página voltam ao estado inicial
- Para salvar os dados de forma permanente seria necessário integrar com `localStorage` ou uma API