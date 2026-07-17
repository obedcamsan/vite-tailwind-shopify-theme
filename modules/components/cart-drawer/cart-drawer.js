const fetchConfig = (type = "json") => {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: `application/${type}`,
    },
  };
};

class CartDrawer extends HTMLElement {
  constructor() {
    super();
    this.closeCartButton = document.querySelector(`button-close-cart`);
    this.openCartButton = document.querySelector(`cart-drawer-button`);
    this.cartDrawer = this.querySelector(`.cart-drawer`);
    this.quickAddToCartBound = this.quickAddToCart.bind(this);
    this.addToCartForms = document.querySelectorAll(`form[action="/cart/add"]`);
  }

  addEventListeners() {
    this.openCartButton.addEventListener("click", (event) => {
      this.openCart(event);
    });
    this.closeCartButton.addEventListener("click", (event) => {
      this.closeCart(event);
    });
    this.addToCartForms.forEach((addToCartForm) => {
      addToCartForm.removeEventListener("submit", this.quickAddToCartBound);
      addToCartForm.addEventListener("submit", this.quickAddToCartBound);
    });
  }

  connectedCallback() {
    this.addEventListeners();
  }

  showCartDrawer() {
    fetch(`${routes.cart_url}?section_id=cart-drawer`)
      .then((response) => response.text())
      .then((responseText) => {
        const html = new DOMParser().parseFromString(responseText, "text/html");
        const selectors = [
          "#cart-empty",
          "#cart-line-items",
          "#cart-summary",
          "#cart-buttons",
        ];
        for (const selector of selectors) {
          const targetElement = document.querySelector(selector);
          const sourceElement = html.querySelector(selector);
          if (targetElement && sourceElement) {
            targetElement.replaceWith(sourceElement);
          }
        }
      })
      .finally(() => {
        this.openCart();
      })
      .catch((e) => {
        console.error(e);
      });
  }

  quickAddToCart(event) {
    event.preventDefault();
    const form = event.target;
    form.parentNode.classList.remove("active");
    const formData = new FormData(form);
    const serializedData = {};
    for (const [key, value] of formData.entries()) {
      serializedData[key] = value;
    }
    try {
      fetch("/cart/add.js", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(serializedData),
      })
        .then((response) => response.json())
        .then((response) => {
          console.log(`response`, response);
        })
        .finally(() => {
          this.showCartDrawer();
        });
    } catch (error) {
      console.error("Error submitting the form:", error);
    }
  }

  closeCart() {
    document.body.style.overflow = "";
    this.cartDrawer.classList.remove("open");
    setTimeout(() => {
      this.classList.remove("open");
    }, 200);
  }

  openCart() {
    document.body.style.overflow = "hidden";
    this.classList.add("open");
    setTimeout(() => {
      this.cartDrawer.classList.add("open");
    }, 100);
  }
}
customElements.define("cart-drawer", CartDrawer);

class CartItems extends HTMLElement {
  constructor() {
    super();
    this.removeItemBtn = this.querySelector(`remove-item`);
    this.quantityInput = this.querySelector(`[quantity-input]`);
    this.decrementBtn = this.querySelector(`[decrement-button]`);
    this.incrementBtn = this.querySelector(`[increment-button]`);
    this.errorDiv = this.querySelector(`[item-error]`);
    this.itemId = this.getAttribute("data-index");
  }

  connectedCallback() {
    if (this.incrementBtn && this.quantityInput) {
      this.incrementBtn.addEventListener(
        "click",
        this.incrementQuantity.bind(this)
      );
      this.decrementBtn.addEventListener(
        "click",
        this.decrementQuantity.bind(this)
      );
    }
    this.removeItemBtn.addEventListener("click", this.removeItem.bind(this));
  }

  updateCartDrawer() {
    fetch(`${routes.cart_url}?section_id=cart-drawer`)
      .then((response) => response.text())
      .then((responseText) => {
        const html = new DOMParser().parseFromString(responseText, "text/html");
        const selectors = [
          "#cart-empty",
          "#cart-line-items",
          "#cart-summary",
          "#cart-buttons",
        ];
        for (const selector of selectors) {
          const targetElement = document.querySelector(selector);
          const sourceElement = html.querySelector(selector);
          if (targetElement && sourceElement) {
            targetElement.replaceWith(sourceElement);
          }
        }
      })
      .catch((e) => {
        console.error(e);
      });
  }

  removeItem() {
    this.classList.add("remove");
    this.updateQuantity(this.itemId, 0);
  }

  incrementQuantity() {
    let currentValue = parseInt(this.quantityInput.value, 10) || 0;
    currentValue += 1;
    this.updateQuantity(this.itemId, currentValue);
  }

  decrementQuantity() {
    let currentValue = parseInt(this.quantityInput.value, 10) || 0;
    if (currentValue > 1) {
      currentValue -= 1;
      this.updateQuantity(this.itemId, currentValue);
    }
  }

  updateLiveRegions(error) {
    this.errorDiv.innerHTML = error;
    setTimeout(() => {
      this.errorDiv.innerHTML = "";
    }, 3000);
  }

  updateQuantity(line, quantity) {
    const body = JSON.stringify({
      line,
      quantity,
    });
    let errorCode = false;
    fetch(`${routes.cart_change_url}`, { ...fetchConfig(), ...{ body } })
      .then((response) => {
        return response.text();
      })
      .then((state) => {
        const parsedState = JSON.parse(state);
        console.log(parsedState.errors);
        if (parsedState.errors) {
          errorCode = true;
          this.updateLiveRegions(parsedState.errors);
          return 0;
        }
        this.quantityInput.value = quantity;
      })
      .catch(() => {})
      .finally(() => {
        if(!errorCode){       
          this.updateCartDrawer();
        }
      });
  }
}
customElements.define("cart-items", CartItems);
