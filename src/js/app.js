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

  /**
   * Initialize the application
   */
  function init() {
    console.log('Initializing Goal Tracker app...');

    // Check if localStorage is available
    if (!Storage.isAvailable()) {
      console.error('localStorage is not available');
      UI.showNotification('Error: localStorage is not available', 'danger');
      return;
    }

    // Initialize state
    state.currentQuarter = Utils.getCurrentQuarter();

    // Register routes
    registerRoutes();

    // Initialize router
    Router.init();

    // Setup event listeners
    setupEventListeners();

    // Display welcome message
    console.log('Goal Tracker app initialized successfully');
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
    Router.register('settings', loadSettingsPage);
  }

  /**
   * Setup global event listeners
   */
  function setupEventListeners() {
    // Setup navigation links
    const navLinks = document.querySelectorAll('nav a[data-route]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const route = link.getAttribute('data-route');
        Router.navigate(route);
      });
    });
  }

  /**
   * Load dashboard page
   */
  function loadDashboardPage() {
    console.log('Loading dashboard page...');
    UI.showPage('dashboard');
    renderDashboard();
  }

  /**
   * Render dashboard content
   */
  function renderDashboard() {
    const goals = Storage.loadGoals();
    const habits = Storage.getActiveHabits(state.currentQuarter);
    const metrics = Storage.getActiveMetrics(state.currentQuarter);

    // Update goal count
    UI.setText('#dashboard-goals-count', goals.length);

    // Update habit count
    UI.setText('#dashboard-habits-count', habits.length);

    // Update metric count
    UI.setText('#dashboard-metrics-count', metrics.length);

    // Render goals list
    const goalsList = document.querySelector('#dashboard-goals-list');
    if (goalsList) {
      if (goals.length > 0) {
        goalsList.innerHTML = goals.map(goal => `
          <div class="card" style="margin-bottom: var(--spacing-md);">
            <div style="display: flex; justify-content: space-between; align-items: start;">
              <div>
                <h4 style="margin: 0 0 var(--spacing-xs) 0;">${goal.title}</h4>
                <p style="margin: 0; color: var(--color-gray-500); font-size: var(--font-size-sm);">${goal.description}</p>
              </div>
              <span class="badge badge-${goal.status}">${goal.status}</span>
            </div>
          </div>
        `).join('');
      } else {
        goalsList.innerHTML = '<p style="color: var(--color-gray-500);">No goals yet. Create one to get started!</p>';
      }
    }
  }

  /**
   * Load goals page
   */
  function loadGoalsPage() {
    console.log('Loading goals page...');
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
            </div>
            <div class="card-body">
              <p>${goal.description}</p>
              <p><strong>Status:</strong> <span class="badge badge-${goal.status}">${goal.status}</span></p>
              <p><strong>Created:</strong> ${Utils.formatDateReadable(goal.created_date)}</p>
              ${goal.milestones && goal.milestones.length > 0 ? `
                <h4>Milestones:</h4>
                <ul>
                  ${goal.milestones.map(m => `
                    <li>${m.description} ${m.completed ? '✓' : ''}</li>
                  `).join('')}
                </ul>
              ` : ''}
            </div>
            <div class="card-footer">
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

    if (btnNewGoal) {
      btnNewGoal.addEventListener('click', () => showGoalForm());
    }

    if (btnCancel) {
      btnCancel.addEventListener('click', () => hideGoalForm());
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSaveGoal();
      });
    }
  }

  /**
   * Show goal form
   */
  function showGoalForm() {
    const formContainer = document.getElementById('goal-form-container');
    const form = document.getElementById('goal-form');
    const titleElement = document.getElementById('form-title');

    if (formContainer) {
      formContainer.style.display = 'block';
      form.reset();
      document.getElementById('goal-id').value = '';
      titleElement.textContent = 'Create New Goal';
    }
  }

  /**
   * Hide goal form
   */
  function hideGoalForm() {
    const formContainer = document.getElementById('goal-form-container');
    if (formContainer) {
      formContainer.style.display = 'none';
      document.getElementById('goal-form').reset();
      hideFormErrors();
    }
  }

  /**
   * Validate goal form
   */
  function validateGoalForm() {
    const form = document.getElementById('goal-form');
    const title = form.elements['title'].value.trim();
    const description = form.elements['description'].value.trim();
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

    return errors;
  }

  /**
   * Show form errors
   */
  function showFormErrors(errors) {
    const errorContainer = document.getElementById('goal-form-errors');
    const errorAlert = errorContainer.querySelector('.alert');

    if (errors.length > 0) {
      errorAlert.innerHTML = errors.map(e => `<p>${e}</p>`).join('');
      errorContainer.style.display = 'block';
    }
  }

  /**
   * Hide form errors
   */
  function hideFormErrors() {
    const errorContainer = document.getElementById('goal-form-errors');
    if (errorContainer) {
      errorContainer.style.display = 'none';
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
    const status = form.elements['status'].value;

    let goal;
    if (goalId) {
      // Edit existing goal
      goal = Storage.getGoal(goalId);
      goal.title = title;
      goal.description = description;
      goal.status = status;
      goal.updated_date = new Date().toISOString();
    } else {
      // Create new goal
      goal = {
        id: Utils.generateUUID(),
        title: title,
        description: description,
        status: status,
        created_date: new Date().toISOString(),
        updated_date: new Date().toISOString(),
        milestones: []
      };
    }

    Storage.saveGoal(goal);
    UI.showNotification(goalId ? 'Goal updated successfully!' : 'Goal created successfully!', 'success');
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
   * Load habits & metrics page
   */
  function loadHabitsMetricsPage() {
    console.log('Loading habits & metrics page...');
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
            <h4>${habit.title}</h4>
            <p>${habit.description}</p>
            <div class="button-group">
              <button class="button button-secondary button-sm">Edit</button>
              <button class="button button-danger button-sm">Delete</button>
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
        metricsList.innerHTML = metrics.map(metric => `
          <div class="card" style="margin-bottom: var(--spacing-md);">
            <h4>${metric.title}</h4>
            <p>${metric.description}</p>
            <div class="button-group">
              <button class="button button-secondary button-sm">Edit</button>
              <button class="button button-danger button-sm">Delete</button>
            </div>
          </div>
        `).join('');
      } else {
        metricsList.innerHTML = '<p style="color: var(--color-gray-500);">No metrics for this quarter.</p>';
      }
    }
  }

  /**
   * Load PDF generator page
   */
  function loadPdfGeneratorPage() {
    console.log('Loading PDF generator page...');
    UI.showPage('pdf-generator');
  }

  /**
   * Load data entry page
   */
  function loadDataEntryPage() {
    console.log('Loading data entry page...');
    UI.showPage('data-entry');
    renderDataEntryPage();
  }

  /**
   * Render data entry page
   */
  function renderDataEntryPage() {
    // This will be populated in Phase 1
  }

  /**
   * Load reviews page
   */
  function loadReviewsPage() {
    console.log('Loading reviews page...');
    UI.showPage('reviews');
    renderReviewsPage();
  }

  /**
   * Render reviews page
   */
  function renderReviewsPage() {
    const reviews = Storage.loadReviewSummaries();
    const reviewsList = document.querySelector('#reviews-list');

    if (reviewsList) {
      if (reviews.length > 0) {
        reviewsList.innerHTML = reviews.map(review => `
          <div class="card" style="margin-bottom: var(--spacing-md);">
            <div class="card-header">
              <h4 class="card-title">${review.type === 'monthly' ? 'Monthly' : 'Quarterly'} Review - ${Utils.formatDateReadable(review.date)}</h4>
            </div>
            <div class="card-body">
              <p>${review.summary_text}</p>
              ${review.updates_made ? `<p><strong>Updates:</strong> ${review.updates_made}</p>` : ''}
            </div>
          </div>
        `).join('');
      } else {
        reviewsList.innerHTML = '<p style="color: var(--color-gray-500);">No reviews yet.</p>';
      }
    }
  }

  /**
   * Load settings page
   */
  function loadSettingsPage() {
    console.log('Loading settings page...');
    UI.showPage('settings');
    renderSettingsPage();
  }

  /**
   * Render settings page
   */
  function renderSettingsPage() {
    const usage = Storage.getStorageUsage();
    UI.setText('#storage-usage', Utils.formatBytes(usage));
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
    deleteGoal
  };
})();

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
