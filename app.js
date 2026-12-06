(() => {
  'use strict';

  const STORE_KEY = 'pocketledger-data-v1';
  const categories = {
    expense: [
      { name: 'Food & dining', icon: '☕', color: '#78a986' },
      { name: 'Transport', icon: '↗', color: '#e5ad7f' },
      { name: 'Shopping', icon: '◇', color: '#8f9fc0' },
      { name: 'Bills & utilities', icon: '⌂', color: '#c48db0' },
      { name: 'Entertainment', icon: '♫', color: '#d8bd68' },
      { name: 'Health', icon: '♡', color: '#79b5b0' },
      { name: 'Other', icon: '✳', color: '#a8aaa4' }
    ],
    income: [
      { name: 'Salary', icon: '▤' }, { name: 'Freelance', icon: '✦' },
      { name: 'Gift', icon: '♡' }, { name: 'Investment', icon: '↗' }, { name: 'Other', icon: '✳' }
    ]
  };
  const budgetIcons = { 'Food & dining': '☕', Transport: '↗', Shopping: '◇', 'Bills & utilities': '⌂', Entertainment: '♫', Health: '♡', Other: '✳' };
  const colors = ['#78a986', '#e5ad7f', '#8f9fc0', '#c48db0', '#d8bd68', '#79b5b0', '#a8aaa4'];
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const money = value => currency.format(Number(value) || 0);
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const dateAgo = days => { const date = new Date(); date.setDate(date.getDate() - days); return date.toISOString().slice(0, 10); };
  const demoData = () => ({
    demo: true,
    transactions: [
      { id: 'd1', type: 'income', description: 'Monthly salary', category: 'Salary', amount: 4200, date: dateAgo(1) },
      { id: 'd2', type: 'expense', description: 'Weekly groceries', category: 'Food & dining', amount: 86.4, date: dateAgo(2) },
      { id: 'd3', type: 'expense', description: 'Monthly phone bill', category: 'Bills & utilities', amount: 48, date: dateAgo(4) },
      { id: 'd4', type: 'expense', description: 'Train pass', category: 'Transport', amount: 65, date: dateAgo(6) },
      { id: 'd5', type: 'income', description: 'Design project', category: 'Freelance', amount: 320, date: dateAgo(8) },
      { id: 'd6', type: 'expense', description: 'Dinner with friends', category: 'Food & dining', amount: 54.5, date: dateAgo(9) },
      { id: 'd7', type: 'expense', description: 'New headphones', category: 'Shopping', amount: 89.99, date: dateAgo(12) },
      { id: 'd8', type: 'expense', description: 'Movie night', category: 'Entertainment', amount: 31, date: dateAgo(15) }
    ],
    budgets: [
      { id: 'b1', category: 'Food & dining', limit: 500 }, { id: 'b2', category: 'Transport', limit: 220 },
      { id: 'b3', category: 'Shopping', limit: 300 }, { id: 'b4', category: 'Bills & utilities', limit: 450 }
    ],
    goals: [
      { id: 'g1', name: 'Weekend getaway', icon: '🏕️', target: 1200, saved: 680, deadline: '' },
      { id: 'g2', name: 'Rainy day fund', icon: '☂️', target: 3000, saved: 1250, deadline: '' }
    ]
  });
  let state;
  try { state = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (_) { state = null; }
  if (!state || !Array.isArray(state.transactions) || !Array.isArray(state.budgets) || !Array.isArray(state.goals)) state = demoData();
  const persist = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) { showToast('Could not save on this device.'); } };
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const safe = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const fmtDate = date => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${date}T12:00:00`));
  const isThisMonth = date => { const d = new Date(`${date}T12:00:00`), now = new Date(); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth(); };
  const currentMonthTransactions = () => state.transactions.filter(t => isThisMonth(t.date));
  const amountByType = (transactions, type) => transactions.filter(t => t.type === type).reduce((sum, t) => sum + Number(t.amount), 0);
  const categoryIcon = name => [...categories.expense, ...categories.income].find(item => item.name === name)?.icon || '✳';
  const monthName = date => new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date);

  function showToast(message) {
    const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
    clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 2400);
  }
  function spentFor(category) { return currentMonthTransactions().filter(t => t.type === 'expense' && t.category === category).reduce((sum, t) => sum + Number(t.amount), 0); }
  function progressClass(percent) { return percent >= 100 ? 'over' : percent >= 80 ? 'warning' : ''; }
  function progressMarkup(value, total) { const percent = total > 0 ? Math.min(value / total * 100, 100) : 0; return `<div class="progress-track"><span class="${progressClass(value / (total || 1) * 100)}" style="width:${percent}%"></span></div>`; }

  function renderOverview() {
    const allIncome = amountByType(state.transactions, 'income'), allExpenses = amountByType(state.transactions, 'expense');
    const month = currentMonthTransactions(), income = amountByType(month, 'income'), expenses = amountByType(month, 'expense');
    const budgetTotal = state.budgets.reduce((sum, budget) => sum + Number(budget.limit), 0);
    $('#totalBalance').textContent = money(allIncome - allExpenses);
    $('#monthlyIncome').textContent = money(income);
    $('#monthlyExpenses').textContent = money(expenses);
    $('#leftToSpend').textContent = money(Math.max(0, budgetTotal - expenses));
    $('#spendNote').textContent = budgetTotal ? `of ${money(budgetTotal)} in monthly budgets` : 'Add a budget to set a spending limit';
    $('#monthLabel span').textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date());
    $('#todayLabel').textContent = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase();
    $('#demoNote').classList.toggle('hidden', !state.demo);
    renderCashflow(); renderSpending(); renderRecent(); renderBudgetPreview(); renderGoalPreview();
  }
  function renderCashflow() {
    const canvas = $('#cashflowChart'), rect = canvas.getBoundingClientRect(), ratio = window.devicePixelRatio || 1;
    if (!rect.width || !rect.height) return;
    canvas.width = Math.round(rect.width * ratio); canvas.height = Math.round(rect.height * ratio);
    const ctx = canvas.getContext('2d'); ctx.scale(ratio, ratio);
    const width = rect.width, height = rect.height, left = 30, right = 8, top = 9, bottom = 25;
    const dates = Array.from({ length: 6 }, (_, index) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - index)); return d; });
    const points = dates.map(date => {
      const tx = state.transactions.filter(t => { const d = new Date(`${t.date}T12:00:00`); return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear(); });
      return { label: monthName(date), income: amountByType(tx, 'income'), expense: amountByType(tx, 'expense') };
    });
    const max = Math.max(100, ...points.flatMap(p => [p.income, p.expense])) * 1.18;
    const plotH = height - top - bottom, plotW = width - left - right;
    ctx.font = '9px DM Sans, sans-serif'; ctx.textBaseline = 'middle';
    for (let i = 0; i <= 3; i++) {
      const y = top + plotH * i / 3; ctx.strokeStyle = '#eef1ed'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(width - right, y); ctx.stroke();
      ctx.fillStyle = '#a4ada6'; const label = i === 0 ? money(max).replace('.00', '') : i === 3 ? '$0' : money(max * (1 - i / 3)).replace('.00', ''); ctx.textAlign = 'right'; ctx.fillText(label, left - 6, y);
    }
    const groupW = plotW / points.length, barW = Math.min(13, groupW * .25);
    points.forEach((point, index) => {
      const center = left + groupW * (index + .5);
      [[point.income, '#77a984', -barW / 2 - 1], [point.expense, '#e8b38f', barW / 2 + 1]].forEach(([value, color, offset]) => {
        const barH = Math.max(2, value / max * plotH); ctx.fillStyle = color; roundRect(ctx, center + offset, top + plotH - barH, barW, barH, 3); ctx.fill();
      });
      ctx.fillStyle = '#98a29a'; ctx.textAlign = 'center'; ctx.fillText(point.label, center, height - 10);
    });
  }
  function roundRect(ctx, x, y, width, height, radius) { ctx.beginPath(); ctx.roundRect(x, y, width, height, [radius, radius, 0, 0]); }
  function renderSpending() {
    const totals = {};
    currentMonthTransactions().filter(t => t.type === 'expense').forEach(t => { totals[t.category] = (totals[t.category] || 0) + Number(t.amount); });
    const items = Object.entries(totals).sort((a, b) => b[1] - a[1]); const total = items.reduce((sum, item) => sum + item[1], 0);
    $('#donutTotal').textContent = money(total).replace(/\.\d{2}$/, '');
    let angle = 0;
    const stops = items.length ? items.map(([name, value], i) => { const start = angle; angle += value / total * 360; return `${colors[(categories.expense.findIndex(c => c.name === name) + colors.length) % colors.length]} ${start}deg ${angle}deg`; }).join(', ') : '#e9efea 0deg 360deg';
    $('#spendingDonut').style.background = `conic-gradient(${stops})`;
    $('#categoryLegend').innerHTML = items.length ? items.slice(0, 4).map(([name, value]) => `<div class="legend-row"><i class="legend-swatch" style="background:${colors[(categories.expense.findIndex(c => c.name === name) + colors.length) % colors.length]}"></i><span class="legend-name">${safe(name)}</span><span class="legend-amount">${money(value)}</span></div>`).join('') : '<div class="legend-row">No expenses this month yet.</div>';
  }
  function renderRecent() {
    const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
    $('#recentList').innerHTML = recent.length ? recent.map(t => `<div class="recent-row"><span class="transaction-symbol ${t.type}">${categoryIcon(t.category)}</span><div><div class="recent-description">${safe(t.description)}</div><div class="recent-meta">${safe(t.category)} · ${fmtDate(t.date)}</div></div><span class="recent-amount ${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</span></div>`).join('') : '<div class="empty-state"><p>No transactions yet. Add one to get started.</p></div>';
  }
  function renderBudgetPreview() {
    const budgets = state.budgets.slice(0, 4);
    $('#budgetPreview').innerHTML = budgets.length ? budgets.map(b => { const spent = spentFor(b.category); return `<div><div class="budget-line-head"><span>${safe(b.category)}</span><strong>${money(spent)} <span style="color:#a1aaa3;font-weight:400">/ ${money(b.limit)}</span></strong></div>${progressMarkup(spent, b.limit)}</div>`; }).join('') : '<div class="recent-meta">No budgets yet. Create one to plan your spending.</div>';
  }
  function renderGoalPreview() {
    const goals = state.goals.slice(0, 3);
    $('#goalPreview').innerHTML = goals.length ? goals.map(g => `<div class="goal-line"><span class="goal-emoji">${safe(g.icon || '✦')}</span><div class="goal-line-content"><div class="goal-line-head"><span>${safe(g.name)}</span><span>${money(g.saved)} / ${money(g.target)}</span></div>${progressMarkup(g.saved, g.target)}</div></div>`).join('') : '<div class="recent-meta">No goals yet. What are you saving for?</div>';
  }
  function renderTransactions() {
    const query = ($('#transactionSearch')?.value || '').trim().toLowerCase();
    const filter = $('.filter-tab.selected')?.dataset.filter || 'all';
    const items = [...state.transactions].filter(t => (filter === 'all' || t.type === filter) && `${t.description} ${t.category}`.toLowerCase().includes(query)).sort((a, b) => b.date.localeCompare(a.date));
    $('#transactionRows').innerHTML = items.map(t => `<tr><td><div class="table-transaction"><span class="transaction-symbol ${t.type}">${categoryIcon(t.category)}</span><div><strong>${safe(t.description)}</strong><span>${t.type === 'income' ? 'Money received' : 'Payment'}</span></div></div></td><td>${safe(t.category)}</td><td>${fmtDate(t.date)}</td><td><span class="type-pill ${t.type}">${t.type === 'income' ? 'Income' : 'Expense'}</span></td><td class="amount-cell ${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td><td><button class="delete-button" data-delete-transaction="${safe(t.id)}" aria-label="Delete ${safe(t.description)}">×</button></td></tr>`).join('');
    $('#transactionEmpty').classList.toggle('hidden', items.length > 0); $('.transaction-table').classList.toggle('hidden', items.length === 0);
  }
  function renderBudgets() {
    const total = state.budgets.reduce((sum, b) => sum + Number(b.limit), 0), spent = state.budgets.reduce((sum, b) => sum + spentFor(b.category), 0);
    $('#budgetTotal').textContent = money(total); $('#budgetSpent').textContent = money(spent); $('#budgetAvailable').textContent = money(Math.max(0, total - spent));
    const pct = total ? Math.round(spent / total * 100) : 0; $('#budgetPercent').textContent = `${pct}%`; $('#overallProgress').style.width = `${Math.min(pct, 100)}%`; $('#overallProgress').className = progressClass(pct);
    $('#budgetGrid').innerHTML = state.budgets.length ? state.budgets.map(b => { const used = spentFor(b.category), percent = b.limit ? Math.round(used / b.limit * 100) : 0; return `<article class="budget-card"><div class="budget-card-head"><span class="budget-icon">${budgetIcons[b.category] || '✳'}</span><div><strong>${safe(b.category)}</strong><small>Monthly spending limit</small></div><button class="icon-button" data-delete-budget="${safe(b.id)}" aria-label="Delete ${safe(b.category)} budget">×</button></div><div class="budget-numbers"><strong>${money(used)}</strong><span>of ${money(b.limit)}</span></div>${progressMarkup(used, b.limit)}<div class="budget-caption"><span>${money(Math.max(0, b.limit - used))} left</span><strong>${percent}% used</strong></div><div class="budget-card-foot">${used > b.limit ? 'You’re over this budget — take a moment to review.' : `${money(b.limit - used)} available for the rest of the month`}</div></article>`; }).join('') : '<div class="goal-empty"><span>▤</span><strong>No budgets just yet</strong><p>Set a monthly limit for a category and give your money a plan.</p><button class="button button-primary" data-action="add-budget">＋ New budget</button></div>';
  }
  function renderGoals() {
    const saved = state.goals.reduce((sum, g) => sum + Number(g.saved), 0), target = state.goals.reduce((sum, g) => sum + Number(g.target), 0);
    $('#goalsSaved').textContent = money(saved); $('#goalsTarget').textContent = money(target); $('#goalsCount').textContent = state.goals.length;
    $('#goalGrid').innerHTML = state.goals.length ? state.goals.map(g => { const pct = g.target ? Math.min(100, Math.round(g.saved / g.target * 100)) : 0; return `<article class="goal-card"><div class="goal-card-top"><span class="goal-big-icon">${safe(g.icon || '✦')}</span><button class="icon-button" data-delete-goal="${safe(g.id)}" aria-label="Delete ${safe(g.name)} goal">×</button></div><h3>${safe(g.name)}</h3><div class="goal-deadline">${g.deadline ? `Target date · ${fmtDate(g.deadline)}` : 'A little at a time'}</div><div class="goal-card-values"><strong>${money(g.saved)}</strong><span>saved of ${money(g.target)}</span></div>${progressMarkup(g.saved, g.target)}<div class="goal-card-bottom"><span>${pct}% there</span><button data-contribute-goal="${safe(g.id)}">＋ Add savings</button></div></article>`; }).join('') : '<div class="goal-empty"><span>◎</span><strong>Your next big thing starts here</strong><p>Create a savings goal and watch each small step add up.</p><button class="button button-primary" data-action="add-goal">＋ New goal</button></div>';
  }
  const views = ['overview', 'transactions', 'budgets', 'goals'];
  function navigate(view) {
    if (!views.includes(view)) return;
    views.forEach(name => $(`#view-${name}`).classList.toggle('hidden', name !== view));
    $$('.nav-link').forEach(button => button.classList.toggle('active', button.dataset.view === view));
    $('#breadcrumbTitle').textContent = view === 'goals' ? 'Savings goals' : view.charAt(0).toUpperCase() + view.slice(1);
    document.body.classList.remove('sidebar-open');
    if (view === 'transactions') renderTransactions(); if (view === 'budgets') renderBudgets(); if (view === 'goals') renderGoals();
    if (view === 'overview') requestAnimationFrame(renderCashflow);
  }

  const backdrop = $('#modalBackdrop');
  function openModal(kind, options = {}) {
    const fields = $('#modalFields'), title = $('#modalTitle'), eyebrow = $('#modalEyebrow'), submit = $('#modalSubmit');
    $('#formError').classList.add('hidden'); $('#modalForm').dataset.kind = kind; $('#modalForm').dataset.id = options.id || '';
    const field = (label, name, type, value = '', extra = '') => `<div class="form-field ${extra}"><label for="field-${name}">${label}</label><input id="field-${name}" name="${name}" type="${type}" value="${safe(value)}" ${type === 'number' ? 'min="0.01" step="0.01" inputmode="decimal"' : ''} required></div>`;
    if (kind === 'transaction') {
      title.textContent = options.edit ? 'Edit transaction' : 'Add transaction'; eyebrow.textContent = 'KEEP YOUR LEDGER UP TO DATE'; submit.textContent = options.edit ? 'Save changes' : 'Save transaction';
      const transaction = options.edit || {};
      fields.innerHTML = `<div class="form-grid"><div class="form-field"><label for="field-type">Type</label><select name="type" id="field-type"><option value="expense" ${transaction.type !== 'income' ? 'selected' : ''}>Expense</option><option value="income" ${transaction.type === 'income' ? 'selected' : ''}>Income</option></select></div><div class="form-field"><label for="field-category">Category</label><select name="category" id="field-category"></select></div>${field('Description','description','text',transaction.description || '', 'full')}${field('Amount ($)','amount','number',transaction.amount || '', '')}${field('Date','date','date',transaction.date || todayISO(), '')}</div>`;
      const categorySelect = $('#field-category');
      function updateCategories(selected) { const type = $('#field-type').value; categorySelect.innerHTML = categories[type].map(c => `<option ${c.name === selected ? 'selected' : ''} value="${safe(c.name)}">${safe(c.name)}</option>`).join(''); }
      updateCategories(transaction.category); $('#field-type').addEventListener('change', () => updateCategories());
    } else if (kind === 'budget') {
      title.textContent = options.edit ? 'Edit budget' : 'Create a budget'; eyebrow.textContent = 'MAKE A PLAN THAT WORKS FOR YOU'; submit.textContent = options.edit ? 'Save changes' : 'Save budget';
      const used = options.edit ? state.budgets.find(b => b.id === options.id) : null;
      const available = categories.expense.filter(c => !state.budgets.some(b => b.category === c.name && b.id !== options.id));
      fields.innerHTML = `<div class="form-field"><label for="field-category">Spending category</label><select id="field-category" name="category" required>${available.map(c => `<option ${used?.category === c.name ? 'selected' : ''} value="${safe(c.name)}">${safe(c.name)}</option>`).join('')}</select></div>${field('Monthly limit ($)','limit','number',used?.limit || '')}`;
    } else if (kind === 'goal') {
      title.textContent = 'Create a savings goal'; eyebrow.textContent = 'SAVE FOR SOMETHING GOOD'; submit.textContent = 'Create goal';
      fields.innerHTML = `<div class="form-grid">${field('What are you saving for?','name','text','','full')}<div class="form-field"><label for="field-icon">Pick a little symbol</label><select name="icon" id="field-icon"><option>🏕️</option><option>���️</option><option>🏡</option><option>🚲</option><option>🎓</option><option>☂️</option><option>🎁</option><option>✦</option></select></div>${field('Goal amount ($)','target','number','')}${field('Already saved ($)','saved','number','0')}${field('Target date (optional)','deadline','date','')}</div>`;
    } else if (kind === 'contribution') {
      const goal = state.goals.find(g => g.id === options.id); title.textContent = 'Add to your savings'; eyebrow.textContent = safe(goal?.name || 'SAVINGS GOAL'); submit.textContent = 'Add savings';
      fields.innerHTML = `${field('Amount to add ($)','amount','number','')}<p class="recent-meta">Already saved: ${money(goal?.saved || 0)} of ${money(goal?.target || 0)}</p>`;
    }
    backdrop.classList.remove('hidden');
    const first = fields.querySelector('input,select'); if (first) first.focus();
  }
  function closeModal() { backdrop.classList.add('hidden'); }
  function handleSubmit(event) {
    event.preventDefault(); const data = new FormData(event.currentTarget), kind = event.currentTarget.dataset.kind, id = event.currentTarget.dataset.id;
    const error = $('#formError'); let message = '';
    if (kind === 'transaction') {
      const transaction = { id: id || `t${Date.now()}`, type: data.get('type'), category: data.get('category'), description: String(data.get('description')).trim(), amount: Number(data.get('amount')), date: data.get('date') };
      if (!transaction.description || transaction.amount <= 0 || !Number.isFinite(transaction.amount)) message = 'Add a description and a valid amount greater than zero.';
      else { if (id) state.transactions = state.transactions.map(t => t.id === id ? transaction : t); else state.transactions.push(transaction); state.demo = false; }
    } else if (kind === 'budget') {
      const category = data.get('category'), limit = Number(data.get('limit'));
      if (limit <= 0 || !Number.isFinite(limit)) message = 'Enter a budget amount greater than zero.';
      else if (state.budgets.some(b => b.category === category && b.id !== id)) message = 'There is already a budget for this category.';
      else if (id) state.budgets = state.budgets.map(b => b.id === id ? { ...b, category, limit } : b); else state.budgets.push({ id: `b${Date.now()}`, category, limit });
    } else if (kind === 'goal') {
      const goal = { id: `g${Date.now()}`, name: String(data.get('name')).trim(), icon: data.get('icon'), target: Number(data.get('target')), saved: Number(data.get('saved')) || 0, deadline: data.get('deadline') || '' };
      if (!goal.name || goal.target <= 0 || !Number.isFinite(goal.target)) message = 'Give your goal a name and a target greater than zero.';
      else state.goals.push(goal);
    } else if (kind === 'contribution') {
      const amount = Number(data.get('amount')), goal = state.goals.find(g => g.id === id);
      if (!goal || amount <= 0 || !Number.isFinite(amount)) message = 'Enter an amount greater than zero.';
      else goal.saved = Number(goal.saved) + amount;
    }
    if (message) { error.textContent = message; error.classList.remove('hidden'); return; }
    persist(); closeModal(); renderAll(); showToast(kind === 'contribution' ? 'Savings added — nice work!' : 'Your update has been saved.');
  }
  function renderAll() { renderOverview(); renderTransactions(); renderBudgets(); renderGoals(); }

  $$('.nav-link').forEach(button => button.addEventListener('click', () => navigate(button.dataset.view)));
  $$('[data-nav]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.nav)));
  $('#topAdd').addEventListener('click', () => openModal('transaction'));
  $$('[data-action="add-transaction"]').forEach(button => button.addEventListener('click', () => openModal('transaction')));
  $$('[data-action="add-budget"]').forEach(button => button.addEventListener('click', () => openModal('budget')));
  $$('[data-action="add-goal"]').forEach(button => button.addEventListener('click', () => openModal('goal')));
  $('#modalForm').addEventListener('submit', handleSubmit);
  $('#modalClose').addEventListener('click', closeModal); $('#modalCancel').addEventListener('click', closeModal);
  backdrop.addEventListener('click', event => { if (event.target === backdrop) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
  $('#transactionSearch').addEventListener('input', renderTransactions);
  $$('.filter-tab').forEach(button => button.addEventListener('click', () => { $$('.filter-tab').forEach(tab => tab.classList.toggle('selected', tab === button)); renderTransactions(); }));
  $('#transactionRows').addEventListener('click', event => { const button = event.target.closest('[data-delete-transaction]'); if (!button) return; state.transactions = state.transactions.filter(t => t.id !== button.dataset.deleteTransaction); state.demo = false; persist(); renderAll(); showToast('Transaction removed.'); });
  $('#budgetGrid').addEventListener('click', event => { const button = event.target.closest('[data-delete-budget]'); if (!button) return; state.budgets = state.budgets.filter(b => b.id !== button.dataset.deleteBudget); persist(); renderAll(); showToast('Budget removed.'); });
  $('#goalGrid').addEventListener('click', event => { const contribution = event.target.closest('[data-contribute-goal]'), remove = event.target.closest('[data-delete-goal]'); if (contribution) openModal('contribution', { id: contribution.dataset.contributeGoal }); if (remove) { state.goals = state.goals.filter(g => g.id !== remove.dataset.deleteGoal); persist(); renderAll(); showToast('Savings goal removed.'); } });
  $('#mobileMenu').addEventListener('click', () => document.body.classList.toggle('sidebar-open'));
  document.addEventListener('click', event => { if (document.body.classList.contains('sidebar-open') && !event.target.closest('.sidebar') && !event.target.closest('#mobileMenu')) document.body.classList.remove('sidebar-open'); });
  window.addEventListener('resize', () => { if (!$('#view-overview').classList.contains('hidden')) renderCashflow(); });

  renderAll();
})();
