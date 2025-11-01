// Pinos Chicken's - Enhanced JavaScript Functionality

class PinosChickens {
  constructor() {
    this.cart = JSON.parse(localStorage.getItem("pinosCart")) || []
    this.init()
  }

  init() {
    this.setupEventListeners()
    this.updateCartDisplay()
    this.setupIntersectionObserver()
    this.hideLoadingOverlay()
  }

  setupEventListeners() {
    // Navigation
    this.setupSmoothScrolling()
    this.setupMobileMenu()
    this.setupHeaderScroll()

    // Cart functionality
    this.setupCartButtons()
    this.setupCartModal()

    // Menu filtering
    this.setupMenuFiltering()

    // Contact form
    this.setupContactForm()

    // Phone and social links
    this.setupPhoneLinks()
    this.setupSocialLinks()
  }

  // Navigation Functions
  setupSmoothScrolling() {
    const navLinks = document.querySelectorAll('a[href^="#"]')

    navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault()
        const targetId = link.getAttribute("href")
        const targetSection = document.querySelector(targetId)

        if (targetSection) {
          const headerHeight = document.querySelector(".header").offsetHeight
          const targetPosition = targetSection.offsetTop - headerHeight

          window.scrollTo({
            top: targetPosition,
            behavior: "smooth",
          })

          // Close mobile menu if open
          this.closeMobileMenu()
        }
      })
    })
  }

  setupMobileMenu() {
    const mobileMenuBtn = document.getElementById("mobileMenuBtn")
    const mobileMenu = document.getElementById("mobileMenu")

    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener("click", () => {
        mobileMenu.classList.toggle("active")
        const icon = mobileMenuBtn.querySelector("i")
        icon.classList.toggle("fa-bars")
        icon.classList.toggle("fa-times")
      })

      // Close menu when clicking on links
      const mobileLinks = document.querySelectorAll(".mobile-link")
      mobileLinks.forEach((link) => {
        link.addEventListener("click", () => {
          this.closeMobileMenu()
        })
      })
    }
  }

  closeMobileMenu() {
    const mobileMenu = document.getElementById("mobileMenu")
    const mobileMenuBtn = document.getElementById("mobileMenuBtn")

    if (mobileMenu && mobileMenuBtn) {
      mobileMenu.classList.remove("active")
      const icon = mobileMenuBtn.querySelector("i")
      icon.classList.add("fa-bars")
      icon.classList.remove("fa-times")
    }
  }

  setupHeaderScroll() {
    const header = document.querySelector(".header")

    window.addEventListener("scroll", () => {
      if (window.scrollY > 100) {
        header.style.background = "rgba(0, 0, 0, 0.95)"
      } else {
        header.style.background = "rgba(0, 0, 0, 0.8)"
      }
    })
  }

  // Cart Functions
  setupCartButtons() {
    const addToCartButtons = document.querySelectorAll(".add-to-cart-btn")

    addToCartButtons.forEach((button) => {
      button.addEventListener("click", (e) => {
        const itemName = button.getAttribute("data-item")
        const itemPrice = Number.parseFloat(button.getAttribute("data-price"))

        this.addToCart(itemName, itemPrice)
        this.animateAddToCart(button)
      })
    })
  }

  addToCart(name, price) {
    const existingItem = this.cart.find((item) => item.name === name)

    if (existingItem) {
      existingItem.quantity += 1
    } else {
      this.cart.push({
        name,
        price,
        quantity: 1,
      })
    }

    this.saveCart()
    this.updateCartDisplay()
    this.showNotification(`${name} agregado al carrito`, "success")
  }

  removeFromCart(name) {
    this.cart = this.cart.filter((item) => item.name !== name)
    this.saveCart()
    this.updateCartDisplay()
    this.renderCartItems()
  }

  updateQuantity(name, newQuantity) {
    const item = this.cart.find((item) => item.name === name)

    if (item) {
      if (newQuantity <= 0) {
        this.removeFromCart(name)
      } else {
        item.quantity = newQuantity
        this.saveCart()
        this.updateCartDisplay()
        this.renderCartItems()
      }
    }
  }

  saveCart() {
    localStorage.setItem("pinosCart", JSON.stringify(this.cart))
  }

  updateCartDisplay() {
    const cartCount = document.getElementById("cartCount")
    const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0)

    if (cartCount) {
      cartCount.textContent = totalItems
      cartCount.style.display = totalItems > 0 ? "flex" : "none"
    }
  }

  animateAddToCart(button) {
    const originalContent = button.innerHTML

    button.classList.add("added")
    button.innerHTML = '<i class="fas fa-check"></i> Agregado'
    button.disabled = true

    setTimeout(() => {
      button.classList.remove("added")
      button.innerHTML = originalContent
      button.disabled = false
    }, 2000)
  }

  setupCartModal() {
    const cartBtn = document.getElementById("cartBtn")
    const cartModal = document.getElementById("cartModal")
    const cartClose = document.getElementById("cartClose")
    const checkoutBtn = document.getElementById("checkoutBtn")

    if (cartBtn && cartModal) {
      cartBtn.addEventListener("click", () => {
        cartModal.classList.add("active")
        this.renderCartItems()
      })
    }

    if (cartClose) {
      cartClose.addEventListener("click", () => {
        cartModal.classList.remove("active")
      })
    }

    if (cartModal) {
      cartModal.addEventListener("click", (e) => {
        if (e.target === cartModal) {
          cartModal.classList.remove("active")
        }
      })
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        this.processCheckout()
      })
    }
  }

  renderCartItems() {
    const cartItems = document.getElementById("cartItems")
    const cartTotal = document.getElementById("cartTotal")

    if (!cartItems || !cartTotal) return

    if (this.cart.length === 0) {
      cartItems.innerHTML = '<p class="empty-cart">Tu carrito está vacío</p>'
      cartTotal.textContent = "0.00"
      return
    }

    const total = this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    cartTotal.textContent = total.toFixed(2)

    cartItems.innerHTML = this.cart
      .map(
        (item) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p class="cart-item-price">S/ ${item.price.toFixed(2)}</p>
        </div>
        <div class="cart-item-actions">
          <div class="quantity-controls">
            <button class="quantity-btn" onclick="pinosApp.updateQuantity('${item.name}', ${item.quantity - 1})">
              <i class="fas fa-minus"></i>
            </button>
            <span class="quantity">${item.quantity}</span>
            <button class="quantity-btn" onclick="pinosApp.updateQuantity('${item.name}', ${item.quantity + 1})">
              <i class="fas fa-plus"></i>
            </button>
          </div>
          <button class="remove-btn" onclick="pinosApp.removeFromCart('${item.name}')">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    `,
      )
      .join("")
  }

  processCheckout() {
    if (this.cart.length === 0) {
      this.showNotification("Tu carrito está vacío", "error")
      return
    }

    const total = this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const itemsList = this.cart.map((item) => `${item.quantity}x ${item.name}`).join(", ")

    const whatsappMessage = `¡Hola! Quiero hacer un pedido:%0A%0A${encodeURIComponent(itemsList)}%0A%0ATotal: S/ ${total.toFixed(2)}%0A%0A¡Gracias!`
    const whatsappUrl = `https://wa.me/51064123456?text=${whatsappMessage}`

    window.open(whatsappUrl, "_blank")

    // Clear cart after checkout
    this.cart = []
    this.saveCart()
    this.updateCartDisplay()
    this.renderCartItems()

    document.getElementById("cartModal").classList.remove("active")
    this.showNotification("Pedido enviado por WhatsApp", "success")
  }

  // Menu Filtering
  setupMenuFiltering() {
    const categoryButtons = document.querySelectorAll(".category-btn")
    const menuItems = document.querySelectorAll(".menu-item")

    categoryButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const category = button.getAttribute("data-category")

        // Update active button
        categoryButtons.forEach((btn) => btn.classList.remove("active"))
        button.classList.add("active")

        // Filter menu items
        menuItems.forEach((item) => {
          const itemCategory = item.getAttribute("data-category")

          if (category === "todos" || itemCategory === category) {
            item.style.display = "block"
            item.classList.add("fade-in-up")
          } else {
            item.style.display = "none"
          }
        })
      })
    })
  }

  // Contact Form
  setupContactForm() {
    const contactForm = document.getElementById("contactForm")

    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault()

        const formData = new FormData(contactForm)
        const data = {
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          message: formData.get("message"),
        }

        // Validate form
        if (!this.validateForm(data)) {
          return
        }

        // Simulate form submission
        this.showLoadingOverlay()

        setTimeout(() => {
          this.hideLoadingOverlay()
          this.showNotification("Mensaje enviado correctamente", "success")
          contactForm.reset()
        }, 2000)
      })
    }
  }

  validateForm(data) {
    if (!data.name.trim()) {
      this.showNotification("Por favor ingresa tu nombre", "error")
      return false
    }

    if (!this.validateEmail(data.email)) {
      this.showNotification("Por favor ingresa un email válido", "error")
      return false
    }

    if (!data.message.trim()) {
      this.showNotification("Por favor ingresa un mensaje", "error")
      return false
    }

    return true
  }

  validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(email)
  }

  // Phone and Social Links
  setupPhoneLinks() {
    const callBtn = document.getElementById("callBtn")
    const orderBtn = document.getElementById("orderBtn")

    if (callBtn) {
      callBtn.addEventListener("click", () => {
        window.location.href = "tel:+51064123456"
      })
    }

    if (orderBtn) {
      orderBtn.addEventListener("click", () => {
        document.getElementById("menu").scrollIntoView({ behavior: "smooth" })
      })
    }
  }

  setupSocialLinks() {
    const socialLinks = document.querySelectorAll(".social-link")

    socialLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        // Links already have proper href attributes, so no need to prevent default
        this.showNotification("Abriendo red social...", "success")
      })
    })
  }

  // Intersection Observer for Animations
  setupIntersectionObserver() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("fade-in-up")
        }
      })
    }, observerOptions)

    // Observe sections and cards
    const elementsToObserve = document.querySelectorAll("section, .menu-item, .promotion-card, .testimonial-card")
    elementsToObserve.forEach((element) => {
      observer.observe(element)
    })
  }

  // Notification System
  showNotification(message, type = "success") {
    const container = document.getElementById("notificationContainer")
    if (!container) return

    const notification = document.createElement("div")
    notification.className = `notification ${type}`

    const icon = type === "success" ? "fa-check-circle" : "fa-exclamation-triangle"
    notification.innerHTML = `
      <i class="fas ${icon}"></i>
      <span>${message}</span>
    `

    container.appendChild(notification)

    // Trigger animation
    setTimeout(() => {
      notification.classList.add("show")
    }, 100)

    // Remove notification
    setTimeout(() => {
      notification.classList.remove("show")
      setTimeout(() => {
        if (container.contains(notification)) {
          container.removeChild(notification)
        }
      }, 300)
    }, 3000)
  }

  // Loading Overlay
  showLoadingOverlay() {
    const overlay = document.getElementById("loadingOverlay")
    if (overlay) {
      overlay.classList.add("active")
    }
  }

  hideLoadingOverlay() {
    const overlay = document.getElementById("loadingOverlay")
    if (overlay) {
      overlay.classList.remove("active")
    }
  }

  // Utility Functions
  formatPrice(price) {
    return `S/ ${price.toFixed(2)}`
  }

  validatePhone(phone) {
    const re = /^[+]?[1-9][\d]{0,15}$/
    return re.test(phone)
  }

  // Search functionality (for future enhancement)
  searchMenu(query) {
    const menuItems = document.querySelectorAll(".menu-item")
    const searchQuery = query.toLowerCase()

    menuItems.forEach((item) => {
      const itemName = item.getAttribute("data-name").toLowerCase()
      const itemDescription = item.querySelector(".menu-item-description").textContent.toLowerCase()

      if (itemName.includes(searchQuery) || itemDescription.includes(searchQuery)) {
        item.style.display = "block"
      } else {
        item.style.display = "none"
      }
    })
  }

  // Analytics (placeholder for future implementation)
  trackEvent(eventName, eventData = {}) {
    console.log(`[Analytics] ${eventName}:`, eventData)
    // Here you would integrate with Google Analytics, Facebook Pixel, etc.
  }
}

// Initialize the application
let pinosApp

document.addEventListener("DOMContentLoaded", () => {
  pinosApp = new PinosChickens()

  // Add some initial animations
  setTimeout(() => {
    document.body.classList.add("loaded")
  }, 500)
})

// Handle page visibility changes
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    console.log("[v0] Page hidden - pausing animations")
  } else {
    console.log("[v0] Page visible - resuming animations")
  }
})

// Handle online/offline status
window.addEventListener("online", () => {
  pinosApp.showNotification("Conexión restaurada", "success")
})

window.addEventListener("offline", () => {
  pinosApp.showNotification("Sin conexión a internet", "error")
})

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  // Escape key closes modals
  if (e.key === "Escape") {
    const cartModal = document.getElementById("cartModal")
    if (cartModal && cartModal.classList.contains("active")) {
      cartModal.classList.remove("active")
    }
    pinosApp.closeMobileMenu()
  }

  // Ctrl/Cmd + K opens search (future feature)
  if ((e.ctrlKey || e.metaKey) && e.key === "k") {
    e.preventDefault()
    console.log("[v0] Search shortcut triggered")
    // Future: Open search modal
  }
})

// Performance monitoring
window.addEventListener("load", () => {
  const loadTime = performance.now()
  console.log(`[v0] Page loaded in ${loadTime.toFixed(2)}ms`)

  // Track performance
  pinosApp.trackEvent("page_load", {
    loadTime: loadTime,
    userAgent: navigator.userAgent,
  })
})

// Export for global access
window.PinosChickens = PinosChickens
