class SearchDrawer extends HTMLElement {
  constructor() {
    super();
    this.toggleButton = document.querySelector(`header search-header-button`);
    this.input = this.querySelector(`[search-input]`);
    this.resultsContainer = this.querySelector(`[search-results]`);
    this.loading = this.querySelector(`.loading`);
    //this.toggleButton = document.querySelector(``);
  }

  connectedCallback() {
    this.addEventListeners();
  }

  toggleSearchDrawer() {
    if (this.hasAttribute(`open`)) {
      this.removeAttribute(`open`);
      this.classList.remove(`opacity-100`);
      setTimeout(() => {
        this.toggleButton.removeAttribute(`open`);
        document.body.style.overflow = ``;
        this.input.value = ``;
        this.cleanSearchBox();
      }, 200);
    } else {
      document.body.style.overflow = `hidden`;
      this.setAttribute(`open`, ``);
      this.classList.add(`opacity-100`);
      this.toggleButton.setAttribute(`open`, ``);
    }
  }

  cleanSearchBox() {
    this.hideLoading();
  }

  showSearchBox() {
    this.searchBox.classList.remove(`hidden`);
    document.body.style.overflow = `hidden`;
  }

  showLoading() {
    console.log(`showLoading`);
    this.loading.classList.remove(`hidden`);
  }

  hideLoading() {
    console.log(`hideLoading`);
    this.loading.classList.add(`hidden`);
  }

  debounce(function_, wait) {
    return (...arguments_) => {
      if (this.timeout) {
        clearTimeout(this.timeout);
      }
      this.timeout = setTimeout(() => function_(...arguments_), wait);
    };
  }

  handleInput(event) {
    this.inputValue = event.target.value.trim();
    this.resultsContainer.innerHTML = ``;
    this.showLoading();
    if (this.inputValue.length > 0) {
      this.getResults(this.inputValue);
      return;
    }
    this.cleanSearchBox();
  }

  async getResults(query) {
    const searchUrl = `${window.Shopify.routes.root}search/suggest?q=${encodeURIComponent(query).replaceAll(`%20`,`+`)}&section_id=predictive-search&resources[limit]=8&resources[limit_scope]=each`;
    
    const response = await fetch(searchUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch search results`);
    }

    const htmlString = await response.text();
    const temporaryDiv = document.createElement(`div`);
    temporaryDiv.innerHTML = htmlString;

    const inSearchResults = temporaryDiv.querySelector(`#predictive-search-results-products-list`);

    if (inSearchResults) {
      this.resultsContainer.append(inSearchResults);
    } else {
      const noResults = temporaryDiv.querySelector(`[data-predictive-search-live-region-count-value]`);
      if (noResults) {
        this.resultsContainer.innerHTML = noResults.innerHTML;
      }
    }

    this.hideLoading();
  }

  addEventListeners() {
    this.toggleButton.addEventListener(`click`, (event) => {
      this.toggleSearchDrawer(event);
    });
    this.input.addEventListener(`input`,this.debounce(this.handleInput.bind(this), 500)
    );
    this.input.addEventListener(`focus`, this.handleInput.bind(this));
  }
}

customElements.define(`search-drawer`, SearchDrawer);
