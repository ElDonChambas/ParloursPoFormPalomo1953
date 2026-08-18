import { Component, inject, ChangeDetectorRef, OnInit } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GoogleSheetsService } from '../../2-services/google-sheets.service';
import { ProductCategory, ProductVariant, CustomerInfo, Product, SizeOption, ProductStyle } from '../../1-models/po.interface';

@Component({
  selector: 'app-po-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './po-form.component.html',
  styles: [`
    .suede-texture {
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.35'/%3E%3C/svg%3E");
    }
  `]
})
export class PoFormComponent implements OnInit {
  private sheetsService = inject(GoogleSheetsService);
  private cdr = inject(ChangeDetectorRef);

  isSubmitted = false;
  isLoading = false;
  selectedImage: string | null = null; 
  isSummaryOpen = false; 

  isGuidelinesOpen = false;
  isModalOpen = false;
  isCartModalOpen = false;

  modalData: { categoryName: string, style: ProductStyle | null, currentIndex: number } = { categoryName: '', style: null, currentIndex: 0 };

  activeVariantIndices: { [styleName: string]: number } = {};

  customer: CustomerInfo = {
    billingCompany: '', billingAddress: '', billingEmail: '', billingPhone: '', taxId: '',
    sameAsBilling: true, // Lo dejamos en true por defecto para mayor comodidad del cliente
    shippingCompany: '', shippingAddress: '', shippingEmail: '', shippingPhone: '', deliveryDetails: '',
    additionalComments: '', earliestDelivery: '', latestDelivery: ''
  };

  ngOnInit() {
    console.log(
      "%c🚀 Built with Angular by Rodrigo Ávila\n%cLet's connect: https://eldonchambas.github.io/PersonalWebsiteEnglishRodrigoAvila/",
      "font-size: 14px; font-weight: bold; color: #FFFFFF;",
      "font-size: 12px; color: gray;"
    );
  }

  categories: ProductCategory[] = [
    {categoryName: "Parlour's Collection",
      description: 'New collection made just for you.',
      isExpanded: true,
      activeView: 'list',
      styles: [
        {
          styleName: 'Penny Loafer Dress',
          price: 160,
          retailPrice: 320,
          description: '',
          variants: [
            { id: 'korea-loafer-dress', colorName: 'Black', hexColor: '#1a1a1a', imageUrl: '/productos/korea-loafer-dress/black.png', sizes: this.generateSizes() },
          ]
        },
        {
          styleName: 'PALOMO® Loafer',
          price: 160,
          retailPrice: 320,
          description: '',
          variants: [
            { id: 'gold-penny-whiskey', colorName: 'Whiskey', hexColor: '#70554A', imageUrl: '/productos/gold-penny/gold-penny-whiskey.webp', sizes: this.generateSizes()},
            { id: 'gold-penny-polo', colorName: 'Polo', hexColor: '#6B4424', imageUrl: '/productos/gold-penny/gold-penny-polo.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Vermont Camp Lug',
          price: 145,
          retailPrice: 290,
          description: '',
          variants: [
            { id: 'gold-vermont-whiskey', colorName: 'Whiskey', hexColor: '#70554A', imageUrl: '/productos/gold-vermont/gold-vermont-natural.webp', sizes: this.generateSizes()},
          ]
        },
        {
          styleName: 'Acadia Camp Moc',
          price: 125,
          retailPrice: 250,
          description: '',
          variants: [
            { id: 'gold-acadia-whiskey', colorName: 'Whiskey', hexColor: '#70554A', imageUrl: '/productos/gold-acadia/gold-acadia-natural.webp', sizes: this.generateSizes()},
          ]
        },
        {
          styleName: 'Dakota Chukka Boot',
          price: 162.50,
          retailPrice: 325,
          description: '',
          variants: [
            { id: 'korea-dakota-sand&brown', colorName: 'Sand & Brown', hexColor: '#6B4424', imageUrl: '/productos/korea-dakota/sand&brown.webp', sizes: this.generateSizes(), isSuede : true },
            { id: 'korea-dakota-dkbrown', colorName: 'DK Brown', hexColor: '#4D3B37', imageUrl: '/productos/korea-dakota/dkbrown.png', sizes: this.generateSizes() },
          ]
        },
        {
          styleName: 'Aparahoe Mocc Boot',
          price: 195,
          retailPrice: 390,
          description: '',
          variants: [
            { id: 'new-freeport-loden-suede', colorName: 'Sand & Brown', hexColor: '#B2702B', imageUrl: '/productos/new-freeport/new-freeport-loden.webp', swatchUrl: '/swatches/loden.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Columbus Boat Shoe',
          price: 112.50,
          retailPrice: 225,
          description: '',
          variants: [
            { id: 'korea-columbus-black', colorName: 'Black', hexColor: '#1a1a1a', imageUrl: '/productos/korea-columbus/black.png', sizes: this.generateSizes() },
            { id: 'korea-columbus-dkbrown', colorName: 'DK Brown', hexColor: '#4D3B37', imageUrl: '/productos/korea-columbus/dkbrown.png', sizes: this.generateSizes()},
          ]
        },
        {
          styleName: 'Ponza Venetian',
          price: 112.50,
          retailPrice: 225,
          description: '',
          variants: [
            { id: 'korea-ponza-dkbrown', colorName: 'DK Brown', hexColor: '#4D3B37', imageUrl: '/productos/korea-ponza/dkbrown.png', sizes: this.generateSizes(), isSuede : true },
            { id: 'korea-ponza-cola', colorName: 'Cola', hexColor: '#6B4424', imageUrl: '/productos/korea-ponza/cola.png', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Kalahari Hiker Shoe',
          price: 162.50,
          retailPrice: 325,
          description: '',
          variants: [
            { id: 'korea-kalahari-black', colorName: 'Black', hexColor: '#1A1A1A', imageUrl: '/productos/korea-kalahari/black.png', sizes: this.generateSizes() },
            { id: 'korea-kalahari-black&white', colorName: 'Black & White', hexColor: '#FFFFFF', imageUrl: '/productos/korea-kalahari/black&white.png', swatchUrl: '/swatches/salt-pepper.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
/*
        {
          styleName: 'Menorca Summer Loafer',
          price: 112.50,
          retailPrice: 225,
          description: '',
          variants: [
            { id: 'new-amalfi-chestnut', colorName: 'Chestnut Suede', hexColor: '#4D2E21', imageUrl: '/productos/new-ibiza/new-ibiza-chestnut-suede.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Ponza Loafer',
          price: 165.50,
          retailPrice: 325,
          description: '',
          variants: [
            { id: 'new-ponza-espresso-leather', colorName: 'Espresso Leather', hexColor: '#301D11', imageUrl: '/productos/new-ponza/new-ponza-espresso.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Ischia Mule',
          price: 97.50,
          retailPrice: 195,
          variants: [
            { id: 'new-ischia-noir-leather', colorName: 'Noir Leather', hexColor: '#1a1a1a', imageUrl: '/productos/new-ischia/new-ischia-noir-leather.webp', sizes: this.generateSizes() },
            { id: 'new-ischia-tundra-suede', colorName: 'Tundra Suede', hexColor: '#887152', imageUrl: '/productos/new-ischia/new-ischia-tundra-suede.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Sahara Desert Boot',
          price: 162.50,
          retailPrice: 325,
          description: '',
          variants: [
            { id: 'new-sahara-cognac', colorName: 'Cognac Suede', hexColor: '#79460E', imageUrl: '/productos/new-sahara/new-sahara-cognac.webp', sizes: this.generateSizes(), isSuede: true },
            { id: 'new-sahara-jet-black', colorName: 'Jet Black Leather', hexColor: '#1A1A1A', imageUrl: '/productos/new-sahara/new-sahara-jet-black.webp', sizes: this.generateSizes() },
          ]
        },
        {
          styleName: 'Kalahari Hiker Shoe',
          price: 175,
          retailPrice: 350,
          description: '',
          variants: [
            { id: 'new-tahoe-caramel-glove', colorName: 'Caramel Glove', hexColor: '#4D3B37', imageUrl: '/productos/new-tahoe/new-tahoe-caramel.webp', swatchUrl: '/swatches/caramel.webp', sizes: this.generateSizes() },
            { id: 'new-tahoe-onyx-glove', colorName: 'Onyx Glove', hexColor: '#1A1A1A', imageUrl: '/productos/new-tahoe/new-tahoe-onyx.webp', sizes: this.generateSizes() },
            { id: 'new-tahoe-salt&pepper', colorName: 'Salt & Pepper Pony Hair', hexColor: '#FFFFFF', imageUrl: '/productos/new-tahoe/new-tahoe-saltpepper.webp', swatchUrl: '/swatches/salt-pepper.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Kalahari Hiker Shoe Hickory',
          price: 187.50,
          retailPrice: 375,
          description: '',
          variants: [
            { id: 'new-tahoe-hickory', colorName: 'Hickory', hexColor: '#B2702B', imageUrl: '/productos/new-tahoe/new-tahoe-hickory.webp', swatchUrl: '/swatches/tortoise.webp', sizes: this.generateSizes() },
          ]
        },
        {
          styleName: 'Sherman Chelsea Boot',
          price: 125,
          retailPrice: 250,
          description: '',
          variants: [
            { id: 'new-sherman-mesa-suede', colorName: 'Mesa Suede', hexColor: '#866D37', imageUrl: '/productos/new-spring-sherman/new-sherman-mesa-suede.webp', sizes: this.generateSizes(), isSuede: true },
          ]
        },
        {
          styleName: 'Edmund Plain Toe Boot',
          price: 175,
          retailPrice: 350,
          description: '',
          variants: [
            { id: 'new-edmund-cola', colorName: 'Cola', hexColor: '#6B4424', imageUrl: '/productos/new-spring-edmund/new-edmund-cola.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Loafer LUG',
          price: 140,
          retailPrice: 280,
          description: '',
          variants: [
            { id: 'new-loaferlug-sigaro', colorName: 'Sigaro', hexColor: '#6B4424', imageUrl: '', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Derby Suede',
          price: 150,
          retailPrice: 300,
          description: '',
          variants: [
            { id: 'new-derbysuede-dk-snuff', colorName: 'DK Snuff', hexColor: '#6B4424', imageUrl: '', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Derby Brough Suede',
          price: 150,
          retailPrice: 300,
          description: '',
          variants: [
            { id: 'new-derbybroughsuede-brown', colorName: 'Brown', hexColor: '#4D2E21', imageUrl: '', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Savile Loafer Cordovan Bourbon',
          price: 0,
          retailPrice: 0,
          description: '',
          variants: [
            { id: 'new-savile-cordovan-bourbon', colorName: 'Cordovan Bourbon', hexColor: '#3A2411', imageUrl: '/productos/new-savile/new-savile-cordovan.webp', sizes: this.generateSizes() },
          ]
        },
        {
          styleName: 'Portofino Driving Moc',
          price: 97.50,
          retailPrice: 195,
          description: '',
          variants: [
            { id: 'new-portofino-toasted-velour', colorName: 'Toasted Velour', hexColor: '#6B4424', imageUrl: '/productos/new-portofino/new-portofino-toasted-velour.webp', sizes: this.generateSizes(), isSuede : true },
            { id: 'new-portofino-fox-brown.velour', colorName: 'Fox Brown Velour', hexColor: '#4D2E21', imageUrl: '/productos/new-portofino/new-portofino-fox-brown-velour.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Aparahoe Mocc Boot',
          price: 190,
          retailPrice: 390,
          description: '',
          variants: [
            { id: 'new-freeport-loden-suede', colorName: 'Camel & Tan', hexColor: '#B2702B', imageUrl: '/productos/new-freeport/new-freeport-loden.webp', swatchUrl: '/swatches/loden.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Ernest Cap Toe Boot',
          price: 175,
          retailPrice: 350,
          description: '',
          variants: [
            { id: 'new-ernest-fawn-suede', colorName: 'Fawn Suede', hexColor: '#ECE9D6', imageUrl: '/productos/new-ernest/new-ernest-fawn-suede.webp', sizes: this.generateSizes(), isSuede : true },
            { id: 'new-ernest-calf-gold', colorName: 'Autumn Calf Gold', hexColor: '#B2702B', imageUrl: '/productos/new-ernest/new-ernest-calf-gold.webp', sizes: this.generateSizes(), isSuede : true },
            { id: 'new-ernest-waxy-hickori', colorName: 'Waxy Hickori', hexColor: '#4D3B37', imageUrl: '/productos/new-ernest/new-ernest-waxy-hickori.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
        {
          styleName: 'Capri Loafer',
          price: 165,
          retailPrice: 325,
          description: '',
          variants: [
            { id: 'new-capri-black', colorName: 'Capri Black', hexColor: '#1a1a1a', imageUrl: '/productos/new-capri/new-capri-black.webp', sizes: this.generateSizes() },
            { id: 'new-capri-cognac', colorName: 'Capri Cognac', hexColor: '#3F372E', imageUrl: '/productos/new-capri/new-capri-cognac.webp', sizes: this.generateSizes()},
          ]
        },
        {
          styleName: 'PALOMO® Loafer Woven',
          price: 150,
          retailPrice: 300,
          description: '',
          variants: [
            { id: 'new-baja-terra-suede', colorName: 'Terra Suede', hexColor: '#887152', imageUrl: '/productos/new-baja/new-baja-terra-suede.webp', sizes: this.generateSizes(), isSuede : true },
            { id: 'new-baja-midnight-suede', colorName: 'Midnight Suede', hexColor: '#323B48', imageUrl: '/productos/new-baja/new-baja-midnight-suede.webp', sizes: this.generateSizes(), isSuede : true },
            { id: 'new-baja-oyster-suede', colorName: 'Oyster Suede', hexColor: '#79460E', imageUrl: '/productos/new-baja/new-baja-oyster-suede.webp', sizes: this.generateSizes(), isSuede : true },
          ]
        },
*/
      ]
    }

  ];

  generateSizes() {
    const sizes = ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12', '13'];
    return sizes.map(size => ({ size, quantity: 0 }));
  }

  updateQty(variant: ProductVariant, sizeIndex: number, change: number) {
    const currentQty = variant.sizes[sizeIndex].quantity;
    const newQty = currentQty + change;
    if (newQty >= 0) {
      variant.sizes[sizeIndex].quantity = newQty;
    }
  }

  // ---- FUNCIONES DEL CARRUSEL PEQUEÑO ----
  getVariantIndex(categoryName: string, styleName: string): number {
    const key = categoryName + '-' + styleName;
    return this.activeVariantIndices[key] || 0;
  }

  nextVariant(categoryName: string, styleName: string, length: number, event: Event) {
    event.stopPropagation();
    const key = categoryName + '-' + styleName;
    const current = this.getVariantIndex(categoryName, styleName);
    this.activeVariantIndices[key] = (current + 1) % length;
  }

  prevVariant(categoryName: string, styleName: string, length: number, event: Event) {
    event.stopPropagation();
    const key = categoryName + '-' + styleName;
    const current = this.getVariantIndex(categoryName, styleName);
    this.activeVariantIndices[key] = (current - 1 + length) % length;
  }

  // ---- FUNCIONES DEL MODAL GIGANTE ----
  openModal(categoryName: string, style: ProductStyle, startIndex: number) {
    this.modalData = { categoryName, style, currentIndex: startIndex };
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  openCartModal() {
    this.isCartModalOpen = true;
  }

  closeCartModal() {
    this.isCartModalOpen = false;
  }

  modalNext(event: Event) {
    event.stopPropagation();
    if (this.modalData.style) {
      const len = this.modalData.style.variants.length;
      this.modalData.currentIndex = (this.modalData.currentIndex + 1) % len;
      // Sincronizar el carrusel de fondo con la imagen del modal
      const key = this.modalData.categoryName + '-' + this.modalData.style.styleName;
      this.activeVariantIndices[key] = this.modalData.currentIndex;
    }
  }

  modalPrev(event: Event) {
    event.stopPropagation();
    if (this.modalData.style) {
      const len = this.modalData.style.variants.length;
      this.modalData.currentIndex = (this.modalData.currentIndex - 1 + len) % len;
      // Sincronizar el carrusel de fondo con la imagen del modal
      const key = this.modalData.categoryName + '-' + this.modalData.style.styleName;
      this.activeVariantIndices[key] = this.modalData.currentIndex;
    }
  }
  // ----------------------------------------

  get totalPairs(): number {
    let pairs = 0;
    for (const cat of this.categories) {
      for (const style of cat.styles) {
        for (const variant of style.variants) {
          if (variant.selected) {
            pairs += variant.sizes.reduce((sum: number, size: SizeOption) => sum + size.quantity, 0);
          }
        }
      }
    }
    return pairs;
  }

  get orderTotal(): number {
    let total = 0;
    for (const cat of this.categories) {
      for (const style of cat.styles) {
        for (const variant of style.variants) {
          if (variant.selected) {
            const variantQty = variant.sizes.reduce((sum: number, size: SizeOption) => sum + size.quantity, 0);
            total += (variantQty * style.price);
          }
        }
      }
    }
    return total;
  }

  get orderSummaryItems() {
    const items = [];
    for (const cat of this.categories) {
      for (const style of cat.styles) {
        for (const variant of style.variants) {
          if (variant.selected) {
            const selectedSizes = variant.sizes.filter((s: SizeOption) => s.quantity > 0);
            if (selectedSizes.length > 0) {
              const variantQty = selectedSizes.reduce((sum: number, size: SizeOption) => sum + size.quantity, 0);
              items.push({
                name: `${style.styleName} - ${variant.colorName}`,
                qty: variantQty,
                subtotal: variantQty * style.price,
                sizes: selectedSizes.map((s: SizeOption) => `Sz ${s.size} (${s.quantity})`).join(', ')
              });
            }
          }
        }
      }
    }
    return items;
  }

  submitOrder() {
    const c = this.customer;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 

    // Validar Billing
    if (!c.billingCompany || !c.billingAddress || !c.billingEmail || !c.billingPhone || !c.taxId) {
      alert('Please fill out all Billing Information.');
      return;
    }
    if (!emailRegex.test(c.billingEmail)) {
      alert('Please enter a valid billing email address.');
      return;
    }

    // Validar Shipping (Solo si no son los mismos)
    if (!c.sameAsBilling) {
      if (!c.shippingCompany || !c.shippingAddress || !c.shippingEmail || !c.shippingPhone) {
        alert('Please fill out all Shipping Information.');
        return;
      }
      if (!emailRegex.test(c.shippingEmail)) {
        alert('Please enter a valid shipping email address.');
        return;
      }
    } else {
      // Magia: Si es igual a Billing, clonamos los datos justo antes de enviarlos
      // para que a tu Google Sheets lleguen completos sin que el cliente trabaje doble
      c.shippingCompany = c.billingCompany;
      c.shippingAddress = c.billingAddress;
      c.shippingEmail = c.billingEmail;
      c.shippingPhone = c.billingPhone;
    }

    // Validar Productos
    const orderedProducts: Product[] = [];
    for (const cat of this.categories) {
      for (const style of cat.styles) {
        for (const variant of style.variants) {
          if (variant.selected) {
            const selectedSizes = variant.sizes.filter((s: SizeOption) => s.quantity > 0);
            if (selectedSizes.length > 0) {
              orderedProducts.push({
                id: variant.id,
                name: `${style.styleName} - ${variant.colorName} (${cat.categoryName})`,
                price: style.price,
                imageUrl: variant.imageUrl,
                sizes: selectedSizes
              });
            }
          }
        }
      }
    }

    if (orderedProducts.length === 0) {
      alert('Please select at least one product color and specify the quantity.');
      return;
    }

    this.isLoading = true;

    this.sheetsService.submitPO(this.customer, orderedProducts).subscribe({
      next: () => {
        this.isSubmitted = true;
        this.isLoading = false;
        this.cdr.detectChanges(); 
      },
      error: (err) => {
        console.error('Error submitting order', err);
        this.isSubmitted = true; 
        this.isLoading = false;
        this.cdr.detectChanges(); 
      }
    });
  }
}