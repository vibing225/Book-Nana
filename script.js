// Simple, working script for Residence Obs website
document.addEventListener('DOMContentLoaded', function() {
    // Initialize everything
    init();
});

function init() {
    setupEventListeners();
    setupImageSlider();
    setupSmoothScrolling();
}

function setupEventListeners() {
    // Language switcher
    const langBtns = document.querySelectorAll('.lang-btn');
    langBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            setLanguage(lang);
        });
    });

    // Contact form
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContact);
    }

    // Booking form
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBooking);
    }

    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal();
        }
    });

    // Close modal buttons
    const closeBtns = document.querySelectorAll('.close');
    closeBtns.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // Detect browser language
    detectBrowserLanguage();
}

function setupImageSlider() {
    let currentSlide = 0;
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    
    if (slides.length > 0) {
        // Auto-advance slides
        setInterval(() => {
            currentSlide = (currentSlide + 1) % slides.length;
            showSlide(currentSlide);
        }, 5000);
    }

    // Make slider functions global
    window.changeSlide = function(direction) {
        currentSlide = (currentSlide + direction + slides.length) % slides.length;
        showSlide(currentSlide);
    };

    window.currentSlide = function(index) {
        currentSlide = index - 1;
        showSlide(currentSlide);
    };

    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === index);
        });
        
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    }
}

function setupSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// Language switching
let currentLang = 'en';

function setLanguage(lang) {
    currentLang = lang;
    
    // Update active button
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    
    // Update content based on language
    updateContent(lang);
}

function updateContent(lang) {
    document.querySelectorAll('[data-translate]').forEach(el => {
        const key = el.getAttribute('data-translate');
        if (translations[lang] && translations[lang][key]) {
            el.textContent = translations[lang][key];
        }
    });
}

function detectBrowserLanguage() {
    const browserLang = navigator.language || navigator.userLanguage;
    const lang = browserLang.startsWith('fr') ? 'fr' : 'en';
    setLanguage(lang);
}

// Room modal functions
function openRoomModal(floorType) {
    const modal = document.getElementById('apartment-modal');
    const modalBody = modal.querySelector('.modal-body');
    
    // Create content for the modal
    modalBody.innerHTML = `
        <div class="image-slider">
            <div class="slider-container">
                <div class="slide active">
                    <img src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Floor ${floorType} - Image 1">
                </div>
                <div class="slide">
                    <img src="https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Floor ${floorType} - Image 2">
                </div>
                <div class="slide">
                    <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Floor ${floorType} - Image 3">
                </div>
                <div class="slide">
                    <img src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Floor ${floorType} - Image 4">
                </div>
            </div>
            <button class="slider-btn prev" onclick="changeSlide(-1)">❮</button>
            <button class="slider-btn next" onclick="changeSlide(1)">❯</button>
            <div class="slider-dots">
                <span class="dot active" onclick="currentSlide(1)"></span>
                <span class="dot" onclick="currentSlide(2)"></span>
                <span class="dot" onclick="currentSlide(3)"></span>
                <span class="dot" onclick="currentSlide(4)"></span>
            </div>
        </div>
        
        <div style="padding: 2rem 0;">
            <h2>Floor ${floorType} Apartments</h2>
            <p>Beautiful apartments with modern amenities and stunning views.</p>
            
            <div style="margin: 2rem 0;">
                <h3>Amenities</h3>
                <ul style="list-style: none; padding: 0;">
                    <li>🛏️ 2 Bedrooms</li>
                    <li>🛁 1 Bathroom</li>
                    <li>👥 Up to 4 Guests</li>
                    <li>🌿 WiFi & AC</li>
                    <li>🍽️ Kitchen</li>
                    <li>🚪 Balcony</li>
                </ul>
            </div>
            
            <button class="btn-book" onclick="closeModal(); openBookingModal('${floorType}')" style="width: 100%; padding: 1rem; font-size: 1.1rem;">
                ${translations[currentLang]["booking.bookBtn"]}
            </button>
        </div>
    `;
    
    modal.style.display = 'block';
}

function openBookingModal(floorType) {
    const modal = document.getElementById('booking-modal');
    
    // Set the apartment type for booking
    window.currentBookingFloor = floorType;
    
    modal.style.display = 'block';
    
    // Initialize price calculation
    updateBookingPrice();
}

function closeModal() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => modal.style.display = 'none');
}

// Price calculation functions
function updateBookingPrice() {
    const checkin = document.getElementById('booking-checkin').value;
    const checkout = document.getElementById('booking-checkout').value;
    const floorType = window.currentBookingFloor || '1-2';
    const pricePerNight = getFloorPrice(floorType);
    const nights = calculateNights(checkin, checkout);
    const total = nights > 0 ? nights * pricePerNight : 0;
    
    const priceElement = document.getElementById('booking-price');
    if (priceElement) {
        priceElement.textContent = total.toLocaleString() + " GNF";
    }
}

function getFloorPrice(floorType) {
    const prices = {
        '1-2': 300000,
        '3-4': 330000,
        '5-6': 360000
    };
    return prices[floorType] || 300000;
}

function calculateNights(checkin, checkout) {
    if (!checkin || !checkout) return 0;
    
    const checkinDate = new Date(checkin);
    const checkoutDate = new Date(checkout);
    const timeDiff = checkoutDate.getTime() - checkinDate.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
}

// Add event listeners for date changes
document.addEventListener('DOMContentLoaded', function() {
    const checkinInput = document.getElementById('booking-checkin');
    const checkoutInput = document.getElementById('booking-checkout');
    
    if (checkinInput) {
        checkinInput.addEventListener('change', updateBookingPrice);
    }
    if (checkoutInput) {
        checkoutInput.addEventListener('change', updateBookingPrice);
    }
});

// Booking functions
function handleBooking(e) {
    e.preventDefault();
    
    console.log('handleBooking called');
    console.log('window.sharedDataManager:', window.sharedDataManager);
    
    const formData = new FormData(e.target);
    const bookingData = {
        firstname: formData.get('firstname') || document.getElementById('booking-firstname').value,
        lastname: formData.get('lastname') || document.getElementById('booking-lastname').value,
        email: formData.get('email') || document.getElementById('booking-email').value,
        phone: formData.get('phone') || document.getElementById('booking-phone').value,
        checkin: document.getElementById('booking-checkin').value,
        checkout: document.getElementById('booking-checkout').value,
        guests: document.getElementById('booking-guests').value,
        floorType: window.currentBookingFloor || '1-2'
    };

    console.log('Booking data:', bookingData);

    // Validate required fields
    if (!bookingData.firstname || !bookingData.lastname || !bookingData.email || 
        !bookingData.phone || !bookingData.checkin || !bookingData.checkout || !bookingData.guests) {
        alert('Please fill in all required fields');
        return;
    }

    // Calculate price
    const basePrice = getFloorPrice(bookingData.floorType);
    const nights = calculateNights(bookingData.checkin, bookingData.checkout);
    const totalPrice = basePrice * nights;

    console.log('Calculated price:', { basePrice, nights, totalPrice });

    // Show progress animation
    showProgressAnimation('Processing your booking...', () => {
        // Close modal
        closeModal();
        
        // Add to shared data if available
        if (window.sharedDataManager) {
            try {
                console.log('Adding booking to shared data manager...');
                const booking = window.sharedDataManager.addBooking(bookingData);
                console.log('Booking added successfully:', booking);
                
                // Force save to storage immediately
                window.sharedDataManager.saveToStorage();
                console.log('Data saved to storage');
                
                // Show success message with booking details
                showConfirmationMessage(`Merci ${bookingData.firstname} ! Votre réservation a été reçue. Vous recevrez un email de confirmation dans les prochaines minutes.`);
                    
            } catch (error) {
                console.error('Error adding booking:', error);
                showConfirmationMessage('Sorry, there was an error processing your booking. Please try again.');
            }
        } else {
            console.warn('Shared data manager not available');
            showConfirmationMessage('Your booking has been submitted! We will contact you soon.');
        }
        
        // Reset form
        e.target.reset();
    });
}

// Contact form handler
function handleContact(e) {
    e.preventDefault();
    
    showProgressAnimation('Sending your message...', () => {
        showConfirmationMessage('Message sent successfully! We will get back to you soon.');
        e.target.reset();
    });
}

// Progress and confirmation animations
function showProgressAnimation(message, callback) {
    const overlay = document.createElement('div');
    overlay.className = 'progress-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 5000;
        color: white;
        font-family: 'Inter', sans-serif;
    `;
    
    overlay.innerHTML = `
        <div class="progress-spinner"></div>
        <p style="margin-top: 2rem; font-size: 1.2rem; text-align: center;">${message}</p>
    `;
    
    document.body.appendChild(overlay);
    
    setTimeout(() => {
        document.body.removeChild(overlay);
        if (callback) callback();
    }, 2000);
}

function showConfirmationMessage(message) {
    const confirmation = document.createElement('div');
    confirmation.className = 'confirmation-message';
    confirmation.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #10b981;
        color: white;
        padding: 2rem 3rem;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 5000;
        font-family: 'Inter', sans-serif;
        text-align: center;
        animation: slideIn 0.5s ease-out;
    `;
    
    confirmation.innerHTML = `
        <i class="fas fa-check-circle" style="font-size: 3rem; margin-bottom: 1rem; display: block;"></i>
        <h3 style="margin-bottom: 1rem;">Success!</h3>
        <p>${message}</p>
    `;
    
    document.body.appendChild(confirmation);
    
    setTimeout(() => {
        confirmation.style.animation = 'slideOut 0.5s ease-in';
        setTimeout(() => {
            if (document.body.contains(confirmation)) {
                document.body.removeChild(confirmation);
            }
        }, 500);
    }, 4000);
}

// Translations
const translations = {
    en: {
        'nav.home': 'Home',
        'nav.apartments': 'Apartments',
        'nav.about': 'About',
        'nav.contact': 'Contact',
        'hero.title': 'Find Your Perfect Stay',
        'hero.subtitle': 'Premium apartments for short and long-term rentals',
        'apartments.title': 'Our Apartments',
        'apartments.subtitle': '6 floors, 2 apartments per floor - Starting from 300,000 GNF per day',
        'about.title': 'About Residence Obs',
        'about.description': 'Located in the heart of the city, Residence Obs offers premium apartments across 6 floors. Each floor features 2 beautifully designed apartments with modern amenities and stunning views.',
        'about.floors': '6 Floors',
        'about.floorsDesc': 'Modern building with elevator access',
        'about.apartments': '12 Apartments',
        'about.apartmentsDesc': '2 apartments per floor',
        'about.quality': 'Premium Quality',
        'about.qualityDesc': 'Luxury finishes and amenities',
        'contact.title': 'Get In Touch',
        'contact.send': 'Send Message',
        'contact.phone': 'Phone',
        'contact.email': 'Email',
        'contact.address': 'Address',
        'contact.addressText': 'Residence Obs, Conakry, Guinea',
        'booking.title': 'Book Your Stay',
        'booking.checkin': 'Check-in Date',
        'booking.checkout': 'Check-out Date',
        'booking.guests': 'Number of Guests',
        'booking.submit': 'Book Now',
        'booking.submitBtn': 'Book Now',
        'booking.bookBtn': 'Book This Apartment',
        'booking.priceLabel': 'Total Price:',
        'footer.description': 'Premium apartment rentals for unforgettable stays',
        'footer.quickLinks': 'Quick Links',
        'footer.services': 'Services',
        'footer.shortTerm': 'Short Term Rentals',
        'footer.longTerm': 'Long Term Rentals',
        'footer.management': 'Property Management',
        'footer.concierge': 'Concierge Services',
        'footer.support': 'Support',
        'footer.help': 'Help Center',
        'footer.terms': 'Terms of Service',
        'footer.privacy': 'Privacy Policy',
        'footer.cancellation': 'Cancellation Policy'
    },
    fr: {
        'nav.home': 'Accueil',
        'nav.apartments': 'Appartements',
        'nav.about': 'À propos',
        'nav.contact': 'Contact',
        'hero.title': 'Trouvez Votre Séjour Parfait',
        'hero.subtitle': 'Appartements premium pour locations courtes et longues durées',
        'apartments.title': 'Nos Appartements',
        'apartments.subtitle': '6 étages, 2 appartements par étage - À partir de 300 000 GNF par jour',
        'about.title': 'À propos de Residence Obs',
        'about.description': 'Situé au cœur de la ville, Residence Obs propose des appartements premium sur 6 étages. Chaque étage dispose de 2 appartements magnifiquement conçus avec des équipements modernes et des vues imprenables.',
        'about.floors': '6 Étages',
        'about.floorsDesc': 'Bâtiment moderne avec accès ascenseur',
        'about.apartments': '12 Appartements',
        'about.apartmentsDesc': '2 appartements par étage',
        'about.quality': 'Qualité Premium',
        'about.qualityDesc': 'Finition et équipements de luxe',
        'contact.title': 'Contactez-nous',
        'contact.send': 'Envoyer le message',
        'contact.phone': 'Téléphone',
        'contact.email': 'Email',
        'contact.address': 'Adresse',
        'contact.addressText': 'Residence Obs, Conakry, Guinée',
        'booking.title': 'Réservez votre séjour',
        'booking.checkin': 'Date d\'arrivée',
        'booking.checkout': 'Date de départ',
        'booking.guests': 'Nombre de voyageurs',
        'booking.submit': 'Réserver maintenant',
        'booking.submitBtn': 'Réserver maintenant',
        'booking.bookBtn': 'Réserver cet appartement',
        'booking.priceLabel': 'Prix total :',
        'footer.description': 'Location d\'appartements premium pour des séjours inoubliables',
        'footer.quickLinks': 'Liens rapides',
        'footer.services': 'Services',
        'footer.shortTerm': 'Locations courte durée',
        'footer.longTerm': 'Locations longue durée',
        'footer.management': 'Gestion immobilière',
        'footer.concierge': 'Services conciergerie',
        'footer.support': 'Support',
        'footer.help': 'Centre d\'aide',
        'footer.terms': 'Conditions d\'utilisation',
        'footer.privacy': 'Politique de confidentialité',
        'footer.cancellation': 'Politique d\'annulation'
    }
};