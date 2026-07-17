class HeroSlider extends HTMLElement {
 constructor() {
   super();
   this.slides = this.querySelectorAll('.slide');
   this.dots = this.querySelectorAll('.dot');
   this.currentIndex = 0;
   this.isDragging = false;
   this.startX = 0;
   this.currentTranslate = 0;
   this.previousTranslate = 0;
   this.wrapper = this.querySelector('.slides-wrapper');
   this.autoSlideInterval = null;
 }

 connectedCallback() {
   if (this.slides.length <= 1) return;

   this.setupEventListeners();
   this.showSlide(this.currentIndex);
   this.startAutoSlide();
 }

 setupEventListeners() {
   this.wrapper.addEventListener('mousedown', this.startDrag.bind(this));
   this.wrapper.addEventListener('touchstart', this.startDrag.bind(this));
   this.wrapper.addEventListener('mouseup', this.endDrag.bind(this));
   this.wrapper.addEventListener('touchend', this.endDrag.bind(this));
   this.wrapper.addEventListener('mousemove', this.drag.bind(this));
   this.wrapper.addEventListener('touchmove', this.drag.bind(this));

   this.dots.forEach((dot) => {
     dot.addEventListener('click', (e) => {
       this.resetAutoSlide();
       this.currentIndex = parseInt(e.target.dataset.index, 10);
       this.showSlide(this.currentIndex);
     });
   });
   window.addEventListener('resize', this.resizeSlide.bind(this));
 }

 resizeSlide(){
  this.showSlide(this.currentIndex);
 }

 startDrag(e) {
   this.isDragging = true;
   this.startX = e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
   this.wrapper.style.transition = 'none';
 }

 drag(e) {
   if (!this.isDragging) return;
   const currentX = e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
   const deltaX = currentX - this.startX;
   this.currentTranslate = this.previousTranslate + deltaX;
   this.wrapper.style.transform = `translateX(${this.currentTranslate}px)`;
 }

 endDrag() {
   this.isDragging = false;
   const movedBy = this.currentTranslate - this.previousTranslate;
   if (movedBy < -50 && this.currentIndex < this.slides.length - 1) {
     this.currentIndex++;
   } else if (movedBy > 50 && this.currentIndex > 0) {
     this.currentIndex--;
   }

   this.showSlide(this.currentIndex);
 }

 showSlide(index) {
   this.currentIndex = (index + this.slides.length) % this.slides.length;
   const offsetWidth = this.slides[0].offsetWidth;
   this.previousTranslate = -this.currentIndex * offsetWidth;
   this.wrapper.style.transform = `translateX(${this.previousTranslate}px)`;
   this.wrapper.style.transition = 'transform 0.5s ease';

   this.dots.forEach((dot, i) => {
     dot.classList.toggle('active', i === this.currentIndex);
   });
 }

 startAutoSlide() {
   this.autoSlideInterval = setInterval(() => {
     this.showSlide(this.currentIndex + 1);
   }, 5000);
 }

 resetAutoSlide() {
   if (this.autoSlideInterval) {
     clearInterval(this.autoSlideInterval);
     this.startAutoSlide();
   }
 }
}

customElements.define('hero-slider', HeroSlider);