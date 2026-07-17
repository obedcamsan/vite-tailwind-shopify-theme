class HeaderMainMenu extends HTMLElement {
  constructor() {
    super();
    this.breakpoint = 768; // Mobile breakpoint
    this.menuItems = this.querySelectorAll(".menu-item.has-children");
  }

  connectedCallback() {
    this.updateMenuBehavior();
    window.addEventListener("resize", this.updateMenuBehavior.bind(this));

    // Attach event listeners to prevent default behavior for `no-click` links
    this.menuItems.forEach((menuItem) => {
      const link = menuItem.querySelector(".menu-link");
      link.addEventListener("click", (e) => {
        if (link.classList.contains("no-click")) {
          e.preventDefault();
        }
      });
    });
  }

  updateMenuBehavior() {
    const isMobile = window.innerWidth <= this.breakpoint;
    this.menuItems.forEach((menuItem) => {
      const link = menuItem.querySelector(".menu-link");
      if (isMobile) {
        link.classList.add("no-click");
      } else {
        link.classList.remove("no-click");
      }
    });
  }
}

customElements.define("header-main-menu", HeaderMainMenu);

class NavigationDrawer extends HTMLElement {
  constructor() {
    super();
    this.closeNavigationButton = document.querySelector(`button-close-navigation`);
    this.openNavigationButton = document.querySelector(`button-navigation`);
    this.navigationDrawer = this.querySelector(`.navigation-drawer`);
    this.submenuToggles = Array.from(this.querySelectorAll(".submenu-toggle"));
  }

  connectedCallback() {
    this.addEventListeners();
  }

  closeNavigation() {
    document.body.style.overflow = '';
    this.navigationDrawer.classList.remove("open");
    setTimeout(() => {
      this.classList.remove("open");
    }, 200);
  }

  openNavigation() {
    document.body.style.overflow = 'hidden';
    this.classList.add("open");
    setTimeout(() => {
      this.navigationDrawer.classList.add("open");
    }, 100);
  }

  toggleSubmenu(event) {
    const toggleElement = event.target.closest('.submenu-toggle');
    if (toggleElement) {
     const submenu = toggleElement.nextElementSibling;
     if (submenu) {
       const isHidden = submenu.classList.toggle('hidden');
       toggleElement.setAttribute('aria-expanded', !isHidden);
     }
   }
  }

  addEventListeners() {
    this.submenuToggles.forEach((toggle) => {
      toggle.addEventListener("click", (event) => this.toggleSubmenu(event));
    });
    this.closeNavigationButton.addEventListener("click", (event) => {
      this.closeNavigation(event);
    });
    this.openNavigationButton.addEventListener("click", (event) => {
      this.openNavigation(event);
    });
  }
}
customElements.define("navigation-drawer", NavigationDrawer);

class StickyScrollElement extends HTMLElement {
  constructor() {
    super();
    this.threshold = parseInt(this.getAttribute('threshold') || '100', 10); // Default to 100 pixels if not specified
    this.onScroll = this.onScroll.bind(this);
    this.header = document.querySelector('header'); // Select the header element
  }

  connectedCallback() {
    if (!this.header) {
      console.warn('No <header> element found to apply the class.');
      return;
    }
    window.addEventListener('scroll', this.onScroll);
    this.onScroll();
  }

  disconnectedCallback() {
    window.removeEventListener('scroll', this.onScroll);
  }

  onScroll() {
    if (!this.header) return;

    // Check if the scroll position exceeds the threshold
    if (window.scrollY > this.threshold) {
      this.header.classList.add('float-sticky');
      setTimeout(() => {
        this.header.classList.add('show');        
      }, 500);
    } else {
      this.header.classList.remove('float-sticky');
      this.header.classList.remove('show');
    }
  }
}

customElements.define('sticky-scroll', StickyScrollElement);