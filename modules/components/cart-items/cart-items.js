const fetchConfig = (type = "json") => {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: `application/${type}`,
    },
  };
}

class CartItem extends HTMLElement {
 constructor() {
  super();
  this.removeItemBtn = this.querySelector(`remove-item`);
  this.quantityInput = this.querySelector(`[quantity-input]`);
  this.decrementBtn = this.querySelector(`[decrement-button]`);
  this.incrementBtn = this.querySelector(`[increment-button]`);
  this.errorDiv = this.querySelector(`[item-error]`);
  this.itemId = this.getAttribute('data-index');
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
   this.removeItemBtn.addEventListener('click',this.removeItem.bind(this));
 }

 updateCartDrawer(){
   fetch(`${routes.cart_url}?section_id=main-cart-items`)
   .then((response) => response.text())
   .then((responseText) => {
     const html = new DOMParser().parseFromString(responseText, 'text/html');
     const selectors = ['cart-container .cart-empty','cart-container .cart-items','cart-container .cart-summary'];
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

 removeItem(){
   this.classList.add('remove');
   this.updateQuantity(this.itemId,0);
 }

 incrementQuantity() {
   let currentValue = parseInt(this.quantityInput.value, 10) || 0;
   currentValue += 1;
   this.updateQuantity(this.itemId,currentValue);
 }

 decrementQuantity() {
   let currentValue = parseInt(this.quantityInput.value, 10) || 0;
   if (currentValue > 1) {
     currentValue -= 1;
     this.updateQuantity(this.itemId,currentValue);
   }
 }

 updateLiveRegions(error){
   this.errorDiv.innerHTML = error;
   setTimeout(() => {
     this.errorDiv.innerHTML = '';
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
       if (parsedState.errors) {
        errorCode = true;
         this.updateLiveRegions(parsedState.errors);
         return 0;
       }
       this.quantityInput.value = quantity;
     })
     .then(() => {
      if(!errorCode){       
       this.updateCartDrawer();
      }
     })
     .catch((error) => {
      console.error(error);
     });
 }

}
customElements.define("cart-item", CartItem);