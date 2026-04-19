/**
 * Main application initialization and state management
 */

const App = (() => {
  // Application state
  const state = {
    currentQuarter: null,
    currentGoal: null,
    currentHabit: null,
    currentMetric: null,
    currentWeek: null,
    loading: false,
    error: null
  };

  // DOM element cache for frequently accessed elements (performance optimization)
  const elementCache = {};
  function getCachedElement(id) {
    if (!elementCache[id]) {
      elementCache[id] = document.getElementById(id);
    }
    return elementCache[id];
  }

  // Calculation cache to memoize expensive computations
  const calcCache = {
    quarterlyStats: null,
    cachedQuarter: null,
    clearCache() {
      this.quarterlyStats = null;
      this.cachedQuarter = null;
    }
  };

  /**
   * Initialize the application
   */
  function init() {

    // Check if localStorage is available
    if (!Storage.isAvailable()) {
      console.error('localStorage is not available');
      UI.showNotification('Error: localStorage is not available', 'danger');
      return;
    }

    // Initialize dark mode
    initializeDarkMode();

    // Initialize state
    state.currentQuarter = Utils.getCurrentQuarter();

    // Register routes
    registerRoutes();

    // Initialize router
    Router.init();

    // Setup event listeners
    setupEventListeners();

    // Display welcome message
  }

  /**
   * Register all routes
   */
  function registerRoutes() {
    Router.register('dashboard', loadDashboardPage);
    Router.register('goals', loadGoalsPage);
    Router.register('habits-metrics', loadHabitsMetricsPage);
    Router.register('pdf-generator', loadPdfGeneratorPage);
    Router.register('data-entry', loadDataEntryPage);
    Router.register('reviews', loadReviewsPage);
    Router.register('analytics', loadAnalyticsPage);
    Router.register('settings', loadSettingsPage);
  }

  /**
   * Setup global event listeners
   */
  function setupEventListeners() {
    // Setup hamburger menu toggle
    const menuButton = document.querySelector('#mobile-menu-toggle');
    const mobileNav = document.querySelector('#mobile-nav');
    if (menuButton && mobileNav) {
      menuButton.addEventListener('click', () => {
        const isExpanded = menuButton.getAttribute('aria-expanded') === 'true';
        menuButton.setAttribute('aria-expanded', !isExpanded);
        mobileNav.classList.toggle('active');
      });
    }

    // Setup navigation links
    const navLinks = document.querySelectorAll('nav a[data-route]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const route = link.getAttribute('data-route');
        Router.navigate(route);

        // Close mobile menu on mobile devices
        if (window.innerWidth <= 768 && menuButton && mobileNav) {
          menuButton.setAttribute('aria-expanded', 'false');
          mobileNav.classList.remove('active');
        }
      });
    });

    // Setup export data button
    const exportBtn = document.querySelector('#export-data-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', handleExportData);
    }

    // Setup import review form
    const importForm = document.querySelector('#import-review-form');
    if (importForm) {
      importForm.addEventListener('submit', handleImportReview);
    }

    // Setup backup/restore/clear buttons
    const backupBtn = document.querySelector('#backup-data-btn');
    if (backupBtn) {
      backupBtn.addEventListener('click', handleBackupData);
    }

    const restoreBtn = document.querySelector('#restore-data-btn');
    if (restoreBtn) {
      restoreBtn.addEventListener('click', () => document.getElementById('restore-file-input').click());
    }

    const restoreFileInput = document.querySelector('#restore-file-input');
    if (restoreFileInput) {
      restoreFileInput.addEventListener('change', handleRestoreFileSelected);
    }

    const confirmRestoreBtn = document.querySelector('#confirm-restore-btn');
    if (confirmRestoreBtn) {
      confirmRestoreBtn.addEventListener('click', handleConfirmRestore);
    }

    const cancelRestoreBtn = document.querySelector('#cancel-restore-btn');
    if (cancelRestoreBtn) {
      cancelRestoreBtn.addEventListener('click', () => {
        UI.hideModal('restore-modal');
      });
    }

    const restoreModalClose = document.querySelector('#restore-modal .modal-close');
    if (restoreModalClose) {
      restoreModalClose.addEventListener('click', () => {
        UI.hideModal('restore-modal');
      });
    }

    const clearDataBtn = document.querySelector('#clear-data-btn');
    if (clearDataBtn) {
      clearDataBtn.addEventListener('click', handleClearData);
    }

    // Setup keyboard accessibility for modals
    setupModalKeyboardAccessibility();
  }

  /**
   * Setup keyboard accessibility for modals
   */
  function setupModalKeyboardAccessibility() {
    // Escape key handler to close open modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const openModals = [
          'goal-form-container',
          'milestone-form-container',
          'habit-form-container',
          'metric-form-container',
          'restore-modal'
        ];

        for (const modalId of openModals) {
          const modal = document.getElementById(modalId);
          if (modal && modal.classList.contains('open')) {
            UI.hideModal(modalId);
            break;
          }
        }
      }
    });

    // Click-outside handler to close modals
    const modalIds = [
      'goal-form-container',
      'milestone-form-container',
      'habit-form-container',
      'metric-form-container',
      'restore-modal'
    ];

    modalIds.forEach(modalId => {
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.addEventListener('click', (e) => {
          // Only close if clicking on the modal backdrop itself (not the content)
          if (e.target === modal) {
            UI.hideModal(modalId);
          }
        });
      }
    });
  }

  /**
   * Load dashboard page
   */
  function loadDashboardPage() {
    UI.showPage('dashboard');
    renderDashboard();
  }

  /**
   * Check if current week's data is complete
   */
  function isCurrentWeekDataComplete() {
    // Calculate week dates (Monday to Sunday)
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust when day is Sunday
    const monday = new Date(today.setDate(diff));
    const sunday = new Date(today.setDate(diff + 6));

    // Check if we have entries for all 7 days of the week
    const entries = Storage.loadDailyEntries();
    let daysWithData = 0;

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(monday);
      currentDate.setDate(currentDate.getDate() + i);
      const dateString = currentDate.toISOString().split('T')[0];

      if (entries.some(e => e.date === dateString)) {
        daysWithData++;
      }
    }

    return daysWithData === 7; // All 7 days have entries
  }

  /**
   * Render dashboard content
   */
  function renderDashboard() {
    const goals = Storage.loadGoals();
    const activeGoals = goals.filter(g => g.status === 'active');
    const habits = Storage.getActiveHabits(state.currentQuarter);
    const metrics = Storage.getActiveMetrics(state.currentQuarter);

    // Check if data is complete and show/hide warning
    const warningElement = document.getElementById('missing-data-warning');
    if (warningElement) {
      const dataComplete = isCurrentWeekDataComplete();
      warningElement.style.display = dataComplete ? 'none' : 'block';
    }

    // Update goal count
    UI.setText('#dashboard-goals-count', goals.length);

    // Update habit count
    UI.setText('#dashboard-habits-count', habits.length);

    // Update metric count
    UI.setText('#dashboard-metrics-count', metrics.length);

    // Render active goals list
    const goalsList = document.querySelector('#dashboard-goals-list');
    if (goalsList) {
      if (activeGoals.length > 0) {
        goalsList.innerHTML = activeGoals.map(goal => {
          const completedMilestones = goal.milestones?.filter(m => m.status === 'completed').length || 0;
          const totalMilestones = goal.milestones?.length || 0;
          const progress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

          return `
            <div class="card" style="margin-bottom: var(--spacing-md);">
              <div style="display: flex; justify-content: space-between; align-items: start;">
                <div style="flex: 1;">
                  <h4 style="margin: 0 0 var(--spacing-xs) 0;">${goal.title}</h4>
                  <p style="margin: 0 0 var(--spacing-xs) 0; color: var(--color-gray-500); font-size: var(--font-size-sm);">${goal.description}</p>
                  ${totalMilestones > 0 ? `
                    <div style="margin-top: var(--spacing-xs);">
                      <span style="font-size: var(--font-size-sm); color: var(--color-gray-600);">${completedMilestones}/${totalMilestones} milestones</span>
                      <div style="width: 100%; height: 4px; background-color: var(--color-gray-200); border-radius: 2px; margin-top: 4px; overflow: hidden;">
                        <div style="height: 100%; width: ${progress}%; background-color: ${progress >= 67 ? 'var(--color-green-500)' : progress >= 34 ? 'var(--color-yellow-500)' : 'var(--color-red-500)'}; transition: width 0.3s ease;"></div>
                      </div>
                    </div>
                  ` : ''}
                </div>
                <span class="badge badge-${goal.status}">${goal.status}</span>
              </div>
            </div>
          `;
        }).join('');
      } else {
        goalsList.innerHTML = '<p style="color: var(--color-gray-500);">No active goals yet. Create one to get started!</p>';
      }
    }

    // Get recent entries for stats calculation
    const allEntries = Storage.loadDailyEntries();
    const currentDate = new Date();
    const sevenDaysAgo = new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    const recentEntries = allEntries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate >= sevenDaysAgo && entryDate <= currentDate;
    });

    // Render habits list with completion rate
    const habitsList = document.querySelector('#dashboard-habits-list');
    if (habitsList) {
      if (habits.length > 0) {
        habitsList.innerHTML = `
          <ul style="margin: 0; padding: 0; list-style: none;">
            ${habits.map(habit => {
              // Calculate completion rate for this habit from recent entries
              const habitEntries = recentEntries.filter(e => e.habits && e.habits[habit.id]);
              const completionRate = recentEntries.length > 0 ? Math.round((habitEntries.length / recentEntries.length) * 100) : 0;
              const completionColor = completionRate >= 80 ? 'var(--color-success)' : completionRate >= 50 ? 'var(--color-warning)' : 'var(--color-danger)';
              const trend = Utils.detectMetricTrend(recentEntries, habit.id);
              const trendIcon = getTrendIcon(trend.direction);

              return `
                <li style="padding: var(--spacing-sm) 0; border-bottom: 1px solid var(--color-gray-200);">
                  <div style="display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; align-items: center; flex: 1;">
                      <span style="margin-right: var(--spacing-sm); font-size: 1.1rem;">✓</span>
                      <span>${habit.title}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: var(--spacing-xs); margin-left: var(--spacing-sm);">
                      <span style="font-size: 0.9rem; font-weight: 600; color: ${completionColor}; min-width: 40px; text-align: right;">${completionRate}%</span>
                      <span style="font-size: 1.2rem;">${trendIcon}</span>
                    </div>
                  </div>
                  ${habit.is_one_off ? '<p style="font-size: var(--font-size-sm); color: var(--color-orange-500); margin: var(--spacing-xs) 0 0 0;">(One-off)</p>' : ''}
                </li>
              `;
            }).join('')}
          </ul>
        `;
      } else {
        habitsList.innerHTML = '<p style="color: var(--color-gray-500);">No habits this quarter.</p>';
      }
    }

    // Render metrics list with average value and trend
    const metricsList = document.querySelector('#dashboard-metrics-list');
    if (metricsList) {
      if (metrics.length > 0) {
        metricsList.innerHTML = `
          <ul style="margin: 0; padding: 0; list-style: none;">
            ${metrics.map(metric => {
              // Get metric values from recent entries
              const metricValues = recentEntries
                .filter(e => e.metrics && e.metrics[metric.id] !== undefined && e.metrics[metric.id] !== null && e.metrics[metric.id] !== '')
                .map(e => parseFloat(e.metrics[metric.id]))
                .filter(v => !isNaN(v));

              const avgValue = metricValues.length > 0 ? (Math.round(Utils.calculateAverage(metricValues) * 10) / 10) : 'N/A';
              const trend = Utils.detectMetricTrend(recentEntries, metric.id);
              const trendIcon = getTrendIcon(trend.direction);

              return `
                <li style="padding: var(--spacing-sm) 0; border-bottom: 1px solid var(--color-gray-200);">
                  <div style="display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; align-items: center; flex: 1;">
                      <span style="margin-right: var(--spacing-sm); font-size: 1.1rem;">📊</span>
                      <span>${metric.title}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: var(--spacing-xs); margin-left: var(--spacing-sm);">
                      <span style="font-size: 0.9rem; font-weight: 600; color: var(--color-info); min-width: 40px; text-align: right;">${avgValue}</span>
                      <span style="font-size: 1.2rem;">${trendIcon}</span>
                    </div>
                  </div>
                  ${metric.is_one_off ? '<p style="font-size: var(--font-size-sm); color: var(--color-orange-500); margin: var(--spacing-xs) 0 0 0;">(One-off)</p>' : ''}
                </li>
              `;
            }).join('')}
          </ul>
        `;
      } else {
        metricsList.innerHTML = '<p style="color: var(--color-gray-500);">No metrics this quarter.</p>';
      }
    }
  }

  /**
   * Load goals page
   */
  function loadGoalsPage() {
    UI.showPage('goals');
    renderGoalsPage();
  }

  /**
   * Render goals page
   */
  function renderGoalsPage() {
    const goals = Storage.loadGoals();
    const goalsList = document.querySelector('#goals-list');

    if (goalsList) {
      if (goals.length > 0) {
        goalsList.innerHTML = goals.map(goal => `
          <div class="card" style="margin-bottom: var(--spacing-md);">
            <div class="card-header">
              <h3 class="card-title">${goal.title}</h3>
              <span class="badge badge-${goal.status}">${goal.status}</span>
            </div>
            <div class="card-body">
              <p>${goal.description}</p>
              ${goal.quarter ? `<p style="margin: var(--spacing-xs) 0;"><strong>Quarter:</strong> ${goal.quarter}</p>` : ''}
              <p style="margin: 0;"><strong>Created:</strong> ${Utils.formatDateReadable(goal.created_date)}</p>
              ${goal.milestones && goal.milestones.length > 0 ? `
                <div style="margin-top: var(--spacing-md);">
                  <h5 style="margin: 0 0 var(--spacing-xs) 0;">Milestones (${goal.milestones.length})</h5>
                  <ul style="margin: var(--spacing-xs) 0 0 0; padding-left: 1.5em;">
                    ${goal.milestones.map(m => `
                      <li>${m.title}${m.target_date ? ` (${Utils.formatDateReadable(m.target_date)})` : ''} <span style="color: var(--color-gray-500);">[${m.status}]</span></li>
                    `).join('')}
                  </ul>
                </div>
              ` : '<p style="color: var(--color-gray-500); margin-top: var(--spacing-md);">No milestones yet.</p>'}
            </div>
            <div class="card-footer">
              <button class="button button-primary button-sm" onclick="App.showMilestoneForm('${goal.id}')">Manage Milestones</button>
              <button class="button button-secondary button-sm" onclick="App.editGoal('${goal.id}')">Edit</button>
              <button class="button button-danger button-sm" onclick="App.deleteGoal('${goal.id}')">Delete</button>
            </div>
          </div>
        `).join('');
      } else {
        goalsList.innerHTML = '<p style="color: var(--color-gray-500);">No goals created yet.</p>';
      }
    }

    // Wire up form event listeners
    setupGoalFormListeners();
  }

  /**
   * Setup goal form event listeners
   */
  function setupGoalFormListeners() {
    const formContainer = document.getElementById('goal-form-container');
    const form = document.getElementById('goal-form');
    const btnNewGoal = document.getElementById('btn-new-goal');
    const btnCancel = document.getElementById('btn-cancel-goal');
    const modalClose = formContainer ? formContainer.querySelector('.modal-close') : null;

    if (btnNewGoal) {
      btnNewGoal.addEventListener('click', () => createNewGoal());
    }

    if (btnCancel) {
      btnCancel.addEventListener('click', () => hideGoalForm());
    }

    if (modalClose) {
      modalClose.addEventListener('click', () => hideGoalForm());
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSaveGoal();
      });
    }
  }

  /**
   * Create new goal (reset form and show)
   */
  function createNewGoal() {
    const form = document.getElementById('goal-form');
    const titleElement = document.getElementById('form-title');

    form.reset();
    document.getElementById('goal-id').value = '';
    titleElement.textContent = 'Create New Goal';

    showGoalForm();
  }

  /**
   * Show goal form
   */
  function showGoalForm() {
    const formContainer = document.getElementById('goal-form-container');

    if (formContainer) {
      UI.showModal('goal-form-container');
    }
  }

  /**
   * Hide goal form
   */
  function hideGoalForm() {
    const formContainer = document.getElementById('goal-form-container');
    if (formContainer) {
      UI.hideModal('goal-form-container');
      document.getElementById('goal-form').reset();
      hideFormErrors();
    }
  }

  /**
   * Validate goal form
   */
  /**
   * Add real-time validation to a form field
   */
  function setupFieldValidation(fieldElement, validationFn) {
    if (!fieldElement) return;

    fieldElement.addEventListener('input', () => {
      const error = validationFn(fieldElement.value);
      const formGroup = fieldElement.parentElement;

      formGroup.classList.remove('error', 'success');

      if (error) {
        formGroup.classList.add('error');
        // Remove old error message if exists
        const existingError = formGroup.querySelector('.form-error-text');
        if (existingError) existingError.remove();
        // Add new error message
        const errorMsg = document.createElement('div');
        errorMsg.className = 'form-error-text';
        errorMsg.textContent = error;
        formGroup.appendChild(errorMsg);
      } else if (fieldElement.value.trim()) {
        formGroup.classList.add('success');
        // Remove error message
        const existingError = formGroup.querySelector('.form-error-text');
        if (existingError) existingError.remove();
      }
    });

    // Clear validation on blur if field is empty
    fieldElement.addEventListener('blur', () => {
      if (!fieldElement.value.trim()) {
        fieldElement.parentElement.classList.remove('error', 'success');
        const existingError = fieldElement.parentElement.querySelector('.form-error-text');
        if (existingError) existingError.remove();
      }
    });
  }

  function validateGoalForm() {
    const form = document.getElementById('goal-form');
    const title = form.elements['title'].value.trim();
    const description = form.elements['description'].value.trim();
    const quarter = form.elements['quarter'].value;
    const errors = [];

    if (!title) {
      errors.push('Goal title is required');
    } else if (title.length < 10) {
      errors.push('Goal title must be at least 10 characters');
    } else if (title.length > 500) {
      errors.push('Goal title must be less than 500 characters');
    }

    if (!description) {
      errors.push('Description (why) is required');
    } else if (description.length < 10) {
      errors.push('Description must be at least 10 characters');
    } else if (description.length > 500) {
      errors.push('Description must be less than 500 characters');
    }

    if (!quarter) {
      errors.push('Target quarter is required');
    }

    return errors;
  }

  /**
   * Show form errors with visual field feedback
   */
  function showFormErrors(errors) {
    const errorContainer = document.getElementById('goal-form-errors');
    const errorAlert = errorContainer.querySelector('.alert');
    const form = document.getElementById('goal-form');

    if (errors.length > 0) {
      errorAlert.innerHTML = errors.map(e => `<p>${e}</p>`).join('');
      errorContainer.style.display = 'block';

      // Add visual feedback to fields with errors
      if (form) {
        const titleField = form.elements['title'];
        const descField = form.elements['description'];
        const quarterField = form.elements['quarter'];

        // Apply error class to fields that have errors mentioned
        const errorText = errors.join(' ').toLowerCase();
        if (errorText.includes('title') && titleField) {
          titleField.parentElement.classList.add('error');
        }
        if (errorText.includes('description') && descField) {
          descField.parentElement.classList.add('error');
        }
        if (errorText.includes('quarter') && quarterField) {
          quarterField.parentElement.classList.add('error');
        }
      }
    }
  }

  /**
   * Hide form errors and remove visual feedback
   */
  function hideFormErrors() {
    const errorContainer = document.getElementById('goal-form-errors');
    const form = document.getElementById('goal-form');

    if (errorContainer) {
      errorContainer.style.display = 'none';
    }

    // Remove error class from fields
    if (form) {
      form.querySelectorAll('.form-group').forEach(group => {
        group.classList.remove('error');
        group.classList.remove('success');
      });
    }
  }

  /**
   * Handle save goal (create or update)
   */
  function handleSaveGoal() {
    hideFormErrors();
    const errors = validateGoalForm();

    if (errors.length > 0) {
      showFormErrors(errors);
      return;
    }

    const form = document.getElementById('goal-form');
    const goalId = document.getElementById('goal-id').value;
    const title = form.elements['title'].value.trim();
    const description = form.elements['description'].value.trim();
    const quarter = form.elements['quarter'].value;
    const status = form.elements['status'].value;

    let goal;
    if (goalId) {
      // Edit existing goal
      goal = Storage.getGoal(goalId);
      goal.title = title;
      goal.description = description;
      goal.quarter = quarter;
      goal.status = status;
      goal.updated_date = new Date().toISOString();
    } else {
      // Create new goal
      goal = {
        id: Utils.generateUUID(),
        title: title,
        description: description,
        quarter: quarter,
        status: status,
        created_date: new Date().toISOString(),
        updated_date: new Date().toISOString(),
        milestones: []
      };
    }

    Storage.saveGoal(goal);
    UI.showNotification(goalId ? 'Goal updated successfully!' : 'Goal created successfully!', 'success');
    hideMilestoneForm();
    hideGoalForm();
    renderGoalsPage();
  }

  /**
   * Edit goal
   */
  function editGoal(goalId) {
    const goal = Storage.getGoal(goalId);
    if (!goal) return;

    const form = document.getElementById('goal-form');
    const titleElement = document.getElementById('form-title');

    document.getElementById('goal-id').value = goal.id;
    form.elements['title'].value = goal.title;
    form.elements['description'].value = goal.description;
    form.elements['quarter'].value = goal.quarter || '';
    form.elements['status'].value = goal.status;
    titleElement.textContent = 'Edit Goal';

    showGoalForm();
  }

  /**
   * Delete goal
   */
  function deleteGoal(goalId) {
    const goal = Storage.getGoal(goalId);
    if (!goal) return;

    if (confirm(`Are you sure you want to delete "${goal.title}"?`)) {
      Storage.deleteGoal(goalId);
      UI.showNotification('Goal deleted successfully!', 'success');
      renderGoalsPage();
    }
  }

  /**
   * Show milestone form for a goal
   */
  function showMilestoneForm(goalId) {
    const goal = Storage.getGoal(goalId);
    if (!goal) return;

    const formContainer = document.getElementById('milestone-form-container');
    const form = document.getElementById('milestone-form');

    if (formContainer) {
      UI.showModal('milestone-form-container');
      document.getElementById('milestone-goal-id').value = goalId;
      document.getElementById('milestone-goal-title').textContent = goal.title;
      document.getElementById('milestone-id').value = '';
      form.reset();
      renderMilestonesList(goalId);
      setupMilestoneFormListeners(goalId);
    }
  }

  /**
   * Hide milestone form
   */
  function hideMilestoneForm() {
    const formContainer = document.getElementById('milestone-form-container');
    if (formContainer) {
      UI.hideModal('milestone-form-container');
      document.getElementById('milestone-form').reset();
    }
  }

  /**
   * Validate milestone form
   */
  function validateMilestoneForm() {
    const form = document.getElementById('milestone-form');
    const title = form.elements['title'].value.trim();
    const errors = [];

    if (!title) {
      errors.push('Milestone title is required');
    } else if (title.length < 5) {
      errors.push('Milestone title must be at least 5 characters');
    } else if (title.length > 200) {
      errors.push('Milestone title must be less than 200 characters');
    }

    return errors;
  }

  /**
   * Handle save milestone
   */
  function handleSaveMilestone() {
    const errors = validateMilestoneForm();
    if (errors.length > 0) {
      UI.showNotification(errors[0], 'danger');
      return;
    }

    const form = document.getElementById('milestone-form');
    const goalId = document.getElementById('milestone-goal-id').value;
    const milestoneId = document.getElementById('milestone-id').value;
    const title = form.elements['title'].value.trim();
    const targetDate = form.elements['target_date'].value;
    const status = form.elements['status'].value;

    if (!goalId) {
      UI.showNotification('Error: Goal not found', 'danger');
      return;
    }

    const milestone = {
      id: milestoneId || Utils.generateUUID(),
      title: title,
      target_date: targetDate || null,
      status: status,
      created_date: new Date().toISOString()
    };

    if (milestoneId) {
      // Update existing milestone
      Storage.updateMilestone(goalId, milestoneId, milestone);
      UI.showNotification('Milestone updated successfully!', 'success');
    } else {
      // Create new milestone
      Storage.addMilestone(goalId, milestone);
      UI.showNotification('Milestone created successfully!', 'success');
    }

    form.reset();
    document.getElementById('milestone-id').value = '';
    renderMilestonesList(goalId);
  }

  /**
   * Edit milestone
   */
  function editMilestone(goalId, milestoneId) {
    const goal = Storage.getGoal(goalId);
    if (!goal || !goal.milestones) return;

    const milestone = goal.milestones.find(m => m.id === milestoneId);
    if (!milestone) return;

    const form = document.getElementById('milestone-form');
    document.getElementById('milestone-id').value = milestone.id;
    form.elements['title'].value = milestone.title;
    form.elements['target_date'].value = milestone.target_date || '';
    form.elements['status'].value = milestone.status;

    showMilestoneForm(goalId);
  }

  /**
   * Delete milestone
   */
  function deleteMilestoneAction(goalId, milestoneId) {
    if (confirm('Are you sure you want to delete this milestone?')) {
      Storage.deleteMilestone(goalId, milestoneId);
      UI.showNotification('Milestone deleted successfully!', 'success');
      renderMilestonesList(goalId);
    }
  }

  /**
   * Render milestones list
   */
  function renderMilestonesList(goalId) {
    const goal = Storage.getGoal(goalId);
    const milestonesList = document.getElementById('milestones-list');

    if (!milestonesList || !goal) return;

    if (goal.milestones && goal.milestones.length > 0) {
      milestonesList.innerHTML = goal.milestones.map(milestone => `
        <div class="card" style="margin-bottom: var(--spacing-md);">
          <div style="display: flex; justify-content: space-between; align-items: start;">
            <div>
              <h5 style="margin: 0 0 var(--spacing-xs) 0;">${milestone.title}</h5>
              ${milestone.target_date ? `<p style="margin: 0 0 var(--spacing-xs) 0; color: var(--color-gray-500); font-size: var(--font-size-sm);">Target: ${Utils.formatDateReadable(milestone.target_date)}</p>` : ''}
              <span class="badge badge-${milestone.status === 'completed' ? 'success' : milestone.status === 'in_progress' ? 'warning' : 'default'}">${milestone.status}</span>
            </div>
          </div>
          <div class="button-group" style="margin-top: var(--spacing-md);">
            <button class="button button-secondary button-sm" onclick="App.editMilestone('${goalId}', '${milestone.id}')">Edit</button>
            <button class="button button-danger button-sm" onclick="App.deleteMilestoneAction('${goalId}', '${milestone.id}')">Delete</button>
          </div>
        </div>
      `).join('');
    } else {
      milestonesList.innerHTML = '<p style="color: var(--color-gray-500);">No milestones yet. Add one above.</p>';
    }
  }

  /**
   * Setup milestone form event listeners
   */
  function setupMilestoneFormListeners(goalId) {
    const form = document.getElementById('milestone-form');
    const formContainer = document.getElementById('milestone-form-container');
    const btnCancel = document.getElementById('btn-cancel-milestone');
    const modalClose = formContainer ? formContainer.querySelector('.modal-close') : null;

    if (btnCancel) {
      btnCancel.removeEventListener('click', hideMilestoneFormHandler);
      btnCancel.addEventListener('click', hideMilestoneFormHandler);
    }

    if (modalClose) {
      modalClose.removeEventListener('click', hideMilestoneFormHandler);
      modalClose.addEventListener('click', hideMilestoneFormHandler);
    }

    if (form) {
      form.removeEventListener('submit', handleMilestoneSubmit);
      form.addEventListener('submit', handleMilestoneSubmit);
    }
  }

  const hideMilestoneFormHandler = () => hideMilestoneForm();
  const handleMilestoneSubmit = (e) => {
    e.preventDefault();
    handleSaveMilestone();
  };

  /**
   * Setup habit form event listeners
   */
  function setupHabitFormListeners() {
    const form = document.getElementById('habit-form');
    const formContainer = document.getElementById('habit-form-container');
    const btnNewHabit = document.getElementById('btn-new-habit');
    const btnCancel = document.getElementById('btn-cancel-habit');
    const modalClose = formContainer ? formContainer.querySelector('.modal-close') : null;

    if (btnNewHabit) {
      btnNewHabit.addEventListener('click', () => createNewHabit());
    }

    if (btnCancel) {
      btnCancel.addEventListener('click', () => hideHabitForm());
    }

    if (modalClose) {
      modalClose.addEventListener('click', () => hideHabitForm());
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSaveHabit();
      });
    }
  }

  /**
   * Create new habit (reset form and show)
   */
  function createNewHabit() {
    const form = document.getElementById('habit-form');
    const titleElement = document.getElementById('habit-form-title');

    form.reset();
    document.getElementById('habit-id').value = '';
    titleElement.textContent = 'Create New Habit';

    showHabitForm();
  }

  /**
   * Show habit form
   */
  function showHabitForm() {
    const formContainer = document.getElementById('habit-form-container');

    if (formContainer) {
      UI.showModal('habit-form-container');
    }
  }

  /**
   * Hide habit form
   */
  function hideHabitForm() {
    const formContainer = document.getElementById('habit-form-container');
    if (formContainer) {
      UI.hideModal('habit-form-container');
      document.getElementById('habit-form').reset();
      hideHabitFormErrors();
    }
  }

  /**
   * Validate habit form
   */
  function validateHabitForm() {
    const form = document.getElementById('habit-form');
    const title = form.elements['title'].value.trim();
    const errors = [];

    if (!title) {
      errors.push('Habit title is required');
    } else if (title.length < 3) {
      errors.push('Habit title must be at least 3 characters');
    } else if (title.length > 100) {
      errors.push('Habit title must be less than 100 characters');
    }

    return errors;
  }

  /**
   * Show habit form errors
   */
  function showHabitFormErrors(errors) {
    const errorContainer = document.getElementById('habit-form-errors');
    const errorAlert = errorContainer.querySelector('.alert');

    if (errors.length > 0) {
      errorAlert.innerHTML = errors.map(e => `<p>${e}</p>`).join('');
      errorContainer.style.display = 'block';
    }
  }

  /**
   * Hide habit form errors
   */
  function hideHabitFormErrors() {
    const errorContainer = document.getElementById('habit-form-errors');
    if (errorContainer) {
      errorContainer.style.display = 'none';
    }
  }

  /**
   * Handle save habit (create or update)
   */
  function handleSaveHabit() {
    hideHabitFormErrors();
    const errors = validateHabitForm();

    if (errors.length > 0) {
      showHabitFormErrors(errors);
      return;
    }

    const form = document.getElementById('habit-form');
    const habitId = document.getElementById('habit-id').value;
    const title = form.elements['title'].value.trim();
    const description = form.elements['description'].value.trim();
    const isOneOff = form.elements['is_one_off'].checked;

    let habit;
    if (habitId) {
      // Edit existing habit
      habit = Storage.getHabit(habitId);
      habit.title = title;
      habit.description = description;
      habit.is_one_off = isOneOff;
      habit.updated_date = new Date().toISOString();
    } else {
      // Create new habit
      habit = {
        id: Utils.generateUUID(),
        title: title,
        description: description,
        is_one_off: isOneOff,
        quarter: state.currentQuarter,
        created_date: new Date().toISOString(),
        updated_date: new Date().toISOString()
      };
    }

    Storage.saveHabit(habit);
    UI.showNotification(habitId ? 'Habit updated successfully!' : 'Habit created successfully!', 'success');
    hideHabitForm();
    renderHabitsMetricsPage();
  }

  /**
   * Edit habit
   */
  function editHabit(habitId) {
    const habit = Storage.getHabit(habitId);
    if (!habit) return;

    const form = document.getElementById('habit-form');
    const titleElement = document.getElementById('habit-form-title');

    document.getElementById('habit-id').value = habit.id;
    form.elements['title'].value = habit.title;
    form.elements['description'].value = habit.description;
    form.elements['is_one_off'].checked = habit.is_one_off;
    titleElement.textContent = 'Edit Habit';

    showHabitForm();
  }

  /**
   * Delete habit
   */
  function deleteHabit(habitId) {
    const habit = Storage.getHabit(habitId);
    if (!habit) return;

    if (confirm(`Are you sure you want to delete "${habit.title}"?`)) {
      Storage.deleteHabit(habitId);
      UI.showNotification('Habit deleted successfully!', 'success');
      renderHabitsMetricsPage();
    }
  }

  /**
   * Setup metric form event listeners
   */
  function setupMetricFormListeners() {
    const form = document.getElementById('metric-form');
    const formContainer = document.getElementById('metric-form-container');
    const btnNewMetric = document.getElementById('btn-new-metric');
    const btnCancel = document.getElementById('btn-cancel-metric');
    const modalClose = formContainer ? formContainer.querySelector('.modal-close') : null;
    const scaleSelect = document.getElementById('metric-scale');

    if (btnNewMetric) {
      btnNewMetric.addEventListener('click', () => createNewMetric());
    }

    if (btnCancel) {
      btnCancel.addEventListener('click', () => hideMetricForm());
    }

    if (modalClose) {
      modalClose.addEventListener('click', () => hideMetricForm());
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSaveMetric();
      });
    }

    if (scaleSelect) {
      scaleSelect.addEventListener('change', (e) => {
        const customScaleGroup = document.getElementById('metric-custom-scale-group');
        if (e.target.value === 'other') {
          customScaleGroup.style.display = 'block';
          document.getElementById('metric-custom-scale-value').focus();
        } else {
          customScaleGroup.style.display = 'none';
        }
      });
    }
  }

  /**
   * Create new metric (reset form and show)
   */
  function createNewMetric() {
    const form = document.getElementById('metric-form');
    const titleElement = document.getElementById('metric-form-title');

    form.reset();
    document.getElementById('metric-id').value = '';
    titleElement.textContent = 'Create New Metric';

    showMetricForm();
  }

  /**
   * Show metric form
   */
  function showMetricForm() {
    const formContainer = document.getElementById('metric-form-container');

    if (formContainer) {
      UI.showModal('metric-form-container');
    }
  }

  /**
   * Hide metric form
   */
  function hideMetricForm() {
    const formContainer = document.getElementById('metric-form-container');
    if (formContainer) {
      UI.hideModal('metric-form-container');
      document.getElementById('metric-form').reset();
      hideMetricFormErrors();
    }
  }

  /**
   * Validate metric form
   */
  function validateMetricForm() {
    const form = document.getElementById('metric-form');
    const title = form.elements['title'].value.trim();
    const scale = form.elements['scale'].value;
    const customScaleValue = form.elements['custom_scale_value'].value;
    const errors = [];

    if (!title) {
      errors.push('Metric title is required');
    } else if (title.length < 3) {
      errors.push('Metric title must be at least 3 characters');
    } else if (title.length > 100) {
      errors.push('Metric title must be less than 100 characters');
    }

    if (!scale) {
      errors.push('Scale is required');
    } else if (scale === 'other') {
      if (!customScaleValue) {
        errors.push('Custom scale value is required');
      } else {
        const customValue = parseInt(customScaleValue, 10);
        if (isNaN(customValue) || customValue < 2 || customValue > 1000) {
          errors.push('Custom scale must be a number between 2 and 1000');
        }
      }
    }

    return errors;
  }

  /**
   * Show metric form errors
   */
  function showMetricFormErrors(errors) {
    const errorContainer = document.getElementById('metric-form-errors');
    const errorAlert = errorContainer.querySelector('.alert');

    if (errors.length > 0) {
      errorAlert.innerHTML = errors.map(e => `<p>${e}</p>`).join('');
      errorContainer.style.display = 'block';
    }
  }

  /**
   * Hide metric form errors
   */
  function hideMetricFormErrors() {
    const errorContainer = document.getElementById('metric-form-errors');
    if (errorContainer) {
      errorContainer.style.display = 'none';
    }
  }

  /**
   * Handle save metric (create or update)
   */
  function handleSaveMetric() {
    hideMetricFormErrors();
    const errors = validateMetricForm();

    if (errors.length > 0) {
      showMetricFormErrors(errors);
      return;
    }

    const form = document.getElementById('metric-form');
    const metricId = document.getElementById('metric-id').value;
    const title = form.elements['title'].value.trim();
    const description = form.elements['description'].value.trim();
    const isOneOff = form.elements['is_one_off'].checked;
    const scaleValue = form.elements['scale'].value;
    const customScaleValue = form.elements['custom_scale_value'].value;

    const scale = scaleValue === 'other' ? parseInt(customScaleValue, 10) : parseInt(scaleValue, 10);

    let metric;
    if (metricId) {
      // Edit existing metric
      metric = Storage.getMetric(metricId);
      metric.title = title;
      metric.description = description;
      metric.is_one_off = isOneOff;
      metric.scale = scale;
      metric.updated_date = new Date().toISOString();
    } else {
      // Create new metric
      metric = {
        id: Utils.generateUUID(),
        title: title,
        description: description,
        is_one_off: isOneOff,
        scale: scale,
        quarter: state.currentQuarter,
        created_date: new Date().toISOString(),
        updated_date: new Date().toISOString()
      };
    }

    Storage.saveMetric(metric);
    UI.showNotification(metricId ? 'Metric updated successfully!' : 'Metric created successfully!', 'success');
    hideMetricForm();
    renderHabitsMetricsPage();
  }

  /**
   * Edit metric
   */
  function editMetric(metricId) {
    const metric = Storage.getMetric(metricId);
    if (!metric) return;

    const form = document.getElementById('metric-form');
    const titleElement = document.getElementById('metric-form-title');
    const scaleSelect = document.getElementById('metric-scale');
    const customScaleGroup = document.getElementById('metric-custom-scale-group');

    document.getElementById('metric-id').value = metric.id;
    form.elements['title'].value = metric.title;
    form.elements['description'].value = metric.description;
    form.elements['is_one_off'].checked = metric.is_one_off;

    // Set scale
    const scale = metric.scale || 10;
    const standardScales = ['5', '10', '100'];
    if (standardScales.includes(scale.toString())) {
      scaleSelect.value = scale.toString();
      customScaleGroup.style.display = 'none';
    } else {
      scaleSelect.value = 'other';
      document.getElementById('metric-custom-scale-value').value = scale;
      customScaleGroup.style.display = 'block';
    }

    titleElement.textContent = 'Edit Metric';
    showMetricForm();
  }

  /**
   * Delete metric
   */
  function deleteMetric(metricId) {
    const metric = Storage.getMetric(metricId);
    if (!metric) return;

    if (confirm(`Are you sure you want to delete "${metric.title}"?`)) {
      Storage.deleteMetric(metricId);
      UI.showNotification('Metric deleted successfully!', 'success');
      renderHabitsMetricsPage();
    }
  }

  /**
   * Load habits & metrics page
   */
  function loadHabitsMetricsPage() {
    UI.showPage('habits-metrics');
    renderHabitsMetricsPage();
  }

  /**
   * Render habits & metrics page
   */
  function renderHabitsMetricsPage() {
    const habits = Storage.getActiveHabits(state.currentQuarter);
    const metrics = Storage.getActiveMetrics(state.currentQuarter);

    // Render habits
    const habitsList = document.querySelector('#habits-list');
    if (habitsList) {
      if (habits.length > 0) {
        habitsList.innerHTML = habits.map(habit => `
          <div class="card" style="margin-bottom: var(--spacing-md);">
            <div style="display: flex; justify-content: space-between; align-items: start;">
              <div>
                <h4 style="margin: 0 0 var(--spacing-xs) 0;">${habit.title}</h4>
                <p style="margin: 0 0 var(--spacing-xs) 0; color: var(--color-gray-500); font-size: var(--font-size-sm);">${habit.description}</p>
                ${habit.is_one_off ? '<span style="font-size: var(--font-size-sm); color: var(--color-orange-500);">One-off</span>' : ''}
              </div>
            </div>
            <div class="button-group" style="margin-top: var(--spacing-md);">
              <button class="button button-secondary button-sm" onclick="App.editHabit('${habit.id}')">Edit</button>
              <button class="button button-danger button-sm" onclick="App.deleteHabit('${habit.id}')">Delete</button>
            </div>
          </div>
        `).join('');
      } else {
        habitsList.innerHTML = '<p style="color: var(--color-gray-500);">No habits for this quarter.</p>';
      }
    }

    // Render metrics
    const metricsList = document.querySelector('#metrics-list');
    if (metricsList) {
      if (metrics.length > 0) {
        metricsList.innerHTML = metrics.map(metric => {
          const scale = metric.scale || 10;
          return `
          <div class="card" style="margin-bottom: var(--spacing-md);">
            <div style="display: flex; justify-content: space-between; align-items: start;">
              <div>
                <h4 style="margin: 0 0 var(--spacing-xs) 0;">${metric.title}</h4>
                <p style="margin: 0 0 var(--spacing-xs) 0; color: var(--color-gray-500); font-size: var(--font-size-sm);">${metric.description}</p>
                <span style="font-size: var(--font-size-sm); color: var(--color-primary); font-weight: 500;">Scale: 0-${scale}</span>
                ${metric.is_one_off ? '<span style="margin-left: var(--spacing-sm); font-size: var(--font-size-sm); color: var(--color-orange-500);">One-off</span>' : ''}
              </div>
            </div>
            <div class="button-group" style="margin-top: var(--spacing-md);">
              <button class="button button-secondary button-sm" onclick="App.editMetric('${metric.id}')">Edit</button>
              <button class="button button-danger button-sm" onclick="App.deleteMetric('${metric.id}')">Delete</button>
            </div>
          </div>
        `;
        }).join('');
      } else {
        metricsList.innerHTML = '<p style="color: var(--color-gray-500);">No metrics for this quarter.</p>';
      }
    }

    // Wire up form event listeners
    setupHabitFormListeners();
    setupMetricFormListeners();
  }

  /**
   * Load PDF generator page
   */
  function loadPdfGeneratorPage() {
    UI.showPage('pdf-generator');
    renderPdfGeneratorPage();
  }

  /**
   * Render PDF generator page
   */
  function renderPdfGeneratorPage() {
    const currentQuarter = Utils.getCurrentQuarter();
    const activeHabits = Storage.getActiveHabits(currentQuarter);
    const activeMetrics = Storage.getActiveMetrics(currentQuarter);

    // Update preview of active trackers
    const previewContainer = document.getElementById('active-trackers-preview');
    if (previewContainer) {
      let previewHTML = '';

      if (activeHabits.length === 0 && activeMetrics.length === 0) {
        previewHTML = '<p class="text-muted">No active habits or metrics configured for this quarter.</p>';
      } else {
        if (activeHabits.length > 0) {
          previewHTML += '<h4 style="margin-bottom: var(--spacing-sm);">Habits</h4>';
          previewHTML += '<ul style="margin-bottom: var(--spacing-md); margin-left: var(--spacing-md);">';
          activeHabits.forEach(habit => {
            previewHTML += `<li>${habit.title}</li>`;
          });
          previewHTML += '</ul>';
        }

        if (activeMetrics.length > 0) {
          previewHTML += '<h4 style="margin-bottom: var(--spacing-sm);">Metrics</h4>';
          previewHTML += '<ul style="margin-left: var(--spacing-md);">';
          activeMetrics.forEach(metric => {
            const scale = metric.scale || 10;
            previewHTML += `<li>${metric.title} (0-${scale} scale)</li>`;
          });
          previewHTML += '</ul>';
        }
      }

      previewContainer.innerHTML = previewHTML;
    }

    // Wire form submission
    const form = document.getElementById('pdf-generator-form');
    if (form) {
      // Remove any existing listeners by cloning the element
      const newForm = form.cloneNode(true);
      form.parentNode.replaceChild(newForm, form);

      // Add the submit listener to the new form
      document.getElementById('pdf-generator-form').addEventListener('submit', handleGeneratePDF);
    }
  }

  /**
   * Load data entry page
   */
  function loadDataEntryPage() {
    UI.showPage('data-entry');
    renderDataEntryPage();
  }

  /**
   * Render data entry page
   */
  function renderDataEntryPage() {
    const weekSelector = document.getElementById('week-selector');
    const customDateRange = document.getElementById('custom-date-range');

    if (!weekSelector) return;

    // Reset and show placeholder
    const grid = document.getElementById('data-entry-grid');
    if (grid) {
      grid.innerHTML = '<p class="text-muted">Select a week above to start entering data</p>';
    }

    // Setup week selector listener
    weekSelector.addEventListener('change', handleWeekSelection, { once: false });

    // Setup custom date input listeners
    const customStart = document.getElementById('custom-start-date');
    const customEnd = document.getElementById('custom-end-date');
    if (customStart && customEnd) {
      customStart.addEventListener('change', () => handleWeekSelection());
      customEnd.addEventListener('change', () => handleWeekSelection());
    }

    // Setup form submission
    const form = document.getElementById('data-entry-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSaveWeekData();
      });
    }

    // Load and display previously entered weeks
    renderPreviousEntriesList();

    // Set default to current week
    if (weekSelector.value === '') {
      weekSelector.value = 'current';
      handleWeekSelection();
    }
  }

  /**
   * Handle week selection change
   */
  function handleWeekSelection() {
    const weekSelector = document.getElementById('week-selector');
    const customDateRange = document.getElementById('custom-date-range');
    const selection = weekSelector.value;

    let weekStart, weekEnd;

    if (selection === 'current') {
      weekStart = Utils.getWeekStart(new Date());
      weekEnd = Utils.getWeekEnd(new Date());
      customDateRange.style.display = 'none';
    } else if (selection === 'previous') {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      weekStart = Utils.getWeekStart(lastWeek);
      weekEnd = Utils.getWeekEnd(lastWeek);
      customDateRange.style.display = 'none';
    } else if (selection === 'custom') {
      customDateRange.style.display = 'block';
      const customStart = document.getElementById('custom-start-date');
      const customEnd = document.getElementById('custom-end-date');

      if (!customStart.value || !customEnd.value) {
        const grid = document.getElementById('data-entry-grid');
        grid.innerHTML = '<p class="text-muted">Please select start and end dates</p>';
        return;
      }

      weekStart = new Date(customStart.value);
      weekEnd = new Date(customEnd.value);
    } else {
      return;
    }

    renderDataGrid(weekStart, weekEnd);
  }

  /**
   * Render the 7-day data entry grid
   */
  function renderDataGrid(weekStart, weekEnd) {
    const grid = document.getElementById('data-entry-grid');
    const weekTitle = document.getElementById('week-title');
    const habits = Storage.getActiveHabits(state.currentQuarter);
    const metrics = Storage.getActiveMetrics(state.currentQuarter);
    const existingEntries = Storage.getEntriesForRange(weekStart, weekEnd);

    // Create a map of entries by date for quick lookup
    const entriesByDate = {};
    existingEntries.forEach(entry => {
      entriesByDate[entry.date] = entry;
    });

    // Update week title
    const startFormatted = Utils.formatDateReadable(weekStart);
    const endFormatted = Utils.formatDateReadable(weekEnd);
    weekTitle.textContent = `Week of ${startFormatted} - ${endFormatted}`;

    // Get 7 days of the week
    const weekDates = Utils.getWeekDates(weekStart);

    // Check if there are any habits or metrics
    if (habits.length === 0 && metrics.length === 0) {
      grid.innerHTML = '<p class="text-muted">No habits or metrics to track. Create them in the Habits & Metrics page.</p>';
      return;
    }

    // Build grid HTML
    let gridHTML = '<div class="table-wrapper"><table class="data-table" style="width: 100%; border-collapse: collapse;">';

    // Header row with day names and dates
    gridHTML += '<thead><tr><th style="text-align: left; padding: var(--spacing-sm); border: 1px solid var(--color-gray-200);">Item</th>';
    weekDates.forEach(date => {
      const dayName = Utils.getShortDayName(date);
      const dayNum = date.getDate();
      gridHTML += `<th style="text-align: center; padding: var(--spacing-sm); border: 1px solid var(--color-gray-200);">${dayName}<br><small>${dayNum}</small></th>`;
    });
    gridHTML += '</tr></thead><tbody>';

    // Habits rows
    habits.forEach(habit => {
      gridHTML += `<tr><td style="padding: var(--spacing-sm); border: 1px solid var(--color-gray-200); font-weight: 500;">${habit.title}${habit.is_one_off ? ' <span style="color: var(--color-orange-600);">(one-off)</span>' : ''}</td>`;

      weekDates.forEach(date => {
        const dateStr = Utils.formatDateISO(date);
        const entry = entriesByDate[dateStr];
        const isChecked = entry && entry.habits && entry.habits[habit.id] ? 'checked' : '';

        gridHTML += `<td style="text-align: center; padding: var(--spacing-sm); border: 1px solid var(--color-gray-200);">
          <input type="checkbox" class="habit-check" data-habit-id="${habit.id}" data-date="${dateStr}" ${isChecked}>
        </td>`;
      });

      gridHTML += '</tr>';
    });

    // Metrics rows
    metrics.forEach(metric => {
      const scale = metric.scale || 10;
      gridHTML += `<tr><td style="padding: var(--spacing-sm); border: 1px solid var(--color-gray-200); font-weight: 500;">${metric.title} (0-${scale})${metric.is_one_off ? ' <span style="color: var(--color-orange-600);">(one-off)</span>' : ''}</td>`;

      weekDates.forEach(date => {
        const dateStr = Utils.formatDateISO(date);
        const entry = entriesByDate[dateStr];
        const value = entry && entry.metrics && entry.metrics[metric.id] ? entry.metrics[metric.id] : '';

        gridHTML += `<td style="text-align: center; padding: var(--spacing-sm); border: 1px solid var(--color-gray-200);">
          <input type="number" min="0" max="${scale}" class="metric-input" data-metric-id="${metric.id}" data-date="${dateStr}" value="${value}" style="width: 50px; padding: var(--spacing-xs);">
        </td>`;
      });

      gridHTML += '</tr>';
    });

    gridHTML += '</tbody></table></div>';

    grid.innerHTML = gridHTML;

    // Check for missing data in previous week
    checkMissingPreviousWeekData();
  }

  /**
   * Check if previous week has missing data and show warning
   */
  function checkMissingPreviousWeekData() {
    const now = new Date();
    const lastWeek = new Date(now);
    lastWeek.setDate(lastWeek.getDate() - 7);

    const lastWeekStart = Utils.getWeekStart(lastWeek);
    const lastWeekEnd = Utils.getWeekEnd(lastWeek);
    const lastWeekEntries = Storage.getEntriesForRange(lastWeekStart, lastWeekEnd);

    const habits = Storage.getActiveHabits(state.currentQuarter);
    const metrics = Storage.getActiveMetrics(state.currentQuarter);
    const expectedDays = 7;
    const totalExpectedEntries = (habits.length + metrics.length) * expectedDays;

    if (lastWeekEntries.length === 0 && (habits.length > 0 || metrics.length > 0)) {
      // Previous week has no entries at all
      const alert = document.createElement('div');
      alert.className = 'alert alert-warning';
      alert.innerHTML = '⚠️ <strong>Previous week incomplete</strong> - You have not entered any data for the previous week yet.';

      const grid = document.getElementById('data-entry-grid');
      if (grid && grid.parentElement) {
        grid.parentElement.insertBefore(alert, grid);
      }
    } else if (lastWeekEntries.length > 0 && lastWeekEntries.length < totalExpectedEntries) {
      // Previous week is partially filled
      const incompleteDays = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(lastWeekStart);
        date.setDate(date.getDate() + i);
        const dateStr = Utils.formatDateISO(date);
        const hasEntry = lastWeekEntries.some(e => e.date === dateStr);
        if (!hasEntry) {
          incompleteDays.push(Utils.getShortDayName(date));
        }
      }

      if (incompleteDays.length > 0) {
        const alert = document.createElement('div');
        alert.className = 'alert alert-warning';
        alert.innerHTML = `⚠️ <strong>Previous week partially complete</strong> - Missing data for: ${incompleteDays.join(', ')}`;

        const grid = document.getElementById('data-entry-grid');
        if (grid && grid.parentElement) {
          grid.parentElement.insertBefore(alert, grid);
        }
      }
    }
  }

  /**
   * Render previously entered weeks list
   */
  function renderPreviousEntriesList() {
    const list = document.getElementById('previous-entries-list');
    const allEntries = Storage.loadDailyEntries();

    if (!list) return;

    if (allEntries.length === 0) {
      list.innerHTML = '<p class="text-muted">No previous entries yet</p>';
      return;
    }

    // Group entries by week
    const weekMap = {};
    allEntries.forEach(entry => {
      const date = new Date(entry.date);
      const weekStart = Utils.getWeekStart(date);
      const weekKey = Utils.formatDateISO(weekStart);

      if (!weekMap[weekKey]) {
        weekMap[weekKey] = {
          weekStart: weekStart,
          weekEnd: Utils.getWeekEnd(weekStart),
          entryCount: 0
        };
      }
      weekMap[weekKey].entryCount++;
    });

    // Sort weeks by date (newest first)
    const weeks = Object.values(weekMap).sort((a, b) => b.weekStart - a.weekStart);

    list.innerHTML = weeks.map(week => `
      <div style="padding: var(--spacing-md); border-bottom: 1px solid var(--color-gray-200); cursor: pointer;" onclick="App.loadWeekForEdit('${Utils.formatDateISO(week.weekStart)}')">
        <strong>${Utils.formatDateReadable(week.weekStart)} - ${Utils.formatDateReadable(week.weekEnd)}</strong>
        <span style="color: var(--color-gray-500);">(${week.entryCount} day${week.entryCount !== 1 ? 's' : ''})</span>
      </div>
    `).join('');
  }

  /**
   * Load a week for editing
   */
  function loadWeekForEdit(weekStartStr) {
    const weekStart = new Date(weekStartStr);
    const weekSelector = document.getElementById('week-selector');
    const customStart = document.getElementById('custom-start-date');
    const customEnd = document.getElementById('custom-end-date');

    // Set custom selection and load
    weekSelector.value = 'custom';
    customStart.value = weekStartStr;
    customEnd.value = Utils.formatDateISO(Utils.getWeekEnd(weekStart));
    document.getElementById('custom-date-range').style.display = 'block';

    renderDataGrid(weekStart, Utils.getWeekEnd(weekStart));
  }

  /**
   * Validate weekly data form
   */
  function validateWeekDataForm() {
    const errors = [];
    const weekSelector = document.getElementById('week-selector');

    if (!weekSelector.value) {
      errors.push('Please select a week');
      return errors;
    }

    // Check if at least some data is entered
    const checkboxes = document.querySelectorAll('.habit-check');
    const inputs = document.querySelectorAll('.metric-input');

    let hasData = false;

    checkboxes.forEach(cb => {
      if (cb.checked) hasData = true;
    });

    inputs.forEach(input => {
      if (input.value && input.value !== '') hasData = true;
    });

    if (!hasData) {
      errors.push('Please enter at least some data for the week');
    }

    // Validate metric ranges
    inputs.forEach(input => {
      const value = input.value;
      if (value !== '' && value !== undefined) {
        const num = parseInt(value);
        const metricId = input.getAttribute('data-metric-id');
        const metric = Storage.getMetric(metricId);
        const maxScale = metric ? metric.scale : 10;
        if (isNaN(num) || num < 0 || num > maxScale) {
          errors.push(`Metric values must be between 0 and ${maxScale}`);
          return;
        }
      }
    });

    return errors;
  }

  /**
   * Show data entry form errors
   */
  function showDataEntryErrors(errors) {
    const grid = document.getElementById('data-entry-grid');
    const errorAlert = document.createElement('div');
    errorAlert.id = 'data-entry-errors';
    errorAlert.className = 'alert alert-danger';
    errorAlert.innerHTML = errors.map(e => `<p>${e}</p>`).join('');

    if (grid && grid.parentElement) {
      grid.parentElement.insertBefore(errorAlert, grid);
    }
  }

  /**
   * Hide data entry form errors
   */
  function hideDataEntryErrors() {
    const errorAlert = document.getElementById('data-entry-errors');
    if (errorAlert) {
      errorAlert.remove();
    }
  }

  /**
   * Handle save week data
   */
  function handleSaveWeekData() {
    hideDataEntryErrors();
    const errors = validateWeekDataForm();

    if (errors.length > 0) {
      showDataEntryErrors(errors);
      return;
    }

    const weekSelector = document.getElementById('week-selector');
    const selection = weekSelector.value;
    let weekStart, weekEnd;

    if (selection === 'current') {
      weekStart = Utils.getWeekStart(new Date());
      weekEnd = Utils.getWeekEnd(new Date());
    } else if (selection === 'previous') {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      weekStart = Utils.getWeekStart(lastWeek);
      weekEnd = Utils.getWeekEnd(lastWeek);
    } else if (selection === 'custom') {
      const customStart = document.getElementById('custom-start-date');
      const customEnd = document.getElementById('custom-end-date');
      weekStart = new Date(customStart.value);
      weekEnd = new Date(customEnd.value);
    }

    // Get form values
    const weekNotes = document.querySelector('textarea[name="week_notes"]').value.trim();
    const checkboxes = document.querySelectorAll('.habit-check');
    const inputs = document.querySelectorAll('.metric-input');

    // Group data by date
    const dataByDate = {};
    const weekDates = Utils.getWeekDates(weekStart);

    weekDates.forEach(date => {
      const dateStr = Utils.formatDateISO(date);
      dataByDate[dateStr] = {
        date: dateStr,
        habits: {},
        metrics: {},
        notes: weekNotes
      };
    });

    // Collect habit data
    checkboxes.forEach(cb => {
      const habitId = cb.getAttribute('data-habit-id');
      const date = cb.getAttribute('data-date');
      dataByDate[date].habits[habitId] = cb.checked;
    });

    // Collect metric data
    inputs.forEach(input => {
      const metricId = input.getAttribute('data-metric-id');
      const date = input.getAttribute('data-date');
      const value = input.value;
      if (value !== '') {
        dataByDate[date].metrics[metricId] = parseInt(value);
      }
    });

    // Save each day's data
    Object.values(dataByDate).forEach(entry => {
      // Only save if there's data
      const hasHabits = Object.keys(entry.habits).length > 0;
      const hasMetrics = Object.keys(entry.metrics).length > 0;
      if (hasHabits || hasMetrics) {
        Storage.saveDailyEntry(entry);
      }
    });

    UI.showNotification('Week\'s data saved successfully!', 'success');

    // Reset form
    document.getElementById('data-entry-form').reset();
    document.getElementById('week-selector').value = 'current';

    // Re-render page to show updates
    renderDataEntryPage();
  }

  /**
   * Load reviews page
   */
  function loadReviewsPage() {
    UI.showPage('reviews');
    renderReviewsPage();
  }

  /**
   * Render reviews page
   */
  function renderReviewsPage() {
    // Setup export type change listener to show validation warnings
    const exportTypeSelect = document.getElementById('export-type');
    if (exportTypeSelect) {
      exportTypeSelect.addEventListener('change', (e) => {
        displayValidationWarnings(e.target.value);
      });

      // Show warnings for default export type
      displayValidationWarnings(exportTypeSelect.value);
    }

    const reviews = Storage.loadReviewSummaries();
    const reviewsList = document.querySelector('#reviews-list');

    if (reviewsList) {
      if (reviews.length > 0) {
        reviewsList.innerHTML = reviews.map(review => `
          <div class="card" style="margin-bottom: var(--spacing-md);">
            <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
              <h4 class="card-title" style="margin: 0;">${review.type === 'monthly' ? 'Monthly' : 'Quarterly'} Review - ${Utils.formatDateReadable(review.date)}</h4>
              <button class="delete-review-btn" data-review-date="${review.date}" style="background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--color-danger, #d32f2f); padding: 0;" title="Delete review">×</button>
            </div>
            <div class="card-body">
              <p>${review.summary_text}</p>
              ${review.updates_made ? `<p><strong>Updates:</strong> ${review.updates_made}</p>` : ''}
            </div>
          </div>
        `).join('');

        // Add event listeners to delete buttons
        document.querySelectorAll('.delete-review-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            const reviewDate = btn.getAttribute('data-review-date');
            handleDeleteReview(reviewDate);
          });
        });
      } else {
        reviewsList.innerHTML = '<p style="color: var(--color-gray-500);">No reviews yet.</p>';
      }
    }
  }

  /**
   * Handle data export (monthly, quarterly, or all)
   */
  function handleExportData() {
    const exportType = document.querySelector('#export-type').value;
    const today = new Date();

    // Determine period based on export type
    let period, currentQuarter;
    if (exportType === 'monthly') {
      period = Utils.getDateRange(30);
    } else if (exportType === 'quarterly') {
      currentQuarter = Utils.getCurrentQuarter();
      const quarterStart = Utils.getQuarterStart(currentQuarter);
      const quarterEnd = Utils.getQuarterEnd(currentQuarter);
      period = {
        start_date: Utils.formatDateISO(quarterStart),
        end_date: Utils.formatDateISO(quarterEnd)
      };
    } else {
      // All data
      period = { start_date: '1900-01-01', end_date: Utils.formatDateISO(today) };
    }

    // Load all necessary data
    const goals = Storage.loadGoals();
    const habits = Storage.loadHabits();
    const metrics = Storage.loadMetrics();
    const dailyEntries = Storage.loadDailyEntries();

    // Filter entries by period
    const periodEntries = dailyEntries.filter(entry => {
      const entryDate = new Date(entry.date);
      const periodStart = new Date(period.start_date);
      const periodEnd = new Date(period.end_date);
      return entryDate >= periodStart && entryDate <= periodEnd;
    });

    // Calculate statistics
    const habitStats = Utils.calculateHabitCompletionRates(periodEntries, habits, period);
    const metricStats = Utils.calculateMetricTrends(periodEntries, metrics, period);

    // Build export JSON
    const exportData = {
      export_type: exportType,
      export_date: new Date().toISOString(),
      period: period,
      current_goals: goals,
      current_habits: habits,
      current_metrics: metrics,
      daily_entries: periodEntries,
      stats: {
        habit_completion_rates: habitStats,
        metric_trends: metricStats
      }
    };

    // Generate filename
    const dateString = Utils.formatDateISO(today);
    const filename = `goaltracker-export-${exportType}-${dateString}.json`;

    // Trigger download
    const dataStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

  }

  /**
   * Handle review form submission
   */
  function handleImportReview(event) {
    event.preventDefault();

    const form = document.querySelector('#import-review-form');
    const summary = document.querySelector('textarea[name="summary"]').value.trim();
    const reviewType = document.querySelector('select[name="review_type"]').value;
    const updates = document.querySelector('textarea[name="updates"]').value.trim();

    // Validation
    if (!summary || !reviewType) {
      console.error('Form validation failed: missing required fields');
      return;
    }

    // Create review object
    const today = new Date();
    const review = {
      date: Utils.formatDateISO(today),
      type: reviewType,
      summary_text: summary,
      updates_made: updates || null,
      created_at: today.toISOString()
    };

    // Save review
    Storage.saveReviewSummary(review);

    // Clear form
    form.reset();

    // Re-render reviews
    renderReviewsPage();

    // Show success message
    if (UI.showToast) {
      UI.showToast('Review saved successfully!', 'success');
    } else {
      alert('Review saved successfully!');
    }

  }

  /**
   * Handle delete review
   */
  function handleDeleteReview(reviewDate) {
    if (!confirm('Are you sure you want to delete this review?')) {
      return;
    }

    Storage.deleteReviewSummary(reviewDate);
    renderReviewsPage();

    if (UI.showToast) {
      UI.showToast('Review deleted', 'info');
    }

  }

  /**
   * Load settings page
   */
  function loadSettingsPage() {
    UI.showPage('settings');
    renderSettingsPage();
  }

  /**
   * Render settings page
   */
  function renderSettingsPage() {
    const usage = Storage.getStorageUsage();
    UI.setText('#storage-usage', Utils.formatBytes(usage));

    // Render validation status
    renderValidationStatus();

    // Setup export type change listener
    const exportTypeSelect = document.getElementById('export-type');
    if (exportTypeSelect) {
      exportTypeSelect.addEventListener('change', (e) => {
        displayValidationWarnings(e.target.value);
      });

      // Show warnings for default export type
      displayValidationWarnings(exportTypeSelect.value);
    }
  }

  /**
   * Load analytics page
   */
  function loadAnalyticsPage() {
    UI.showPage('analytics');
    renderAnalyticsDashboard();
  }

  /**
   * Render analytics dashboard
   */
  function renderAnalyticsDashboard() {
    const quarterSelector = document.getElementById('quarter-selector');
    const currentQuarter = Utils.getCurrentQuarter();

    // Populate quarter selector
    const quarters = getAvailableQuarters();
    quarterSelector.innerHTML = quarters.map(q =>
      `<option value="${q}" ${q === currentQuarter ? 'selected' : ''}>${q}</option>`
    ).join('');

    // Setup quarter selector change listener
    quarterSelector.removeEventListener('change', handleQuarterChange);
    quarterSelector.addEventListener('change', handleQuarterChange);

    // Render initial dashboard with current quarter
    updateAnalyticsDashboard(currentQuarter);
  }

  /**
   * Get available quarters from data
   */
  function getAvailableQuarters() {
    const goals = Storage.loadGoals();
    const quarters = new Set();

    goals.forEach(g => {
      if (g.quarter) quarters.add(g.quarter);
    });

    const sorted = Array.from(quarters).sort().reverse();
    return sorted.length > 0 ? sorted : [Utils.getCurrentQuarter()];
  }

  /**
   * Handle quarter selector change
   */
  function handleQuarterChange(event) {
    const selectedQuarter = event.target.value;
    updateAnalyticsDashboard(selectedQuarter);
  }

  /**
   * Update analytics dashboard with quarter data
   */
  function updateAnalyticsDashboard(quarter) {
    // Load data for selected quarter
    const goals = Storage.getGoalsForQuarterWithStatus(quarter, ['active', 'embedding', 'paused', 'archived']);
    const habits = Storage.getHabitsForQuarter(quarter, true);
    const metrics = Storage.getMetricsForQuarter(quarter, true);
    const entries = Storage.getEntriesForQuarter(quarter);

    // Calculate statistics
    const stats = Utils.calculateQuarterlyStats(entries, goals, habits, metrics, quarter);
    const goalProgress = Utils.calculateGoalProgress(goals, entries);

    // Update summary cards
    document.getElementById('completion-rate').textContent = `${stats.entry_completion_rate}%`;
    document.getElementById('completion-days').textContent = stats.total_entries;
    document.getElementById('habit-completion').textContent = `${stats.habit_stats.daily_average || 0}%`;
    document.getElementById('metrics-count').textContent = Object.keys(stats.metric_stats.per_metric || {}).length;

    // Update habits table
    renderHabitsTable(habits, entries, stats.habit_stats.per_habit);

    // Update metrics table
    renderMetricsTable(metrics, entries, stats.metric_stats.per_metric);

    // Update goals progress
    renderGoalsProgress(goalProgress);

    // Try to render comparison
    renderQuarterComparison(quarter);

    // Wire up export buttons
    wireExportButtons(quarter);
  }

  /**
   * Render habits performance table
   */
  function renderHabitsTable(habits, entries, habitStats) {
    const tbody = document.getElementById('habits-table-body');
    const noHabitsMsg = document.getElementById('no-habits-message');

    if (habits.length === 0) {
      tbody.innerHTML = '';
      noHabitsMsg.style.display = 'block';
      return;
    }

    noHabitsMsg.style.display = 'none';
    tbody.innerHTML = '';

    habits.forEach(habit => {
      const stats = habitStats[habit.id];
      const completion = stats ? stats.completion_rate : 0;
      const streaks = Utils.calculateStreaks(entries, habit.id);
      const completionColor = completion >= 80 ? 'var(--color-success)' : completion >= 50 ? 'var(--color-warning)' : 'var(--color-danger)';
      const trendIcon = getTrendIcon(Utils.detectMetricTrend(entries, habit.id).direction);

      // Extract habit completion pattern (1 for completed, 0 for not)
      const habitValues = entries
        .slice(-30)  // Last 30 days
        .map(entry => (entry.habits && entry.habits[habit.id] && entry.habits[habit.id].completed) ? 1 : 0);

      // Create trend object for sparkline
      const habitTrend = { direction: Utils.detectMetricTrend(entries, habit.id).direction };

      // Create table row
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--color-border)';

      // Name cell
      const nameTd = document.createElement('td');
      nameTd.style.padding = 'var(--spacing-sm)';
      nameTd.style.textAlign = 'left';
      nameTd.textContent = habit.title;
      tr.appendChild(nameTd);

      // Completion % cell
      const completionTd = document.createElement('td');
      completionTd.style.padding = 'var(--spacing-sm)';
      completionTd.style.textAlign = 'center';
      completionTd.style.color = completionColor;
      completionTd.style.fontWeight = '600';
      completionTd.textContent = `${completion}%`;
      tr.appendChild(completionTd);

      // Streaks cell
      const streaksTd = document.createElement('td');
      streaksTd.style.padding = 'var(--spacing-sm)';
      streaksTd.style.textAlign = 'center';
      streaksTd.style.fontSize = '0.9rem';
      streaksTd.innerHTML = `<span style="color: var(--color-info);">${streaks.current_streak}</span>/<span style="color: var(--color-muted);">${streaks.longest_streak}</span>`;
      tr.appendChild(streaksTd);

      // Sparkline + Trend cell
      const sparklineTd = document.createElement('td');
      sparklineTd.style.padding = 'var(--spacing-sm)';
      sparklineTd.style.textAlign = 'center';
      sparklineTd.style.fontSize = '1.2rem';

      // Create container for sparkline and icon
      const container = document.createElement('div');
      container.className = 'sparkline-container';

      // Add sparkline if we have values
      if (habitValues.length > 0) {
        const sparkline = UI.createMetricSparkline(habitValues, habitTrend);
        if (sparkline) {
          container.appendChild(sparkline);
        }
      }

      // Add trend icon
      const iconSpan = document.createElement('span');
      iconSpan.textContent = trendIcon;
      container.appendChild(iconSpan);

      sparklineTd.appendChild(container);
      tr.appendChild(sparklineTd);

      tbody.appendChild(tr);
    });
  }

  /**
   * Render metrics trends table
   */
  function renderMetricsTable(metrics, entries, metricStats) {
    const tbody = document.getElementById('metrics-table-body');
    const noMetricsMsg = document.getElementById('no-metrics-message');

    if (metrics.length === 0) {
      tbody.innerHTML = '';
      noMetricsMsg.style.display = 'block';
      return;
    }

    noMetricsMsg.style.display = 'none';
    tbody.innerHTML = '';

    metrics.forEach(metric => {
      const stats = metricStats[metric.id];
      const average = stats ? stats.average : 'N/A';
      const min = stats ? stats.min : 'N/A';
      const max = stats ? stats.max : 'N/A';
      const trend = stats ? stats.trend : 'stable';
      const trendIcon = getTrendIcon(trend);

      // Extract metric values for sparkline
      const metricValues = entries
        .filter(entry => entry.metrics && entry.metrics[metric.id] !== undefined && entry.metrics[metric.id] !== null && entry.metrics[metric.id] !== '')
        .map(entry => parseFloat(entry.metrics[metric.id]))
        .filter(v => !isNaN(v));

      // Create trend object for sparkline
      const metricTrend = stats ? { direction: stats.trend } : { direction: 'stable' };

      // Create table row
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--color-border)';

      // Name cell
      const nameTd = document.createElement('td');
      nameTd.style.padding = 'var(--spacing-sm)';
      nameTd.style.textAlign = 'left';
      nameTd.textContent = metric.title;
      tr.appendChild(nameTd);

      // Average cell
      const avgTd = document.createElement('td');
      avgTd.style.padding = 'var(--spacing-sm)';
      avgTd.style.textAlign = 'center';
      avgTd.style.fontWeight = '600';
      avgTd.textContent = average;
      tr.appendChild(avgTd);

      // Min-Max cell
      const rangeTd = document.createElement('td');
      rangeTd.style.padding = 'var(--spacing-sm)';
      rangeTd.style.textAlign = 'center';
      rangeTd.style.fontSize = '0.9rem';
      rangeTd.textContent = `${min} - ${max}`;
      tr.appendChild(rangeTd);

      // Sparkline + Trend cell
      const sparklineTd = document.createElement('td');
      sparklineTd.style.padding = 'var(--spacing-sm)';
      sparklineTd.style.textAlign = 'center';
      sparklineTd.style.fontSize = '1.2rem';

      // Create container for sparkline and icon
      const container = document.createElement('div');
      container.className = 'sparkline-container';

      // Add sparkline if we have values
      if (metricValues.length > 0) {
        const sparkline = UI.createMetricSparkline(metricValues, metricTrend);
        if (sparkline) {
          container.appendChild(sparkline);
        }
      }

      // Add trend icon
      const iconSpan = document.createElement('span');
      iconSpan.textContent = trendIcon;
      container.appendChild(iconSpan);

      sparklineTd.appendChild(container);
      tr.appendChild(sparklineTd);

      tbody.appendChild(tr);
    });
  }

  /**
   * Render goals progress cards
   */
  function renderGoalsProgress(goalProgress) {
    const container = document.getElementById('goals-progress-container');
    const noGoalsMsg = document.getElementById('no-goals-message');

    const goalsArray = Object.values(goalProgress);

    if (goalsArray.length === 0) {
      container.innerHTML = '';
      noGoalsMsg.style.display = 'block';
      return;
    }

    noGoalsMsg.style.display = 'none';

    container.innerHTML = goalsArray.map(goal => {
      const progressColor = goal.progress_percentage >= 80 ? 'var(--color-success)' : goal.progress_percentage >= 50 ? 'var(--color-warning)' : 'var(--color-danger)';

      return `
        <div style="margin-bottom: var(--spacing-lg); padding: var(--spacing-md); background: var(--color-bg-secondary); border-radius: var(--border-radius); border-left: 4px solid ${progressColor};">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--spacing-md);">
            <div>
              <h4 style="margin: 0; font-weight: 600;">${goal.name}</h4>
              <p style="margin: var(--spacing-xs) 0 0; font-size: 0.85rem; color: var(--color-muted);">${goal.status}</p>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 1.5rem; font-weight: bold; color: ${progressColor};">${goal.progress_percentage}%</div>
            </div>
          </div>
          <div style="background: var(--color-border); height: 8px; border-radius: 4px; overflow: hidden;">
            <div style="background: ${progressColor}; height: 100%; width: ${goal.progress_percentage}%;"></div>
          </div>
          <p style="margin: var(--spacing-md) 0 0; font-size: 0.85rem; color: var(--color-muted);">
            ${goal.completed_milestones} of ${goal.total_milestones} milestones completed
          </p>
        </div>
      `;
    }).join('');
  }

  /**
   * Render quarter-over-quarter comparison
   */
  function renderQuarterComparison(quarter) {
    const comparisonSection = document.getElementById('comparison-section');
    const tbody = document.getElementById('comparison-table-body');

    // Get previous quarter
    const [q, year] = quarter.split('-');
    const currentQ = parseInt(q.substring(1));
    let prevQ, prevYear;

    if (currentQ === 1) {
      prevQ = 4;
      prevYear = parseInt(year) - 1;
    } else {
      prevQ = currentQ - 1;
      prevYear = parseInt(year);
    }

    const previousQuarter = `Q${prevQ}-${prevYear}`;

    // Try to load previous quarter data
    const prevGoals = Storage.getGoalsForQuarterWithStatus(previousQuarter, ['active', 'embedding', 'paused', 'archived']);
    const prevHabits = Storage.getHabitsForQuarter(previousQuarter, true);
    const prevMetrics = Storage.getMetricsForQuarter(previousQuarter, true);
    const prevEntries = Storage.getEntriesForQuarter(previousQuarter);

    if (prevEntries.length === 0) {
      comparisonSection.style.display = 'none';
      return;
    }

    comparisonSection.style.display = 'block';

    // Calculate comparison stats
    const currentStats = Utils.calculateQuarterlyStats(Storage.getEntriesForQuarter(quarter), Storage.getGoalsForQuarterWithStatus(quarter, ['active', 'embedding', 'paused', 'archived']), Storage.getHabitsForQuarter(quarter, true), Storage.getMetricsForQuarter(quarter, true), quarter);
    const previousStats = Utils.calculateQuarterlyStats(prevEntries, prevGoals, prevHabits, prevMetrics, previousQuarter);

    const comparison = {
      'Entry Completion': {
        previous: previousStats.entry_completion_rate,
        current: currentStats.entry_completion_rate
      },
      'Habit Completion': {
        previous: previousStats.habit_stats.daily_average || 0,
        current: currentStats.habit_stats.daily_average || 0
      }
    };

    tbody.innerHTML = Object.entries(comparison).map(([metric, values]) => {
      const change = values.current - values.previous;
      const changePercent = values.previous > 0 ? ((change / values.previous) * 100).toFixed(0) : 0;
      const changeColor = change > 0 ? 'var(--color-success)' : change < 0 ? 'var(--color-danger)' : 'var(--color-muted)';
      const changeIcon = change > 0 ? '↑' : change < 0 ? '↓' : '→';

      return `
        <tr style="border-bottom: 1px solid var(--color-border);">
          <td style="padding: var(--spacing-sm); text-align: left; font-weight: 500;">${metric}</td>
          <td style="padding: var(--spacing-sm); text-align: center;">${values.previous}%</td>
          <td style="padding: var(--spacing-sm); text-align: center; font-weight: 600;">${values.current}%</td>
          <td style="padding: var(--spacing-sm); text-align: center; color: ${changeColor}; font-weight: 600;">
            ${changeIcon} ${changePercent}%
          </td>
        </tr>
      `;
    }).join('');
  }

  /**
   * Get trend icon
   */
  function getTrendIcon(direction) {
    switch(direction) {
      case 'up': return '📈';
      case 'down': return '📉';
      case 'stable': return '➡️';
      default: return '➡️';
    }
  }

  /**
   * Wire up export buttons
   */
  function wireExportButtons(quarter) {
    const exportAnalyticsBtn = document.getElementById('export-analytics-btn');
    const exportComparisonBtn = document.getElementById('export-comparison-btn');

    exportAnalyticsBtn.removeEventListener('click', () => {});
    exportAnalyticsBtn.addEventListener('click', () => handleExportAnalytics(quarter));

    if (document.getElementById('comparison-section').style.display !== 'none') {
      exportComparisonBtn.style.display = 'block';
      exportComparisonBtn.removeEventListener('click', () => {});
      exportComparisonBtn.addEventListener('click', () => handleExportComparison(quarter));
    } else {
      exportComparisonBtn.style.display = 'none';
    }
  }

  /**
   * Handle analytics export
   */
  function handleExportAnalytics(quarter) {
    const goals = Storage.getGoalsForQuarterWithStatus(quarter, ['active', 'embedding', 'paused', 'archived']);
    const habits = Storage.getHabitsForQuarter(quarter, true);
    const metrics = Storage.getMetricsForQuarter(quarter, true);
    const entries = Storage.getEntriesForQuarter(quarter);

    const stats = Utils.calculateQuarterlyStats(entries, goals, habits, metrics, quarter);
    const goalProgress = Utils.calculateGoalProgress(goals, entries);

    const exportData = {
      export_type: 'analytics',
      export_date: new Date().toISOString(),
      quarter: quarter,
      statistics: stats,
      goal_progress: goalProgress
    };

    downloadJSON(exportData, `goaltracker-analytics-${quarter}-${Utils.formatDateISO(new Date())}.json`);
  }

  /**
   * Handle comparison export
   */
  function handleExportComparison(quarter) {
    const analyticsData = Storage.exportQuarterlyData(quarter);
    analyticsData.export_type = 'quarterly-detailed';

    downloadJSON(analyticsData, `goaltracker-export-${quarter}-detailed-${Utils.formatDateISO(new Date())}.json`);
  }

  /**
   * Download JSON file helper
   */
  function downloadJSON(data, filename) {
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

  }

  /**
   * Handle backup data
   */
  function handleBackupData() {
    const btn = document.querySelector('#backup-data-btn');
    const originalText = btn?.textContent;

    // Show loading state
    if (btn) {
      btn.classList.add('is-loading');
      btn.disabled = true;
    }

    try {
      const allData = Storage.exportAllData();
      const filename = `goaltracker-backup-${Utils.formatDateISO(new Date())}.json`;

      downloadJSON(allData, filename);

      if (UI.showToast) {
        UI.showToast('Backup created successfully!', 'success');
      } else {
        alert('Backup created successfully!');
      }

    } finally {
      // Remove loading state
      if (btn) {
        btn.classList.remove('is-loading');
        btn.disabled = false;
      }
    }
  }

  /**
   * Handle restore file selected
   */
  let restoreFileData = null;

  function handleRestoreFileSelected(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        restoreFileData = JSON.parse(e.target.result);
        UI.showModal('restore-modal');
      } catch (error) {
        console.error('Error parsing restore file:', error);
        if (UI.showToast) {
          UI.showToast('Invalid backup file. Please select a valid JSON file.', 'danger');
        } else {
          alert('Invalid backup file. Please select a valid JSON file.');
        }
      }
    };
    reader.readAsText(file);
  }

  /**
   * Handle confirm restore
   */
  function handleConfirmRestore() {
    if (!restoreFileData) {
      alert('No restore data loaded');
      return;
    }

    const btn = document.querySelector('#confirm-restore-btn');
    const cancelBtn = document.querySelector('#cancel-restore-btn');
    const mode = document.querySelector('input[name="restore-mode"]:checked').value;

    // Show loading state
    if (btn) {
      btn.classList.add('is-loading');
      btn.disabled = true;
    }
    if (cancelBtn) {
      cancelBtn.disabled = true;
    }

    try {
      const success = Storage.importData(restoreFileData, mode);

      if (success) {
        UI.hideModal('restore-modal');
        restoreFileData = null;

        if (UI.showToast) {
          UI.showToast(`Data restored successfully using ${mode} mode!`, 'success');
        } else {
          alert(`Data restored successfully using ${mode} mode!`);
        }

        // Reload the page to reflect changes
        setTimeout(() => {
          location.reload();
        }, 1000);
      } else {
        if (UI.showToast) {
          UI.showToast('Error restoring data. Please try again.', 'danger');
        } else {
          alert('Error restoring data. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error restoring data:', error);
      if (UI.showToast) {
        UI.showToast('Error restoring data: ' + error.message, 'danger');
      } else {
        alert('Error restoring data: ' + error.message);
      }
    } finally {
      // Remove loading state
      if (btn) {
        btn.classList.remove('is-loading');
        btn.disabled = false;
      }
      if (cancelBtn) {
        cancelBtn.disabled = false;
      }
    }
  }

  /**
   * Handle clear all data
   */
  function handleClearData() {
    if (!confirm('Are you absolutely sure? This will permanently delete ALL your data. This cannot be undone!')) {
      return;
    }

    if (!confirm('FINAL WARNING: This will delete all goals, habits, metrics, entries, and reviews. Click OK to continue.')) {
      return;
    }

    const btn = document.querySelector('#clear-data-btn');

    // Show loading state
    if (btn) {
      btn.classList.add('is-loading');
      btn.disabled = true;
    }

    try {
      Storage.clearAll();

      if (UI.showToast) {
        UI.showToast('All data cleared. Reloading...', 'warning');
      } else {
        alert('All data cleared. Reloading...');
      }

      // Reload the page
      setTimeout(() => {
        location.reload();
      }, 1000);
    } catch (error) {
      console.error('Error clearing data:', error);
      if (UI.showToast) {
        UI.showToast('Error clearing data: ' + error.message, 'danger');
      } else {
        alert('Error clearing data: ' + error.message);
      }
    } finally {
      // Remove loading state
      if (btn) {
        btn.classList.remove('is-loading');
        btn.disabled = false;
      }
    }
  }

  /**
   * Validate export data and return warnings
   */
  function validateExportData(exportType) {
    const warnings = [];

    // Load data
    const goals = Storage.loadGoals();
    const habits = Storage.loadHabits();
    const metrics = Storage.loadMetrics();
    const entries = Storage.loadDailyEntries();
    const reviews = Storage.loadReviewSummaries();

    // Check for empty data
    if (goals.length === 0) {
      warnings.push({ level: 'warning', message: 'No goals defined. Add goals before exporting.' });
    }

    if (habits.length === 0 && metrics.length === 0) {
      warnings.push({ level: 'warning', message: 'No habits or metrics tracked. Add trackers to collect data.' });
    }

    // Check entry completion
    if (entries.length === 0) {
      warnings.push({ level: 'error', message: 'No data entries yet. Start tracking before exporting.' });
    } else {
      const completionRate = (entries.length / 90) * 100;
      if (completionRate < 50) {
        warnings.push({
          level: 'warning',
          message: `Low data entry rate (${Math.round(completionRate)}%). Consider completing more days of tracking.`
        });
      }
    }

    // Check for goals without target dates
    const goalsWithoutDates = goals.filter(g => g.milestones && g.milestones.some(m => !m.target_date));
    if (goalsWithoutDates.length > 0) {
      warnings.push({
        level: 'info',
        message: `${goalsWithoutDates.length} goal(s) have milestones without target dates.`
      });
    }

    return warnings;
  }

  /**
   * Display validation warnings
   */
  function displayValidationWarnings(exportType) {
    const validationSection = document.getElementById('export-validation-section');
    const container = document.getElementById('validation-warnings-container');

    if (!validationSection || !container) return;

    const warnings = validateExportData(exportType);

    if (warnings.length === 0) {
      validationSection.style.display = 'none';
      return;
    }

    validationSection.style.display = 'block';
    container.innerHTML = warnings.map(w => {
      let bgColor, icon, textColor;

      switch (w.level) {
        case 'error':
          bgColor = 'rgba(239, 68, 68, 0.1)';
          textColor = 'var(--color-danger)';
          icon = '❌';
          break;
        case 'warning':
          bgColor = 'rgba(245, 158, 11, 0.1)';
          textColor = 'var(--color-warning)';
          icon = '⚠️';
          break;
        case 'info':
          bgColor = 'rgba(59, 130, 246, 0.1)';
          textColor = 'var(--color-info)';
          icon = 'ℹ️';
          break;
        default:
          bgColor = 'rgba(107, 114, 128, 0.1)';
          textColor = 'var(--color-muted)';
          icon = '📝';
      }

      return `
        <div style="background: ${bgColor}; border-left: 4px solid ${textColor}; padding: var(--spacing-md); margin-bottom: var(--spacing-md); border-radius: 4px; color: ${textColor};">
          <span style="margin-right: 8px;">${icon}</span>${w.message}
        </div>
      `;
    }).join('');
  }

  /**
   * Render data validation status in settings
   */
  function renderValidationStatus() {
    const container = document.getElementById('validation-status-container');
    if (!container) return;

    const goals = Storage.loadGoals();
    const habits = Storage.loadHabits();
    const metrics = Storage.loadMetrics();
    const entries = Storage.loadDailyEntries();

    const completionRate = entries.length > 0 ? (entries.length / 90) * 100 : 0;
    let statusHTML = '<ul style="list-style: none; padding: 0; margin: 0;">';

    statusHTML += `<li style="padding: var(--spacing-sm) 0;">✅ <strong>${goals.length}</strong> goal(s) defined</li>`;
    statusHTML += `<li style="padding: var(--spacing-sm) 0;">✅ <strong>${habits.length + metrics.length}</strong> tracker(s) active</li>`;
    statusHTML += `<li style="padding: var(--spacing-sm) 0;">✅ <strong>${entries.length}</strong> data entries (${Math.round(completionRate)}% completion)</li>`;
    statusHTML += `<li style="padding: var(--spacing-sm) 0;">✅ <strong>${Storage.loadReviewSummaries().length}</strong> review(s) saved</li>`;

    statusHTML += '</ul>';

    container.innerHTML = statusHTML;
  }

  /**
   * Handle PDF generation from form submission
   */
  function handleGeneratePDF(event) {
    if (event) event.preventDefault();

    // Get form inputs
    const form = document.getElementById('pdf-generator-form');
    const weekStartInput = document.getElementById('week-start-date').value;
    const includeHabits = document.querySelector('input[name="include_habits"]').checked;
    const includeMetrics = document.querySelector('input[name="include_metrics"]').checked;
    const includeNotes = document.querySelector('input[name="include_notes"]').checked;

    // Determine week range
    let weekStart, weekEnd;
    if (weekStartInput) {
      weekStart = new Date(weekStartInput);
    } else {
      // Current week (Monday to Sunday)
      const today = new Date();
      const dayOfWeek = today.getDay();
      const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust when day is Sunday
      weekStart = new Date(today.setDate(diff));
    }
    weekStart.setHours(0, 0, 0, 0);
    weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    // Get current quarter
    const currentQuarter = Utils.getCurrentQuarter();

    // Load active trackers
    const activeHabits = includeHabits ? Storage.getActiveHabits(currentQuarter) : [];
    const activeMetrics = includeMetrics ? Storage.getActiveMetrics(currentQuarter) : [];

    // Create PDF using jsPDF
    const jsPDFLibrary = window.jspdf?.jsPDF;
    if (!jsPDFLibrary) {
      alert('PDF library failed to load. Please refresh the page and try again.');
      return;
    }

    const doc = new jsPDFLibrary({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5'
    });

    // Set up for A5 page with margins optimized for Kindle Scribe
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 8;
    const contentWidth = pageWidth - (margin * 2);

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    // Create 7 daily pages (one per day)
    days.forEach((day, dayIndex) => {
      if (dayIndex > 0) {
        doc.addPage();
      }

      let yPosition = margin;

      // Date header
      const dayDate = new Date(weekStart);
      dayDate.setDate(dayDate.getDate() + dayIndex);
      const dateStr = dayDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });

      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(dateStr, margin, yPosition);
      yPosition += 8;

      // Tracker section - Habits
      if (activeHabits.length > 0) {
        doc.setFontSize(16);
        doc.setFont(undefined, 'bold');
        doc.text('Habits', margin, yPosition);
        yPosition += 6;

        doc.setFontSize(14);
        doc.setFont(undefined, 'normal');
        activeHabits.forEach(habit => {
          // Checkbox and habit name
          doc.rect(margin, yPosition - 1.5, 3, 3); // Checkbox
          doc.text(habit.title, margin + 5, yPosition);
          yPosition += 5;
        });
        yPosition += 2;
      }

      // Tracker section - Metrics
      if (activeMetrics.length > 0) {
        doc.setFontSize(16);
        doc.setFont(undefined, 'bold');
        doc.text('Metrics', margin, yPosition);
        yPosition += 6;

        doc.setFontSize(14);
        doc.setFont(undefined, 'normal');
        activeMetrics.forEach(metric => {
          const scale = metric.scale || 10;
          doc.text(`${metric.title} (0-${scale}): _____`, margin, yPosition);
          yPosition += 5;
        });
        yPosition += 2;
      }

      // Notes section - takes up remaining space
      if (includeNotes) {
        doc.setFontSize(9);
        doc.setFont(undefined, 'bold');
        doc.text('Notes', margin, yPosition);
        yPosition += 4;

        // Add lines for note-taking (optimized for Kindle Scribe writing)
        const lineSpacing = 10;
        const linesAvailable = Math.floor((pageHeight - margin - yPosition) / lineSpacing);
        doc.setDrawColor(200);
        doc.setFont(undefined, 'normal');
        doc.setFontSize(8);

        for (let i = 0; i < linesAvailable; i++) {
          doc.line(margin, yPosition, pageWidth - margin, yPosition);
          yPosition += lineSpacing;
        }
      }
    });

    // Download PDF
    const dateStr = weekStart.toISOString().split('T')[0];
    const filename = `Weekly_Tracker_${dateStr}.pdf`;
    doc.save(filename);

    UI.showNotification(`PDF generated and downloaded: ${filename}`, 'success');
  }

  /**
   * Initialize dark mode from saved preference
   */
  function initializeDarkMode() {
    const appConfig = Storage.loadAppConfig();
    const darkModeEnabled = appConfig.darkMode !== undefined ? appConfig.darkMode : true; // Default to dark mode

    if (darkModeEnabled) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Update the toggle checkbox if it exists
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    if (darkModeToggle) {
      darkModeToggle.checked = darkModeEnabled;
    }
  }

  /**
   * Toggle dark mode
   */
  function toggleDarkMode() {
    const isDarkMode = document.documentElement.classList.contains('dark');
    const newDarkModeState = !isDarkMode;

    if (newDarkModeState) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Save preference to app config
    const appConfig = Storage.loadAppConfig();
    appConfig.darkMode = newDarkModeState;
    Storage.saveAppConfig(appConfig);

  }

  /**
   * Get app state
   */
  function getState() {
    return state;
  }

  /**
   * Update app state
   */
  function setState(updates) {
    Object.assign(state, updates);
  }

  return {
    init,
    getState,
    setState,
    registerRoutes,
    loadDashboardPage,
    loadGoalsPage,
    loadHabitsMetricsPage,
    loadPdfGeneratorPage,
    loadDataEntryPage,
    loadReviewsPage,
    loadSettingsPage,
    editGoal,
    deleteGoal,
    showMilestoneForm,
    hideMilestoneForm,
    editMilestone,
    deleteMilestoneAction,
    editHabit,
    deleteHabit,
    editMetric,
    deleteMetric,
    loadWeekForEdit,
    handleGeneratePDF,
    toggleDarkMode,
    initializeDarkMode
  };
})();

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
