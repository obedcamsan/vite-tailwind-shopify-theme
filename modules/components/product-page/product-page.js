class VariantPicker extends HTMLElement {
  constructor() {
    super();
    this.radioInputs = this.querySelectorAll(".variant-radio");
    this.addToCartBtn = document.querySelector(
      `.buy_buttons product-form.product-form .product-form__buttons .product-form__submit`
    );
    this.radioInputs.forEach((radio) => {
      radio.addEventListener("change", () => this.selectedVariant());
    });
  }

  init() {
    const url = new URL(window.location.href);
    if (url.searchParams.has("variant")) {
      const variantId = url.searchParams.get("variant");
      const label = document.querySelector(
        `.variant-options-group label[data-id="${variantId}"]`
      );
      if (label) {
        label.click();
      } else {
        this.selectFirstVariant();
      }
    } else {
      this.selectFirstVariant();
    }
  }

  selectFirstVariant() {
    const label = document.querySelectorAll(
      `.variant-options-group label:not([no-available])`
    )[0];
    const selectedVariantId = label.getAttribute("data-id");
    this.updateQueryParam(selectedVariantId);
  }

  selectedVariant() {
    const selectedVariantId = Array.from(this.radioInputs)
      .filter((radio) => radio.checked)
      .map((radio) => radio.value);
    this.updateVariant(selectedVariantId);
    this.updateQueryParam(selectedVariantId);
  }

  updateQueryParam(value) {
    const url = new URL(window.location.href);
    url.searchParams.set("variant", value);
    window.history.pushState({}, "", url);
  }

  updateVariant(selectedVariantId) {
    document.querySelector(`input.product-variant-id`).value =
      selectedVariantId;
    const labels = document.querySelectorAll(
      `.variant-options-group label[data-id="${selectedVariantId}"]`
    );
    labels.forEach((label) => {
      if (label) {
        if (label.getAttribute("no-available") != null) {
          this.addToCartBtn.setAttribute("disabled", "");
        } else {
          this.addToCartBtn.removeAttribute("disabled");
        }
      }
    });
  }
}
customElements.define("variant-picker", VariantPicker);

class ProductInfo extends HTMLElement {
  constructor() {
    super();
    this.showBuyButtons = document.querySelector(
      ".product__info-container .buy_buttons .show-buy-buttons"
    );
    this.closeBuyButtons = document.querySelector(
      ".product__info-container .buy_buttons .close-buy-buttons"
    );
    this.showBuyButtons.addEventListener(
      "click",
      this.toggleBuyButtonsMobile.bind(this)
    );
    this.closeBuyButtons.addEventListener(
      "click",
      this.toggleBuyButtonsMobile.bind(this)
    );
  }

  toggleBuyButtonsMobile() {
    console.log(`toggleBuyButtonsMobile`);
    const buyButtonSection = document.querySelector(
      `.product__info-container > .buy_buttons`
    );
    if (buyButtonSection.classList.contains("active")) {
      buyButtonSection.classList.remove("active");
      document.querySelector(`html`).style.overflowY = "";
    } else {
      buyButtonSection.classList.add("active");
      document.querySelector(`html`).style.overflowY = "hidden";
    }
  }
}
customElements.define("product-info", ProductInfo);

class ProductImageMosaic extends HTMLElement {
  constructor() {
    super();
    this.mainImage = this.querySelector(".main-image img");
    this.thumbnailContainer = this.querySelector(".image-thumbnails");
    this.thumbnails = this.querySelectorAll(".image-thumbnails img");
    this.dots = this.querySelectorAll(".dots .dot");
    this.mobileBreakpoint = 768;
    this.resizeDelay = 200;

    // Bind methods once
    this.boundHandleScroll = this.handleScroll.bind(this);
  }

  connectedCallback() {
    this.initEventListeners();

    // Wait for full layout render before checking viewport
    requestAnimationFrame(() => {
      this.checkForMobileView();
    });

    // Debounced resize handler
    this.debouncedResizeHandler = this.debounce(() => {
      this.checkForMobileView();
    }, this.resizeDelay);

    window.addEventListener("resize", this.debouncedResizeHandler);
  }

  disconnectedCallback() {
    window.removeEventListener("resize", this.debouncedResizeHandler);
    this.thumbnailContainer.removeEventListener("scroll", this.boundHandleScroll);
  }

  initEventListeners() {
    // Thumbnail click events
    this.thumbnails.forEach((thumbnail) => {
      thumbnail.addEventListener("click", (event) => {
        const newSrc = event.target.src;
        const newSrcset = event.target.srcset || "";
        if (this.mainImage) {
          this.mainImage.src = newSrc;
          this.mainImage.srcset = newSrcset;
        }
      });
    });

    // Dot navigation
    this.dots.forEach((dot) => {
      dot.addEventListener("click", (event) => {
        this.querySelector(".dots .dot.active")?.classList.remove("active");

        const selectedDot = parseInt(event.target.getAttribute("image-i"), 10);
        event.target.classList.add("active");

        const selectedImg = this.thumbnails[selectedDot];
        if (selectedImg) {
          const offsetLeft = selectedImg.offsetLeft;
          this.thumbnailContainer.scrollTo({
            left: offsetLeft,
            behavior: "smooth",
          });
        }
      });
    });
  }

  checkForMobileView() {
    const isMobile = window.innerWidth <= this.mobileBreakpoint;
    if (isMobile) {
      this.enableSlider();
    } else {
      this.disableSlider();
    }
  }

  enableSlider() {
    if (!this.thumbnailContainer.classList.contains("slider")) {
      this.thumbnailContainer.classList.add("slider");

      // Apply mobile-friendly styles
      Object.assign(this.thumbnailContainer.style, {
        overflowX: "auto",
        display: "flex",
        scrollSnapType: "none",
      });

      this.thumbnails.forEach((img) => {
        Object.assign(img.style, {
          flex: "0 0 auto",
          marginRight: "8px",
          minWidth: "80px", // Helps with ultra-narrow screens
        });
      });

      this.thumbnailContainer.addEventListener("scroll", this.boundHandleScroll);
    }
  }

  disableSlider() {
    if (this.thumbnailContainer.classList.contains("slider")) {
      this.thumbnailContainer.classList.remove("slider");

      // Reset styles
      Object.assign(this.thumbnailContainer.style, {
        overflowX: "",
        display: "",
        scrollSnapType: "",
      });

      this.thumbnails.forEach((img) => {
        Object.assign(img.style, {
          flex: "",
          marginRight: "",
          minWidth: "",
        });
      });

      this.thumbnailContainer.removeEventListener("scroll", this.boundHandleScroll);
    }
  }

  handleScroll() {
    clearTimeout(this.scrollTimeout);
    this.scrollTimeout = setTimeout(() => {
      const scrollLeft = this.thumbnailContainer.scrollLeft;
      const thumbnailWidth = this.thumbnails[0].offsetWidth + 8;
      const nearestIndex = Math.round(scrollLeft / thumbnailWidth);

      this.querySelector(".dots .dot.active")?.classList.remove("active");
      if (this.dots[nearestIndex]) {
        this.dots[nearestIndex].classList.add("active");
      }

      const targetScrollLeft = nearestIndex * thumbnailWidth;
      this.thumbnailContainer.scrollTo({
        left: targetScrollLeft,
        behavior: "smooth",
      });
    }, 100);
  }

  // Utility: debounce any function
  debounce(func, wait) {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }
}

// Register the custom element
customElements.define("product-image-mosaic", ProductImageMosaic);

class QuantitySelector extends HTMLElement {
  constructor() {
    super();
    this.quantityInputs = document.querySelectorAll(`quantity-selector input[quantity-input]`);
    this.decrementBtn = this.querySelector(`[decrement-button]`);
    this.incrementBtn = this.querySelector(`[increment-button]`);
  }
  connectedCallback() {
    if (this.incrementBtn && this.quantityInputs) {
      this.incrementBtn.addEventListener(
        "click",
        this.incrementQuantity.bind(this)
      );
      this.decrementBtn.addEventListener(
        "click",
        this.decrementQuantity.bind(this)
      );
    }
  }
  incrementQuantity() {
    let currentValue = parseInt(this.quantityInputs[0].value, 10) || 0;
    currentValue += 1;
    this.updateQuantity(currentValue);
  }

  decrementQuantity() {
    let currentValue = parseInt(this.quantityInputs[0].value, 10) || 0;
    if (currentValue > 1) {
      currentValue -= 1;
      this.updateQuantity(currentValue);
    }
  }

  updateQuantity(quantity) {
   this.quantityInputs.forEach((quantityInput) => {
    quantityInput.value = quantity;
   })
  }

}

customElements.define("quantity-selector", QuantitySelector);
