class ThemeFilters extends HTMLElement {
  constructor() {
    super();
    this.initVariables();
    this.filtersBtn = document.querySelector(`#filters-btn`);
    this.CloseBtn = this.querySelector(`.btn-close`);
    this.onScroll = this.onScroll.bind(this);
    this.productsViewControl = document.querySelector("products-view-control");
    this.setFilterListeners();
    this.sectionId = document.querySelector(`filterable-section`).dataset.sectionId;
  }
  connectedCallback() {
    this.filtersBtn.addEventListener("click", this.openFilters.bind(this));
    this.CloseBtn.addEventListener("click", this.closeFilters.bind(this));

    let bodyRect = document.body.getBoundingClientRect(),
      elemRect = this.productsViewControl.getBoundingClientRect(),
      offset = elemRect.top - bodyRect.top;
    this.threshold = parseInt(offset);
    window.addEventListener("scroll", this.onScroll);
    this.onScroll();
  }

  initVariables() {
    this.filtersToggle = this.querySelector("[data-filters-toggle]");
    this.filterFormQuery = "[data-filters-form]";
    this.rootUrl = window.location.pathname;
  }

  onScroll() {
    if (!this.productsViewControl) return;
    if (window.scrollY > this.threshold) {
      this.productsViewControl.classList.add("float-sticky");
      setTimeout(() => {
        this.productsViewControl.classList.add("show");
      }, 500);
    } else {
      this.productsViewControl.classList.remove("float-sticky");
      this.productsViewControl.classList.remove("show");
    }
  }

  openFilters() {
    document.body.style.overflow = "hidden";
    this.classList.add("active");
  }

  closeFilters() {
    document.body.style.overflow = "";
    this.classList.remove("active");
  }
  replaceContent(newSectionElement, options = {}) {
    // We are passed the entire section, so we need to find this custom element within the HTML

    const newCustomElement = newSectionElement.querySelector(
      `[data-section-id="${this.sectionId}"]`
    );

    if (!newCustomElement) return;

    // Sometimes we replace the entire section
    if (this.dataset.slot || options.replaceEntireSection) {
      this.replaceWith(
        options.useInnerHtml ? newCustomElement.innerHTML : newCustomElement
      );
      this.loadScripts();
      this.afterSectionRender(options);
      // Return early if using replacing entire section. We don't need to replace individual slots.
      return;
    }

    if (options.useMorphdom) {
      morphdom(this, newCustomElement);
      this.afterSectionRender(options);
      // Return early if using morphdom. We don't need to replace individual slots. We don't need to re-load any scripts.
      return;
    }

    // Find all descendant elements with data-slot attribute and update each with new contents
    const oldSlots = this.querySelectorAll('[data-slot]');
    for (const oldSlotElement of oldSlots) {
      const slotName = oldSlotElement.dataset.slot;
      const newElementSlot = newCustomElement.querySelector(
        `[data-slot="${slotName}"]`
      );

      try {
        oldSlotElement.replaceWith(newElementSlot);
      } catch {
        console.error(
          `Failed to update slots.
           - Section ID: ${this.sectionId}
           - SlotName: ${slotName}
           - OldSlotEl: ${oldSlotElement}
           - newCustomElement: ${newCustomElement}
           - newElSlot: ${newElementSlot}`
        );
      }
    }

    this.loadScripts();

    this.afterSectionRender(options);
  }

  async loadSectionFromUrl(url = "", options = {}) {
    // Replace current URL in browser history if required
    if (options.replaceState) {
      window.history.replaceState(undefined, undefined, url);
    }

    // Load new HTML for this module's section from Section Rendering API
    const symbol = url.includes("?") ? "&" : "?";
    return fetch(`${url}${symbol}sections=${this.sectionId}`)
      .then((response) => response.json())
      .then((responseJson) => {
        let newSectionElement = new DOMParser().parseFromString(
          responseJson[this.sectionId],
          "text/html"
        );
        this.replaceContent(newSectionElement, options);
      });
  }

  calculateSectionRenderingUrl(filterForm) {
    let searchParameters;
    const sortBy = this.querySelector(`input[name="sort-by"]:checked`);
    const hiddenInputQ = this.querySelector('input[type="hidden"][name="q"]');

    if (filterForm) {
      const formData = new FormData(filterForm);
      searchParameters = this.removeEmptyParams(new URLSearchParams(formData));
      searchParameters.append("sort_by", sortBy.value);
      if (hiddenInputQ && hiddenInputQ.value) {
        searchParameters.append("q", hiddenInputQ.value);
      }
    } else {
      searchParameters = new URLSearchParams();

      // when resetting the filters, we need to persist these named existing URL params
      const searchParameterKeys = new Set(["sort_by"]);
      const initialUrlSearchParameters = new URLSearchParams(
        window.location.search
      );

      // iterate through the parameters in urlSearchParams
      for (const key of initialUrlSearchParameters.keys()) {
        if (searchParameterKeys.has(key)) {
          searchParameters.append(key, initialUrlSearchParameters.get(key));
        }
      }
      if (hiddenInputQ && hiddenInputQ.value) {
        searchParameters.append("q", hiddenInputQ.value);
      }
    }

    const href = `${this.rootUrl}?${searchParameters.toString()}`;
    return href;
  }

  setFilterListeners() {
    const filterForm = this.querySelector(this.filterFormQuery);
    const filterInputs = filterForm.querySelectorAll("input");
    for (const input of filterInputs) {
      input.addEventListener("change", () => {
        const href = this.calculateSectionRenderingUrl(filterForm);
        this.onFilterFormSubmit(href);
      });
    }
    const filterResetButtons = this.querySelectorAll("[data-filters-reset]");
    if (filterResetButtons.length === 0) return;
    for (const button of filterResetButtons) {
      button.addEventListener("click", () => {
        const resetHref = this.calculateSectionRenderingUrl();
        this.onFilterFormSubmit(resetHref);
      });
    }
    const filterRemoveButtons = this.querySelectorAll(
      "[data-remove-filter-group]"
    );
    if (filterRemoveButtons.length === 0) return;
    for (const button of filterRemoveButtons) {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        this.loadSectionFromUrl(button.href, {
          replaceState: true,
        });
      });
    }
  }

  removeEmptyParams(parameters) {
    const keysForDel = [];
    for (const [key, value] of parameters.entries()) {
      if (value == '') {
        keysForDel.push(key);
      }
    }

    for (const key of keysForDel) {
      parameters.delete(key);
    }
    return parameters;
  }


  applyFilters() {
    const filterForm = this.querySelector(this.filterFormQuery);
    const href = this.calculateSectionRenderingUrl(filterForm);
    this.onFilterFormSubmit(href);
  }

  setFilterListeners() {

    const filterForm = this.querySelector(this.filterFormQuery);
    const filterInputs = filterForm.querySelectorAll('input');

    for (const input of filterInputs) {
      input.addEventListener('change', () => {
        const href = this.calculateSectionRenderingUrl(filterForm);
        this.onFilterFormSubmit(href);
      });
    }

    // Reset all button
    const filterResetButtons = this.querySelectorAll('[data-filters-reset]');
    if (filterResetButtons.length === 0) return;
    for (const button of filterResetButtons) {
      button.addEventListener('click', () => {
        const resetHref = this.calculateSectionRenderingUrl();
        this.onFilterFormSubmit(resetHref);
      });
    }

    // Custom section render links e.g. remove single filter buttons, etc.
    const filterRemoveButtons = this.querySelectorAll(
      '[data-remove-filter-group]'
    );

    if (filterRemoveButtons.length === 0) return;
    for (const button of filterRemoveButtons) {
      button.addEventListener('click', event => {
        event.preventDefault();
        this.loadSectionFromUrl(button.href, {
          replaceState: true
        });
      });
    }
  }

  async onFilterFormSubmit(href) {
    location.href = href;
  }
}

customElements.define("theme-filters", ThemeFilters);
