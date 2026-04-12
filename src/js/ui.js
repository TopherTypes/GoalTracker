/**
 * UI helper functions and components
 */

const UI = (() => {
  /**
   * Show a page (hide others)
   */
  function showPage(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll('[data-page]');
    pages.forEach(page => {
      page.classList.add('hidden');
    });

    // Show the requested page
    const page = document.querySelector(`[data-page="${pageId}"]`);
    if (page) {
      page.classList.remove('hidden');
    }
  }

  /**
   * Hide a page
   */
  function hidePage(pageId) {
    const page = document.querySelector(`[data-page="${pageId}"]`);
    if (page) {
      page.classList.add('hidden');
    }
  }

  /**
   * Show an element
   */
  function show(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.classList.remove('hidden');
    }
  }

  /**
   * Hide an element
   */
  function hide(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.classList.add('hidden');
    }
  }

  /**
   * Toggle visibility of an element
   */
  function toggle(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.classList.toggle('hidden');
    }
  }

  /**
   * Set element text content
   */
  function setText(selector, text) {
    const element = document.querySelector(selector);
    if (element) {
      element.textContent = text;
    }
  }

  /**
   * Set element HTML content
   */
  function setHTML(selector, html) {
    const element = document.querySelector(selector);
    if (element) {
      element.innerHTML = html;
    }
  }

  /**
   * Get element value (for form inputs)
   */
  function getValue(selector) {
    const element = document.querySelector(selector);
    return element ? element.value : null;
  }

  /**
   * Set element value
   */
  function setValue(selector, value) {
    const element = document.querySelector(selector);
    if (element) {
      element.value = value;
    }
  }

  /**
   * Add a CSS class to an element
   */
  function addClass(selector, className) {
    const element = document.querySelector(selector);
    if (element) {
      element.classList.add(className);
    }
  }

  /**
   * Remove a CSS class from an element
   */
  function removeClass(selector, className) {
    const element = document.querySelector(selector);
    if (element) {
      element.classList.remove(className);
    }
  }

  /**
   * Toggle a CSS class on an element
   */
  function toggleClass(selector, className) {
    const element = document.querySelector(selector);
    if (element) {
      element.classList.toggle(className);
    }
  }

  /**
   * Check if element has a class
   */
  function hasClass(selector, className) {
    const element = document.querySelector(selector);
    return element ? element.classList.contains(className) : false;
  }

  /**
   * Add event listener
   */
  function on(selector, event, callback) {
    const element = document.querySelector(selector);
    if (element) {
      element.addEventListener(event, callback);
    }
  }

  /**
   * Add event listener to multiple elements
   */
  function onAll(selector, event, callback) {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      element.addEventListener(event, callback);
    });
  }

  /**
   * Remove event listener
   */
  function off(selector, event, callback) {
    const element = document.querySelector(selector);
    if (element) {
      element.removeEventListener(event, callback);
    }
  }

  /**
   * Get element attributes
   */
  function getAttribute(selector, attr) {
    const element = document.querySelector(selector);
    return element ? element.getAttribute(attr) : null;
  }

  /**
   * Set element attribute
   */
  function setAttribute(selector, attr, value) {
    const element = document.querySelector(selector);
    if (element) {
      element.setAttribute(attr, value);
    }
  }

  /**
   * Remove element attribute
   */
  function removeAttribute(selector, attr) {
    const element = document.querySelector(selector);
    if (element) {
      element.removeAttribute(attr);
    }
  }

  /**
   * Clear all child elements
   */
  function clear(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.innerHTML = '';
    }
  }

  /**
   * Disable a button or form element
   */
  function disable(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.disabled = true;
    }
  }

  /**
   * Enable a button or form element
   */
  function enable(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.disabled = false;
    }
  }

  /**
   * Show a notification/alert
   */
  function showNotification(message, type = 'info', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type}`;
    notification.setAttribute('role', 'alert');
    notification.innerHTML = `
      <span>${message}</span>
      <button class="alert-close" aria-label="Close">&times;</button>
    `;

    const container = document.querySelector('#notification-container') || document.body;
    container.appendChild(notification);

    // Announce to screen readers via live region
    const srLiveRegion = document.querySelector('#sr-live-region');
    if (srLiveRegion) {
      srLiveRegion.textContent = message;
    }

    const closeBtn = notification.querySelector('.alert-close');
    closeBtn.addEventListener('click', () => {
      notification.remove();
    });

    if (duration > 0) {
      setTimeout(() => {
        notification.remove();
      }, duration);
    }
  }

  /**
   * Announce a message to screen readers via live region
   */
  function announceToScreenReader(message) {
    const srLiveRegion = document.querySelector('#sr-live-region');
    if (srLiveRegion) {
      srLiveRegion.textContent = message;
    }
  }

  /**
   * Show a confirmation dialog
   */
  function showConfirm(message) {
    return confirm(message);
  }

  /**
   * Show a modal
   */
  function showModal(modalId) {
    const modal = document.querySelector(`#${modalId}`);
    if (modal) {
      modal.classList.add('open');
    }
  }

  /**
   * Hide a modal
   */
  function hideModal(modalId) {
    const modal = document.querySelector(`#${modalId}`);
    if (modal) {
      modal.classList.remove('open');
    }
  }

  /**
   * Disable form inputs
   */
  function disableForm(formSelector) {
    const form = document.querySelector(formSelector);
    if (form) {
      const inputs = form.querySelectorAll('input, textarea, select, button');
      inputs.forEach(input => {
        input.disabled = true;
      });
    }
  }

  /**
   * Enable form inputs
   */
  function enableForm(formSelector) {
    const form = document.querySelector(formSelector);
    if (form) {
      const inputs = form.querySelectorAll('input, textarea, select, button');
      inputs.forEach(input => {
        input.disabled = false;
      });
    }
  }

  /**
   * Clear form inputs
   */
  function clearForm(formSelector) {
    const form = document.querySelector(formSelector);
    if (form) {
      form.reset();
    }
  }

  /**
   * Get form data as object
   */
  function getFormData(formSelector) {
    const form = document.querySelector(formSelector);
    if (!form) return {};

    const formData = new FormData(form);
    const data = {};
    formData.forEach((value, key) => {
      data[key] = value;
    });
    return data;
  }

  /**
   * Scroll to element
   */
  function scrollTo(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /**
   * Add loading state to button
   */
  function setButtonLoading(selector, isLoading) {
    const button = document.querySelector(selector);
    if (button) {
      if (isLoading) {
        button.disabled = true;
        button.innerHTML = '<span class="spinner spinner-sm"></span> Loading...';
      } else {
        button.disabled = false;
        button.innerHTML = button.getAttribute('data-original-text') || 'Submit';
      }
    }
  }

  /**
   * Format list of items as HTML list
   */
  function createList(items) {
    const ul = document.createElement('ul');
    items.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    return ul;
  }

  /**
   * Create a table row
   */
  function createTableRow(cells) {
    const tr = document.createElement('tr');
    cells.forEach(cell => {
      const td = document.createElement('td');
      td.textContent = cell;
      tr.appendChild(td);
    });
    return tr;
  }

  return {
    showPage,
    hidePage,
    show,
    hide,
    toggle,
    setText,
    setHTML,
    getValue,
    setValue,
    addClass,
    removeClass,
    toggleClass,
    hasClass,
    on,
    onAll,
    off,
    getAttribute,
    setAttribute,
    removeAttribute,
    clear,
    disable,
    enable,
    announceToScreenReader,
    showNotification,
    showConfirm,
    showModal,
    hideModal,
    disableForm,
    enableForm,
    clearForm,
    getFormData,
    scrollTo,
    setButtonLoading,
    createList,
    createTableRow
  };
})();

// Export for use in other modules
window.UI = UI;
