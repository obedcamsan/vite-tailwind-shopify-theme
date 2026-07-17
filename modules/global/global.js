import { createKeySequenceListener } from "./secret";
import { formatMoney } from "@shopify/theme-currency";

const secretSequence = ["g", "o", "d", "s", "l", "a", "m", "b"];
createKeySequenceListener(secretSequence, () => {});

class DeviceDetector {
  static isMobile() {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const isMobileUserAgent =
      /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
        userAgent.toLowerCase()
      );
    const isMobileScreen = window.innerWidth <= 768;
    return isMobileUserAgent || isMobileScreen;
  }
}

const fetchConfig = (type = "json") => {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: `application/${type}`,
    },
  };
};

class ProductCardSlider extends HTMLElement {
  constructor() {
    super();
    this.images = this.querySelectorAll(".product-card__image");
    this.quickToBuyBtn = this.querySelector(".add-to-cart-btn");
    this.currentIndex = 0;
    this.touchStartX = 0;
    this.touchEndX = 0;
  }

  connectedCallback() {
    this.init();
  }

  init() {
    this.createControls();
    this.bindEvents();
    this.showImage(this.currentIndex);
    if (this.quickToBuyBtn) {
      this.quickToBuyForm = this.querySelector("product-form");
      this.quickToBuyBtn.addEventListener("click", () => this.toggleQuickBuy());
      this.querySelector(".close-quick-to-buy").addEventListener("click", () =>
        this.toggleQuickBuy()
      );
    }
  }

  toggleQuickBuy() {
    if (this.quickToBuyForm.classList.contains("active")) {
      this.quickToBuyForm.classList.remove("active");
    } else {
      this.quickToBuyForm.classList.add("active");
    }
  }

  createControls() {
    const prevArrow = document.createElement("button");
    prevArrow.classList.add("slider-arrow", "prev-arrow");
    prevArrow.innerHTML = `<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                 <path d="M5.5 1L1 5L5.5 9" stroke="#452B1A" stroke-linecap="round" stroke-linejoin="round"></path>
               </svg>`;

    const nextArrow = document.createElement("button");
    nextArrow.classList.add("slider-arrow", "next-arrow");
    nextArrow.innerHTML = `<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                 <path d="M1 1L5.5 5L1 9" stroke="#452B1A" stroke-linecap="round" stroke-linejoin="round"></path>
               </svg>`;

    this.appendChild(prevArrow);
    this.appendChild(nextArrow);
  }

  bindEvents() {
    if (!DeviceDetector.isMobile()) {
      this.querySelector("a").addEventListener("mouseover", () => {
        this.nextImage();
      });

      this.querySelector("a").addEventListener("mouseout", () => {
        this.prevImage();
      });
    }

    const prevArrow = this.querySelector(".prev-arrow");
    const nextArrow = this.querySelector(".next-arrow");

    prevArrow.addEventListener("click", () => this.prevImage());
    nextArrow.addEventListener("click", () => this.nextImage());
    this.addEventListener("touchstart", (e) => this.onTouchStart(e));
    this.addEventListener("touchmove", (e) => this.onTouchMove(e));
    this.addEventListener("touchend", () => this.onTouchEnd());
  }

  onTouchStart(e) {
    this.touchStartX = e.changedTouches[0].screenX;
  }

  onTouchMove(e) {
    this.touchEndX = e.changedTouches[0].screenX;
  }

  onTouchEnd() {
    if (this.touchStartX - this.touchEndX > 50) {
      this.nextImage(); // Swipe left
    } else if (this.touchEndX - this.touchStartX > 50) {
      this.prevImage(); // Swipe right
    }
  }

  showImage(index) {
    this.images.forEach((image, i) => {
      image.style.visibility = i === index ? "visible" : "hidden";
      image.style.opacity = i === index ? 1 : 0;
    });
    this.currentIndex = index;
  }

  prevImage() {
    if (this.currentIndex > 0) {
      this.showImage(this.currentIndex - 1);
    } else {
      this.showImage(this.images.length - 1);
    }
  }

  nextImage() {
    if (this.currentIndex < this.images.length - 1) {
      this.showImage(this.currentIndex + 1);
    } else {
      this.showImage(0);
    }
  }
}
customElements.define("product-card-slider", ProductCardSlider);

class CollectionSlider extends HTMLElement {
  constructor() {
    super();
    this.currentIndex = 0;
    this.dotsContainer = this.querySelector(".collection-dots");
    this.size = parseInt(this.getAttribute("products-desktop")) || 3;
    this.mobileSize = parseInt(this.getAttribute("products-mobile")) || 1;
    this.itemsPerViewport = this.size;
    this.startX = 0;
    this.isDragging = false;
  }

  initFunction() {
    this.createControls();
    this.updateSize();
    this.addSwipeDetection();
    window.addEventListener("resize", () => this.updateSize());
  }

  connectedCallback() {
    this.cards = Array.from(this.querySelector(".products-grid").children);
    if (this.cards.length > 0) {
      this.initFunction();
    } else {
      if (this.classList.contains("product-recommendations")) {
        fetch(this.dataset.url)
          .then((response) => response.text())
          .then((text) => {
            const html = document.createElement("div");
            html.innerHTML = text;
            const recommendations = html.querySelector(
              ".product-recommendations"
            );
            if (recommendations && recommendations.innerHTML.trim().length) {
              this.innerHTML = recommendations.innerHTML;
            }
          })
          .catch((e) => {
            console.error(`product-recommendations`);
            console.error(e);
          })
          .finally(() => {
            this.cards = Array.from(
              this.querySelector(".products-grid").children
            );
            this.initFunction();
          });
      }
    }
  }

  createControls() {
    const controls = document.createElement("div");
    controls.className = "carousel-controls";
    const prevButton = document.createElement("button");
    prevButton.className = "carousel-button";
    prevButton.innerHTML = `<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 1L1 5L5.5 9" stroke="#452B1A" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
    prevButton.onclick = () => this.prev();
    const nextButton = document.createElement("button");
    nextButton.className = "carousel-button";
    nextButton.innerHTML = `<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5.5 5L1 9" stroke="#452B1A" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
    nextButton.onclick = () => this.next();
    controls.appendChild(prevButton);
    controls.appendChild(nextButton);
    this.appendChild(controls);
  }

  updateSize() {
    const isMobile = window.innerWidth < 768;
    this.itemsPerViewport = isMobile ? this.mobileSize : this.size;
    this.style.setProperty("--size", this.itemsPerViewport);
    this.dotsContainer.innerHTML = "";
    const dotsQuantity = Math.ceil(this.cards.length / this.itemsPerViewport);
    for (let i = 0; i < dotsQuantity; i++) {
      const newDot = document.createElement("div");
      newDot.classList.add("dot");
      if (i == 0) {
        newDot.classList.add("active");
      }
      newDot.setAttribute("dot", i);
      newDot.addEventListener("click", this.changeSlide.bind(this));
      this.dotsContainer.appendChild(newDot);
    }
    this.render();
  }

  changeSlide(event) {
    if (!event.target.classList.contains("active")) {
      this.querySelector(".dot.active").classList.remove("active");
      const dot = event.target.getAttribute("dot");
      event.target.classList.add("active");
      const firstCard = this.cards[0];
      const cardWidth = firstCard.offsetWidth;
      const index = this.itemsPerViewport * dot;
      const offset = -index * cardWidth;
      this.cards.forEach((card) => {
        card.style.transform = `translateX(${offset}px)`;
      });
    }
  }

  render() {
    const firstCard = this.cards[0];
    const cardWidth = firstCard.offsetWidth;
    const offset = -this.currentIndex * cardWidth;
    this.cards.forEach((card) => {
      card.style.transform = `translateX(${offset}px)`;
    });
  }

  prev() {
    this.currentIndex = Math.max(this.currentIndex - this.itemsPerViewport, 0);
    this.render();
  }

  next() {
    const maxIndex = this.cards.length - this.itemsPerViewport;
    this.currentIndex = Math.min(
      this.currentIndex + this.itemsPerViewport,
      maxIndex
    );
    this.render();
  }

  addSwipeDetection() {
    const grid = this.querySelector(".products-grid");

    let startX = 0;
    let startTime = 0;

    const onSwipeStart = (e) => {
      startX = e.touches[0].clientX;
      startTime = new Date().getTime();
    };

    const onSwipeEnd = (e) => {
      const endX = e.changedTouches[0].clientX;
      const deltaX = endX - startX;
      const elapsedTime = new Date().getTime() - startTime;

      const threshold = 200; // Minimum swipe distance in pixels
      const allowedTime = 500; // Maximum swipe duration in ms

      if (Math.abs(deltaX) > threshold && elapsedTime < allowedTime) {
        if (deltaX > 0) {
          this.prev();
        } else {
          this.next();
        }
      }
    };

    grid.addEventListener("touchstart", onSwipeStart);
    grid.addEventListener("touchend", onSwipeEnd);
  }
}
customElements.define("collection-slider", CollectionSlider);

class BannerSlider extends HTMLElement {
  constructor() {
    super();
    this.currentIndex = 0;
    this.dotsContainer = this.querySelector(".banners-dots");
    this.size = parseInt(this.getAttribute("banners-desktop")) || 3;
    this.mobileSize = parseInt(this.getAttribute("banners-mobile")) || 1;
    this.itemsPerViewport = this.size;
    this.startX = 0;
    this.isDragging = false;
  }

  initFunction() {
    this.createControls();
    this.updateSize();
    this.addSwipeDetection();
    window.addEventListener("resize", () => this.updateSize());
  }

  connectedCallback() {
    this.cards = Array.from(this.querySelector(".banners-slider").children);
    this.initFunction();
  }

  createControls() {
    const controls = document.createElement("div");
    controls.className = "carousel-controls";
    const prevButton = document.createElement("button");
    prevButton.className = "carousel-button";
    prevButton.innerHTML = `<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 1L1 5L5.5 9" stroke="#452B1A" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
    prevButton.onclick = () => this.prev();
    const nextButton = document.createElement("button");
    nextButton.className = "carousel-button";
    nextButton.innerHTML = `<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5.5 5L1 9" stroke="#452B1A" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
    nextButton.onclick = () => this.next();
    controls.appendChild(prevButton);
    controls.appendChild(nextButton);
    this.appendChild(controls);
  }

  updateSize() {
    const isMobile = window.innerWidth < 768;
    this.itemsPerViewport = isMobile ? this.mobileSize : this.size;
    this.style.setProperty("--size", this.itemsPerViewport);
    this.dotsContainer.innerHTML = "";
    const dotsQuantity = Math.ceil(this.cards.length / this.itemsPerViewport);
    for (let i = 0; i < dotsQuantity; i++) {
      const newDot = document.createElement("div");
      newDot.classList.add("dot");
      if (i == 0) {
        newDot.classList.add("active");
      }
      newDot.setAttribute("dot", i);
      newDot.addEventListener("click", this.changeSlide.bind(this));
      this.dotsContainer.appendChild(newDot);
    }
    this.render();
  }

  changeSlide(event) {
    if (!event.target.classList.contains("active")) {
      this.querySelector(".dot.active").classList.remove("active");
      const dot = event.target.getAttribute("dot");
      event.target.classList.add("active");
      const firstCard = this.cards[0];
      const cardWidth = firstCard.offsetWidth;
      const index = this.itemsPerViewport * dot;
      const offset = -index * cardWidth;
      this.cards.forEach((card) => {
        card.style.transform = `translateX(${offset}px)`;
      });
    }
  }

  render() {
    const firstCard = this.cards[0];
    const cardWidth = firstCard.offsetWidth;
    const offset = -this.currentIndex * cardWidth;
    this.cards.forEach((card) => {
      card.style.transform = `translateX(${offset}px)`;
    });
  }

  prev() {
    this.currentIndex = Math.max(this.currentIndex - this.itemsPerViewport, 0);
    this.render();
  }

  next() {
    const maxIndex = this.cards.length - this.itemsPerViewport;
    this.currentIndex = Math.min(
      this.currentIndex + this.itemsPerViewport,
      maxIndex
    );
    this.render();
  }

  addSwipeDetection() {
    const grid = this.querySelector(".banners-slider");

    let startX = 0;
    let startTime = 0;

    const onSwipeStart = (e) => {
      startX = e.touches[0].clientX;
      startTime = new Date().getTime();
    };

    const onSwipeEnd = (e) => {
      const endX = e.changedTouches[0].clientX;
      const deltaX = endX - startX;
      const elapsedTime = new Date().getTime() - startTime;
      const threshold = 200;
      const allowedTime = 500;
      if (Math.abs(deltaX) > threshold && elapsedTime < allowedTime) {
        if (deltaX > 0) {
          this.prev();
        } else {
          this.next();
        }
      }
    };

    grid.addEventListener("touchstart", onSwipeStart);
    grid.addEventListener("touchend", onSwipeEnd);
  }
}

customElements.define("banners-slider", BannerSlider);

class AccountMenu extends HTMLElement {
  constructor() {
    super();
    this.open = false;
    this.innerMenu = this.querySelector(`ul`);
    this.handleDocumentClick = this.handleDocumentClick.bind(this);
  }

  connectedCallback() {
    this.addEventListener("click", () => this.openAccountMenu());
    document.addEventListener("click", this.handleDocumentClick);
  }

  disconnectedCallback() {
    document.removeEventListener("click", this.handleDocumentClick);
  }

  openAccountMenu() {
    if (!this.open) {
      this.open = true;
      this.innerMenu.classList.add("active");
    } else {
      this.closeAccountMenu();
    }
  }

  closeAccountMenu() {
    if (this.open) {
      this.open = false;
      this.innerMenu.classList.remove("active");
    }
  }

  handleDocumentClick(event) {
    if (!this.contains(event.target)) {
      this.closeAccountMenu();
    }
  }
}
customElements.define("account-menu", AccountMenu);

class RangeInput extends HTMLElement {
  constructor() {
    super();

    this.initVariables();
    this.setEventListeners();
    this.setInitialRange();
  }

  initVariables() {
    this.range = this.querySelector(".range-selected");
    this.rangeInput = this.querySelectorAll(".range-input input");
    this.rangeMin = Number.parseInt(this.dataset.rangeMin);

    this.minValueLabel = this.querySelector("[data-min-value-label]");
    this.maxValueLabel = this.querySelector("[data-max-value-label]");
  }

  setEventListeners() {
    for (const input of this.rangeInput) {
      input.addEventListener("input", (event) => {
        let minRange = Number.parseInt(this.rangeInput[0].value);
        let maxRange = Number.parseInt(this.rangeInput[1].value);

        if (maxRange - minRange < this.rangeMin) {
          if (event.target.className === "min") {
            this.rangeInput[0].value = maxRange - this.rangeMin;
          } else {
            this.rangeInput[1].value = minRange + this.rangeMin;
          }
        }

        this.range.style.left = (minRange / this.rangeInput[0].max) * 100 + "%";
        this.range.style.right =
          100 - (maxRange / this.rangeInput[1].max) * 100 + "%";

        this.minValueLabel.innerHTML = formatMoney(minRange * 100);
        this.maxValueLabel.innerHTML = formatMoney(maxRange * 100);
      });
    }
  }

  setInitialRange() {
    let minRange = Number.parseInt(this.rangeInput[0].value);
    let maxRange = Number.parseInt(this.rangeInput[1].value);

    this.range.style.left = (minRange / this.rangeInput[0].max) * 100 + "%";
    this.range.style.right =
      100 - (maxRange / this.rangeInput[1].max) * 100 + "%";
  }
}

customElements.get("range-input") ||
  customElements.define("range-input", RangeInput);


class FooterNewsletter extends HTMLElement {
  constructor() {
    super();
    this.tagsOptions = this.querySelectorAll(`input[name="tags-option"]`);
    this.tagsObj = [];
    this.tagsInput = this.querySelector(`#customer-tags`);
  }

  connectedCallback() {
    this.tagsOptions.forEach(tagOption => {
      tagOption.addEventListener(`change`, this.tagClicked.bind(this));
    })
  }

  tagClicked(){
    this.tagsObj = Array.from(this.tagsOptions).filter(input => input.checked).map(input => (input.value))
    this.tagsInput.value = this.tagsObj.join(',');
  }

}

customElements.get("footer-newsletter") ||
  customElements.define("footer-newsletter", FooterNewsletter);