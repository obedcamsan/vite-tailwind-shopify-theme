
class FlyingMessage extends HTMLElement {
 constructor() {
   super();
   this.open = false;
   this.icon = this.querySelector(`.flying-message-image`);
 }

 connectedCallback() {
  this.icon.addEventListener('click',() => this.toggleMessage());
 }

 toggleMessage() {
  if( !(this.open) ){
   this.open = true;
   this.classList.add('active');
  }else{
   this.open = false;
   this.classList.remove('active');
  }
 }
}
customElements.define('flying-message',FlyingMessage);