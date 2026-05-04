/* ═══════════════════════════════════════════════════════════════════════════
   TASKPRO - JAVASCRIPT FUNCIONAL
   Gerenciamento de estado, navegação, CRUD de tarefas, modal, toasts e filtros
   ═══════════════════════════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────────────────────────────
   1. ESTADO GLOBAL DA APLICAÇÃO
   ───────────────────────────────────────────────────────────────────────── */

const State = {
  tasks: [
    {
      id: 1,
      title: 'Redesenhar interface do dashboard',
      description: 'Melhorar UX/UI com base no feedback dos usuários',
      status: 'pending',
      priority: 'high',
      due_date: '2024-05-23',
      assigned_to: '1',
    },
    {
      id: 2,
      title: 'Implementar sistema de notificações',
      description: 'Desenvolver backend para notificações em tempo real',
      status: 'in-progress',
      priority: 'high',
      due_date: '2024-05-20',
      assigned_to: '2',
    },
    {
      id: 3,
      title: 'Otimizar performance do banco de dados',
      description: 'Adicionar índices e otimizar queries lentas',
      status: 'completed',
      priority: 'medium',
      due_date: '2024-05-15',
      assigned_to: '3',
    },
    {
      id: 4,
      title: 'Testar casos de uso críticos',
      description: 'Realizar testes manuais de funcionalidades principais',
      status: 'pending',
      priority: 'low',
      due_date: '2024-05-25',
      assigned_to: '1',
    },
    {
      id: 5,
      title: 'Revisar documento de requisitos',
      description: 'Revisar e aprovar documento de requisitos do projeto A',
      status: 'pending',
      priority: 'high',
      due_date: '2024-05-18',
      assigned_to: '2',
    },
    {
      id: 6,
      title: 'Implementar autenticação OAuth2',
      description: 'Integrar autenticação OAuth2 no módulo de login',
      status: 'completed',
      priority: 'high',
      due_date: '2024-05-10',
      assigned_to: '1',
    },
  ],
  nextId: 7,
  currentSection: 'dashboard',
  editingTaskId: null,
  currentView: 'table',
  searchQuery: '',
  statusFilter: '',
  currentPage: 1,
  itemsPerPage: 20,
  sidebarOpen: false,
};

/* ─────────────────────────────────────────────────────────────────────────
   2. UTILITÁRIOS
   ───────────────────────────────────────────────────────────────────────── */

const $ = (selector, ctx = document) => ctx.querySelector(selector);
const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [year, month, day] = dateStr.split('-');
  const months = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ];
  return `${parseInt(day)} de ${months[parseInt(month) - 1]}, ${year}`;
}

function statusLabel(status) {
  return { pending: 'Pendente', 'in-progress': 'Em Progresso', completed: 'Concluída' }[status] || status;
}

function statusBadgeClass(status) {
  return { pending: 'badge-pending', 'in-progress': 'badge-in-progress', completed: 'badge-completed' }[status] || '';
}

function priorityLabel(priority) {
  return { low: 'Baixa', medium: 'Média', high: 'Alta' }[priority] || priority;
}

function priorityClass(priority) {
  return { low: 'priority-low', medium: 'priority-medium', high: 'priority-high' }[priority] || '';
}

function assignedLabel(value) {
  return { 1: 'João Silva', 2: 'Maria Santos', 3: 'Carlos Oliveira' }[value] || '—';
}

/* ─────────────────────────────────────────────────────────────────────────
   3. TOASTS
   ───────────────────────────────────────────────────────────────────────── */

function showToast(type = 'success', message = '') {
  const toastId = type === 'success' ? 'success' : 'error';
  const toast = $(`[data-toast-id="${toastId}"]`);
  if (!toast) return;

  if (message) toast.querySelector('span').textContent = message;
  toast.classList.remove('hidden');

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

/* ─────────────────────────────────────────────────────────────────────────
   4. MODAL
   ───────────────────────────────────────────────────────────────────────── */

function openModal(taskId = null) {
  const overlay = $('[data-modal-id="task-form"]');
  const form    = $('[data-form-id="task-form"]');
  const title   = $('.modal-title');

  form.reset();
  State.editingTaskId = null;

  if (taskId !== null) {
    const task = State.tasks.find(t => t.id === taskId);
    if (!task) return;
    State.editingTaskId = taskId;
    title.textContent = 'Editar Tarefa';
    form.elements['title'].value       = task.title;
    form.elements['description'].value = task.description || '';
    form.elements['status'].value      = task.status;
    form.elements['priority'].value    = task.priority || '';
    form.elements['due_date'].value    = task.due_date || '';
    form.elements['assigned_to'].value = task.assigned_to || '';
  } else {
    title.textContent = 'Nova Tarefa';
  }

  overlay.classList.remove('hidden');
  setTimeout(() => form.elements['title'].focus(), 50);
}

function closeModal() {
  const overlay = $('[data-modal-id="task-form"]');
  overlay.classList.add('hidden');
  State.editingTaskId = null;
}

/* ─────────────────────────────────────────────────────────────────────────
   5. CRUD DE TAREFAS
   ───────────────────────────────────────────────────────────────────────── */

function saveTask(formData) {
  const data = {
    title:       formData.get('title').trim(),
    description: formData.get('description').trim(),
    status:      formData.get('status'),
    priority:    formData.get('priority'),
    due_date:    formData.get('due_date'),
    assigned_to: formData.get('assigned_to'),
  };

  if (!data.title) {
    showToast('error', 'O título da tarefa é obrigatório.');
    return false;
  }

  if (State.editingTaskId !== null) {
    const idx = State.tasks.findIndex(t => t.id === State.editingTaskId);
    if (idx !== -1) State.tasks[idx] = { ...State.tasks[idx], ...data };
    showToast('success', 'Tarefa atualizada com sucesso!');
  } else {
    State.tasks.unshift({ id: State.nextId++, ...data });
    showToast('success', 'Tarefa criada com sucesso!');
  }

  closeModal();
  renderAll();
  return true;
}

function deleteTask(taskId) {
  if (!confirm('Tem certeza que deseja excluir esta tarefa?')) return;
  State.tasks = State.tasks.filter(t => t.id !== taskId);
  showToast('success', 'Tarefa excluída com sucesso!');
  renderAll();
}

function toggleTaskComplete(taskId, checked) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;
  task.status = checked ? 'completed' : 'pending';
  renderAll();
}

/* ─────────────────────────────────────────────────────────────────────────
   6. FILTRAGEM E PAGINAÇÃO
   ───────────────────────────────────────────────────────────────────────── */

function getFilteredTasks() {
  return State.tasks.filter(task => {
    const q = State.searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      task.title.toLowerCase().includes(q) ||
      (task.description && task.description.toLowerCase().includes(q));
    const matchesStatus = !State.statusFilter || task.status === State.statusFilter;
    return matchesSearch && matchesStatus;
  });
}

function getPaginatedTasks(tasks) {
  const start = (State.currentPage - 1) * State.itemsPerPage;
  return tasks.slice(start, start + State.itemsPerPage);
}

/* ─────────────────────────────────────────────────────────────────────────
   7. SVG ICONS (inline reutilizáveis)
   ───────────────────────────────────────────────────────────────────────── */

const icons = {
  eye: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
  edit: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`,
};

/* ─────────────────────────────────────────────────────────────────────────
   8. RENDERIZAÇÃO - TABELA
   ───────────────────────────────────────────────────────────────────────── */

function renderTable(tasks) {
  const tbody = $('.tasks-table tbody');
  if (!tbody) return;

  if (tasks.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--color-neutral-400)">Nenhuma tarefa encontrada.</td></tr>`;
    return;
  }

  tbody.innerHTML = tasks.map(task => {
    const isCompleted = task.status === 'completed';
    return `
      <tr class="table-row" data-task-id="${task.id}">
        <td class="col-checkbox">
          <input type="checkbox" class="checkbox-input task-toggle" data-id="${task.id}" ${isCompleted ? 'checked' : ''}>
        </td>
        <td class="col-title">
          <div class="task-cell ${isCompleted ? 'completed' : ''}">
            <h4>${escapeHtml(task.title)}</h4>
            <p>${escapeHtml(task.description || '')}</p>
          </div>
        </td>
        <td class="col-status">
          <span class="badge ${statusBadgeClass(task.status)}">${statusLabel(task.status)}</span>
        </td>
        <td class="col-priority">
          <span class="priority-label ${priorityClass(task.priority)}">${priorityLabel(task.priority)}</span>
        </td>
        <td class="col-date">${formatDate(task.due_date)}</td>
        <td class="col-actions">
          <button class="btn-icon" title="Visualizar" data-action="view-task" data-id="${task.id}">${icons.eye}</button>
          <button class="btn-icon" title="Editar" data-action="edit-task" data-id="${task.id}">${icons.edit}</button>
          <button class="btn-icon btn-icon-danger" title="Deletar" data-action="delete-task" data-id="${task.id}">${icons.trash}</button>
        </td>
      </tr>`;
  }).join('');
}

/* ─────────────────────────────────────────────────────────────────────────
   9. RENDERIZAÇÃO - CARDS
   ───────────────────────────────────────────────────────────────────────── */

function renderCards(tasks) {
  const container = $('.tasks-cards');
  if (!container) return;

  if (tasks.length === 0) {
    container.innerHTML = `<p style="color:var(--color-neutral-400);text-align:center;padding:2rem">Nenhuma tarefa encontrada.</p>`;
    return;
  }

  container.innerHTML = tasks.map(task => `
    <div class="task-card" data-task-id="${task.id}">
      <div class="card-header">
        <h3 class="card-title">${escapeHtml(task.title)}</h3>
        <span class="badge ${statusBadgeClass(task.status)}">${statusLabel(task.status)}</span>
      </div>
      <p class="card-description">${escapeHtml(task.description || '')}</p>
      <div class="card-meta">
        <span class="priority-label ${priorityClass(task.priority)}">${priorityLabel(task.priority)}</span>
        <span class="card-date">${formatDate(task.due_date)}</span>
      </div>
      <div class="card-actions">
        <button class="btn-icon" title="Editar" data-action="edit-task" data-id="${task.id}">${icons.edit}</button>
        <button class="btn-icon btn-icon-danger" title="Deletar" data-action="delete-task" data-id="${task.id}">${icons.trash}</button>
      </div>
    </div>`
  ).join('');
}

/* ─────────────────────────────────────────────────────────────────────────
   10. RENDERIZAÇÃO - DASHBOARD
   ───────────────────────────────────────────────────────────────────────── */

function renderDashboard() {
  const total     = State.tasks.length;
  const completed = State.tasks.filter(t => t.status === 'completed').length;
  const pending   = State.tasks.filter(t => t.status !== 'completed').length;
  const rate      = total > 0 ? Math.round((completed / total) * 100) : 0;

  const cards = $$('.stat-card');
  if (cards.length >= 4) {
    cards[0].querySelector('.stat-value').textContent = total;
    cards[1].querySelector('.stat-value').textContent = pending;
    cards[2].querySelector('.stat-value').textContent = completed;
    cards[3].querySelector('.stat-value').textContent = `${rate}%`;

    cards[0].querySelector('.stat-change').innerHTML = `<span>↑</span> ${State.tasks.filter(t => t.id >= State.nextId - 3).length} novas esta semana`;
    cards[2].querySelector('.stat-change').innerHTML = `<span>↑</span> ${rate}% de conclusão`;
    cards[3].querySelector('.stat-change').innerHTML = `<span>↑</span> ${rate >= 57 ? rate - 57 : 0}% acima da meta`;
  }

  // Últimas 2 tarefas no dashboard
  const recent = State.tasks.slice(0, 2);
  const list   = $('.tasks-list');
  if (!list) return;

  list.innerHTML = recent.map(task => {
    const isCompleted = task.status === 'completed';
    const cbId = `dash-task-${task.id}`;
    return `
      <div class="task-item" data-task-id="${task.id}">
        <div class="task-checkbox">
          <input type="checkbox" id="${cbId}" class="checkbox-input task-toggle" data-id="${task.id}" ${isCompleted ? 'checked' : ''}>
          <label for="${cbId}"></label>
        </div>
        <div class="task-content">
          <h4 class="task-title ${isCompleted ? 'completed' : ''}">${escapeHtml(task.title)}</h4>
          <p class="task-description">${escapeHtml(task.description || '')}</p>
        </div>
        <div class="task-meta">
          <span class="badge ${statusBadgeClass(task.status)}">${statusLabel(task.status)}</span>
          <span class="priority-label ${priorityClass(task.priority)}">${priorityLabel(task.priority)}</span>
        </div>
        <div class="task-actions">
          <button class="btn-icon" title="Editar" data-action="edit-task" data-id="${task.id}">${icons.edit}</button>
          <button class="btn-icon btn-icon-danger" title="Deletar" data-action="delete-task" data-id="${task.id}">${icons.trash}</button>
        </div>
      </div>`;
  }).join('');
}

/* ─────────────────────────────────────────────────────────────────────────
   11. RENDERIZAÇÃO - PAGINAÇÃO
   ───────────────────────────────────────────────────────────────────────── */

function renderPagination(total) {
  const totalPages = Math.max(1, Math.ceil(total / State.itemsPerPage));
  if (State.currentPage > totalPages) State.currentPage = totalPages;

  const info    = $('.pagination-info span');
  const prevBtn = $('.btn-pagination:first-child');
  const nextBtn = $('.btn-pagination:last-child');

  if (info)    info.innerHTML = `Página <strong>${State.currentPage}</strong> de <strong>${totalPages}</strong>`;
  if (prevBtn) prevBtn.disabled = State.currentPage <= 1;
  if (nextBtn) nextBtn.disabled = State.currentPage >= totalPages;
}

/* ─────────────────────────────────────────────────────────────────────────
   12. RENDERIZAÇÃO GERAL
   ───────────────────────────────────────────────────────────────────────── */

function renderAll() {
  const filtered  = getFilteredTasks();
  const paginated = getPaginatedTasks(filtered);

  renderDashboard();
  renderTable(paginated);
  renderCards(paginated);
  renderPagination(filtered.length);
  syncViewToggle();
  updateSelectAll();

  // Sincronizar busca global do header
  const headerSearch = $('.search-input');
  if (headerSearch && headerSearch.value !== State.searchQuery) {
    headerSearch.value = State.searchQuery;
  }
}

function syncViewToggle() {
  const tableContainer = $('.table-view-container');
  const cardsContainer = $('.cards-view-container');
  const viewBtns       = $$('.view-btn');

  viewBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === State.currentView);
  });

  if (tableContainer) tableContainer.classList.toggle('hidden', State.currentView !== 'table');
  if (cardsContainer) {
    cardsContainer.classList.toggle('hidden', State.currentView !== 'cards');
    cardsContainer.classList.toggle('active', State.currentView === 'cards');
  }
}

function updateSelectAll() {
  const selectAll = $('.checkbox-all');
  if (!selectAll) return;
  const all  = $$('.tasks-table .task-toggle');
  const done = all.filter(c => c.checked);
  selectAll.checked       = all.length > 0 && done.length === all.length;
  selectAll.indeterminate = done.length > 0 && done.length < all.length;
}

/* ─────────────────────────────────────────────────────────────────────────
   13. NAVEGAÇÃO - SEÇÕES
   ───────────────────────────────────────────────────────────────────────── */

function navigateTo(section) {
  State.currentSection = section;

  // Ativar seção correta no main
  $$('.dashboard-section, .tasks-section').forEach(s => s.classList.remove('active'));

  if (section === 'dashboard') {
    $('.dashboard-section')?.classList.add('active');
  } else if (section === 'tasks') {
    $('.tasks-section')?.classList.add('active');
  }

  // Marcar nav-item ativo
  $$('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.section === section);
  });

  closeSidebar();
  renderAll();
}

/* ─────────────────────────────────────────────────────────────────────────
   14. SIDEBAR MOBILE
   ───────────────────────────────────────────────────────────────────────── */

function toggleSidebar() {
  State.sidebarOpen = !State.sidebarOpen;
  $('.sidebar')?.classList.toggle('open', State.sidebarOpen);
}

function closeSidebar() {
  State.sidebarOpen = false;
  $('.sidebar')?.classList.remove('open');
}

/* ─────────────────────────────────────────────────────────────────────────
   15. SEGURANÇA - ESCAPE HTML
   ───────────────────────────────────────────────────────────────────────── */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ─────────────────────────────────────────────────────────────────────────
   16. MODAL DE VISUALIZAÇÃO DE TAREFA
   ───────────────────────────────────────────────────────────────────────── */

function viewTask(taskId) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;

  // Reutiliza modal com campos readonly
  openModal(taskId);
  const form = $('[data-form-id="task-form"]');
  $$('input, textarea, select', form).forEach(el => el.setAttribute('disabled', true));
  $('.modal-title').textContent = 'Detalhes da Tarefa';

  const saveBtn = form.querySelector('[type="submit"]');
  if (saveBtn) saveBtn.style.display = 'none';

  const overlay = $('[data-modal-id="task-form"]');
  overlay._viewOnly = true;
}

/* ─────────────────────────────────────────────────────────────────────────
   17. EVENT LISTENERS - DELEGAÇÃO DE EVENTOS
   ───────────────────────────────────────────────────────────────────────── */

function bindEvents() {

  // ── Sidebar toggle (mobile) ──
  $('.sidebar-toggle')?.addEventListener('click', toggleSidebar);

  // ── Click fora da sidebar fecha ──
  document.addEventListener('click', e => {
    if (
      State.sidebarOpen &&
      !e.target.closest('.sidebar') &&
      !e.target.closest('.sidebar-toggle')
    ) closeSidebar();
  });

  // ── Navegação sidebar ──
  $$('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.section || 'dashboard'));
  });

  // ── "Ver todas" no dashboard ──
  $('.link-secondary')?.addEventListener('click', e => {
    e.preventDefault();
    navigateTo('tasks');
  });

  // ── Botões "Nova Tarefa" ──
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="new-task"]');
    if (btn) {
      // Reativar campos se modal estava em modo leitura
      _resetModalFields();
      openModal();
    }
  });

  // ── Fechar modal ──
  document.addEventListener('click', e => {
    if (
      e.target.closest('[data-action="close-modal"]') ||
      e.target.closest('[data-action="cancel-form"]') ||
      e.target === $('[data-modal-id="task-form"]')
    ) {
      _resetModalFields();
      closeModal();
    }
  });

  // ── ESC fecha modal ──
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      _resetModalFields();
      closeModal();
    }
  });

  // ── Submit do formulário ──
  $('[data-form-id="task-form"]')?.addEventListener('submit', e => {
    e.preventDefault();
    saveTask(new FormData(e.target));
  });

  // ── Editar tarefa ──
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="edit-task"]');
    if (btn) {
      _resetModalFields();
      openModal(parseInt(btn.dataset.id));
    }
  });

  // ── Deletar tarefa ──
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="delete-task"]');
    if (btn) deleteTask(parseInt(btn.dataset.id));
  });

  // ── Visualizar tarefa ──
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="view-task"]');
    if (btn) viewTask(parseInt(btn.dataset.id));
  });

  // ── Toggle checkbox individual ──
  document.addEventListener('change', e => {
    if (e.target.classList.contains('task-toggle')) {
      toggleTaskComplete(parseInt(e.target.dataset.id), e.target.checked);
    }
  });

  // ── Selecionar todas as tarefas ──
  document.addEventListener('change', e => {
    if (e.target.classList.contains('checkbox-all')) {
      $$('.tasks-table .task-toggle').forEach(cb => {
        cb.checked = e.target.checked;
        toggleTaskComplete(parseInt(cb.dataset.id), e.target.checked);
      });
    }
  });

  // ── Busca na seção de tarefas ──
  $('.search-field')?.addEventListener('input', e => {
    State.searchQuery = e.target.value;
    State.currentPage = 1;
    renderAll();
    // Sincronizar header search
    const headerSearch = $('.search-input');
    if (headerSearch) headerSearch.value = e.target.value;
  });

  // ── Busca no header ──
  $('.search-input')?.addEventListener('input', e => {
    State.searchQuery = e.target.value;
    State.currentPage = 1;
    renderAll();
    // Sincronizar campo da seção
    const sectionSearch = $('.search-field');
    if (sectionSearch) sectionSearch.value = e.target.value;
  });

  // ── Filtro de status ──
  $('.filter-select')?.addEventListener('change', e => {
    State.statusFilter = e.target.value;
    State.currentPage  = 1;
    renderAll();
  });

  // ── Toggle de visualização (tabela / cards) ──
  document.addEventListener('click', e => {
    const btn = e.target.closest('.view-btn');
    if (btn && btn.dataset.view) {
      State.currentView = btn.dataset.view;
      syncViewToggle();
    }
  });

  // ── Paginação ──
  document.addEventListener('click', e => {
    const btn = e.target.closest('.btn-pagination');
    if (!btn || btn.disabled) return;
    const filtered   = getFilteredTasks();
    const totalPages = Math.ceil(filtered.length / State.itemsPerPage);
    if (btn.textContent.includes('Anterior') && State.currentPage > 1) {
      State.currentPage--;
      renderAll();
    } else if (btn.textContent.includes('Próximo') && State.currentPage < totalPages) {
      State.currentPage++;
      renderAll();
    }
  });

  // ── Items por página ──
  $('.pagination-select')?.addEventListener('change', e => {
    State.itemsPerPage = parseInt(e.target.value);
    State.currentPage  = 1;
    renderAll();
  });

  // ── Logout ──
  $('.logout-btn')?.addEventListener('click', () => {
    if (confirm('Deseja realmente sair?')) {
      showToast('success', 'Sessão encerrada. Até logo!');
      setTimeout(() => {
        alert('Redirecionando para o login...\n(Integre com seu sistema de autenticação)');
      }, 1500);
    }
  });

  // ── Notificações ──
  $('.notification-btn')?.addEventListener('click', () => {
    showToast('success', 'Você tem 2 notificações pendentes.');
  });

  // ── Botão de perfil ──
  $('.profile-btn')?.addEventListener('click', () => {
    showToast('success', 'Perfil: João Silva');
  });
}

/* ─────────────────────────────────────────────────────────────────────────
   18. RESET CAMPOS DO MODAL
   ───────────────────────────────────────────────────────────────────────── */

function _resetModalFields() {
  const form    = $('[data-form-id="task-form"]');
  const overlay = $('[data-modal-id="task-form"]');
  if (!form) return;

  $$('input, textarea, select', form).forEach(el => el.removeAttribute('disabled'));

  const saveBtn = form.querySelector('[type="submit"]');
  if (saveBtn) saveBtn.style.display = '';

  if (overlay) overlay._viewOnly = false;
}

/* ─────────────────────────────────────────────────────────────────────────
   19. INICIALIZAÇÃO
   ───────────────────────────────────────────────────────────────────────── */

function init() {
  bindEvents();
  navigateTo('dashboard');
  console.log('%c TaskPro iniciado ✔', 'color:#5B7CFA;font-weight:bold;font-size:14px');
}

document.addEventListener('DOMContentLoaded', init);
