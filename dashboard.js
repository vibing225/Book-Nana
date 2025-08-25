// Dashboard JavaScript
// This file handles the admin dashboard functionality using the shared data system

class Dashboard {
    constructor() {
        this.isAuthenticated = false;
        this.currentSection = 'overview';
        this.sharedDataManager = null;
        this.autoRefreshInterval = null;
        this.init();
    }

    init() {
        console.log('Dashboard init called');
        console.log('Initial window.sharedDataManager:', window.sharedDataManager);
        
        // Wait for shared data manager to be available
        const checkSharedData = setInterval(() => {
            console.log('Checking for sharedDataManager...');
            if (window.sharedDataManager) {
                console.log('SharedDataManager found!', window.sharedDataManager);
                this.sharedDataManager = window.sharedDataManager;
                clearInterval(checkSharedData);
        this.setupEventListeners();
                this.startAutoRefresh();
        this.updateDashboard();
                
                // Force an immediate update
                setTimeout(() => {
                    this.updateDashboard();
                    this.updateSectionContent(this.currentSection);
                }, 100);
            }
        }, 100);
        
        // Also try to connect after a longer delay in case of timing issues
        setTimeout(() => {
            if (!this.sharedDataManager && window.sharedDataManager) {
                console.log('Late connection to SharedDataManager');
                this.sharedDataManager = window.sharedDataManager;
                this.setupEventListeners();
                this.startAutoRefresh();
                this.updateDashboard();
            }
        }, 2000);
        
        // Final fallback - check every 5 seconds
        setInterval(() => {
            if (!this.sharedDataManager && window.sharedDataManager) {
                console.log('Fallback connection to SharedDataManager');
                this.sharedDataManager = window.sharedDataManager;
                this.setupEventListeners();
                this.startAutoRefresh();
                this.updateDashboard();
            }
        }, 5000);
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }

        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => this.toggleSidebar());
        }

        // Navigation items
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const section = item.dataset.section;
                this.showSection(section);
            });
        });

        // Close modal buttons
        const closeButtons = document.querySelectorAll('.close');
        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => this.closeAllModals());
        });

        // Form submissions
        this.setupFormSubmissions();

        // Search and filter inputs
        this.setupSearchAndFilters();

        // Listen for data changes from shared manager
        if (this.sharedDataManager) {
            this.sharedDataManager.addListener(() => {
                console.log('Data changed, updating dashboard...');
                this.updateDashboard();
                this.updateSectionContent(this.currentSection);
            });
        }
    }

    startAutoRefresh() {
        // Auto-refresh every 10 seconds
        this.autoRefreshInterval = setInterval(() => {
            console.log('Auto-refreshing dashboard...');
            this.updateDashboard();
            this.updateSectionContent(this.currentSection);
        }, 10000);
    }

    stopAutoRefresh() {
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    }

    setupFormSubmissions() {
        // Apartment form
        const apartmentForm = document.getElementById('apartment-form');
        if (apartmentForm) {
            apartmentForm.addEventListener('submit', (e) => this.handleApartmentSubmit(e));
        }

        // Booking form
        const bookingForm = document.getElementById('booking-form');
        if (bookingForm) {
            bookingForm.addEventListener('submit', (e) => this.handleBookingSubmit(e));
        }

        // Guest form
        const guestForm = document.getElementById('guest-form');
        if (guestForm) {
            guestForm.addEventListener('submit', (e) => this.handleGuestSubmit(e));
        }

        // Settings forms
        const settingsForms = document.querySelectorAll('.settings-form');
        settingsForms.forEach(form => {
            form.addEventListener('submit', (e) => this.handleSettingsSubmit(e));
        });
    }

    setupSearchAndFilters() {
        // Apartment search and filters
        const apartmentSearch = document.getElementById('apartment-search');
        if (apartmentSearch) {
            apartmentSearch.addEventListener('input', (e) => this.filterApartments());
        }

        const floorFilter = document.getElementById('floor-filter');
        if (floorFilter) {
            floorFilter.addEventListener('change', () => this.filterApartments());
        }

        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.filterApartments());
        }

        // Booking search and filters
        const bookingSearch = document.getElementById('booking-search');
        if (bookingSearch) {
            bookingSearch.addEventListener('input', (e) => this.filterBookings());
        }

        const bookingStatusFilter = document.getElementById('booking-status-filter');
        if (bookingStatusFilter) {
            bookingStatusFilter.addEventListener('change', () => this.filterBookings());
        }

        const dateFilter = document.getElementById('date-filter');
        if (dateFilter) {
            dateFilter.addEventListener('change', () => this.filterBookings());
        }

        // Guest search and filters
        const guestSearch = document.getElementById('guest-search');
        if (guestSearch) {
            guestSearch.addEventListener('input', (e) => this.filterGuests());
        }

        const guestTypeFilter = document.getElementById('guest-type-filter');
        if (guestTypeFilter) {
            guestTypeFilter.addEventListener('change', () => this.filterGuests());
        }
    }

    handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        if (username === 'admin' && password === 'pswd1234') {
            this.isAuthenticated = true;
            this.showDashboard();
            this.showNotification('Connexion réussie!', 'success');
        } else {
            this.showNotification('Identifiants invalides!', 'error');
        }
    }

    handleLogout() {
        this.isAuthenticated = false;
        this.hideDashboard();
        this.stopAutoRefresh();
        this.showNotification('Déconnexion réussie!', 'success');
    }

    showDashboard() {
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('dashboard').style.display = 'flex';
    }

    hideDashboard() {
        document.getElementById('login-screen').style.display = 'flex';
        document.getElementById('dashboard').style.display = 'none';
    }

    toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        sidebar.classList.toggle('active');
    }

    showSection(sectionName) {
        // Hide all sections
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => section.classList.remove('active'));

        // Show selected section
        const selectedSection = document.getElementById(sectionName);
        if (selectedSection) {
            selectedSection.classList.add('active');
        }

        // Update navigation active state
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => item.classList.remove('active'));

        const activeNavItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }

        // Update page title
        const pageTitle = document.getElementById('page-title');
        if (pageTitle) {
            const titles = {
                overview: 'Tableau de bord - Vue d\'ensemble',
                apartments: 'Gérer les appartements',
                bookings: 'Gérer les réservations',
                guests: 'Gérer les invités',
                reports: 'Rapports & Analyses',
                settings: 'Paramètres du système'
            };
            pageTitle.textContent = titles[sectionName] || 'Tableau de bord';
        }

        this.currentSection = sectionName;
        this.updateSectionContent(sectionName);
    }

    updateSectionContent(sectionName) {
        switch (sectionName) {
            case 'overview':
                this.updateOverview();
                break;
            case 'apartments':
                this.renderApartmentsTable();
                break;
            case 'bookings':
                this.renderBookingsTable();
                break;
            case 'guests':
                this.renderGuestsTable();
                break;
            case 'reports':
                this.updateReports();
                break;
            case 'settings':
                this.loadSettings();
                break;
        }
    }

    updateDashboard() {
        if (!this.sharedDataManager) return;
        
        console.log('Updating dashboard...');
        this.updateStats();
        this.updateRecentBookings();
        
        // Force refresh of current section
        if (this.currentSection) {
            this.updateSectionContent(this.currentSection);
        }
    }

    refreshData() {
        console.log('Manual refresh triggered...');
        if (this.sharedDataManager) {
            // Reload data from storage
            this.sharedDataManager.loadFromStorage();
            this.updateDashboard();
            this.showNotification('Données rafraîchies avec succès!', 'success');
        }
    }

    // Test function to verify data flow
    testDataFlow() {
        console.log('Testing data flow...');
        if (this.sharedDataManager) {
            const stats = this.sharedDataManager.getStats();
            const bookings = this.sharedDataManager.getBookings();
            console.log('Current stats:', stats);
            console.log('Current bookings:', bookings);
            this.showNotification(`Le tableau de bord a ${bookings.length} réservations`, 'success');
        }
    }

    updateStats() {
        if (!this.sharedDataManager) return;

        const stats = this.sharedDataManager.getStats();
        
        document.getElementById('total-apartments').textContent = stats.totalApartments;
        document.getElementById('total-bookings').textContent = stats.totalBookings;
        document.getElementById('total-guests').textContent = stats.totalGuests;
        document.getElementById('total-revenue').textContent = this.sharedDataManager.formatGNF(stats.totalRevenue);
    }

    updateRecentBookings() {
        if (!this.sharedDataManager) return;

        const recentBookingsContainer = document.getElementById('recent-bookings');
        if (!recentBookingsContainer) return;

        const recentBookings = this.sharedDataManager.getRecentBookings(5);

        if (recentBookings.length === 0) {
            recentBookingsContainer.innerHTML = '<p style="color: #6b7280; text-align: center; padding: 2rem;">Aucune réservation récente</p>';
            return;
        }

        recentBookingsContainer.innerHTML = recentBookings.map(booking => `
            <div class="recent-booking">
                <div class="booking-info">
                    <strong>${booking.firstname} ${booking.lastname}</strong>
                    <span>${booking.apartment}</span>
                </div>
                <div class="booking-dates">
                    ${booking.checkin} - ${booking.checkout}
                </div>
            </div>
        `).join('');
    }

    updateOverview() {
        this.updateStats();
        this.updateRecentBookings();
    }

    renderApartmentsTable() {
        if (!this.sharedDataManager) return;

        const tbody = document.getElementById('apartments-table');
        if (!tbody) return;

        const apartments = this.sharedDataManager.getApartments();

        if (apartments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem; color: #6b7280;">Aucun appartement trouvé</td></tr>';
            return;
        }

        tbody.innerHTML = apartments.map(apartment => `
            <tr>
                <td>${apartment.id}</td>
                <td>${apartment.floor}</td>
                <td>${apartment.number}</td>
                <td>${apartment.type}</td>
                <td><span class="status-badge status-${apartment.status}">${apartment.status}</span></td>
                <td>${this.sharedDataManager.formatGNF(apartment.price)}</td>
                <td class="table-actions">
                    <button class="btn-edit" onclick="dashboard.editApartment(${apartment.id})">Modifier</button>
                    <button class="btn-delete" onclick="dashboard.deleteApartment(${apartment.id})">Supprimer</button>
                </td>
            </tr>
        `).join('');
    }

    renderBookingsTable() {
        if (!this.sharedDataManager) return;

        const tbody = document.getElementById('bookings-table');
        if (!tbody) return;

        const bookings = this.sharedDataManager.getBookings();
        console.log('Rendering bookings table with', bookings.length, 'bookings:', bookings);

        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 2rem; color: #6b7280;">Aucune réservation trouvée</td></tr>';
            return;
        }

        tbody.innerHTML = bookings.map(booking => `
            <tr>
                <td>${booking.id}</td>
                <td>${booking.firstname} ${booking.lastname}</td>
                <td>${booking.apartmentFloor} - ${booking.apartmentNumber}</td>
                <td>${new Date(booking.checkin).toLocaleDateString()}</td>
                <td>${new Date(booking.checkout).toLocaleDateString()}</td>
                <td>${booking.guests}</td>
                <td>${this.sharedDataManager.formatGNF(booking.totalPrice)}</td>
                <td><span class="status-badge status-${booking.status}">${this.getStatusText(booking.status)}</span></td>
                <td class="table-actions">
                    ${booking.status === 'pending' ? `
                        <button class="btn-success" onclick="acceptBooking(${booking.id})">Accepter</button>
                        <button class="btn-danger" onclick="refuseBooking(${booking.id})">Refuser</button>
                    ` : ''}
                    <button class="btn-delete" onclick="dashboard.deleteBooking(${booking.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    // Helper method to get French status text
    getStatusText(status) {
        const statusMap = {
            'pending': 'En attente',
            'accepted': 'Acceptée',
            'refused': 'Refusée',
            'cancelled': 'Annulée',
            'completed': 'Terminée'
        };
        return statusMap[status] || status;
    }

    renderGuestsTable() {
        if (!this.sharedDataManager) return;

        const tbody = document.getElementById('guests-table');
        if (!tbody) return;

        const guests = this.sharedDataManager.getGuests();

        if (guests.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: #6b7280;">Aucun invité trouvé</td></tr>';
            return;
        }

        tbody.innerHTML = guests.map(guest => `
            <tr>
                <td>${guest.id}</td>
                <td>${guest.name}</td>
                <td>${guest.email}</td>
                <td>${guest.phone}</td>
                <td><span class="status-badge status-${guest.type}">${guest.type}</span></td>
                <td>${guest.totalBookings}</td>
                <td>${guest.lastVisit}</td>
                <td class="table-actions">
                    <button class="btn-edit" onclick="dashboard.editGuest(${guest.id})">Modifier</button>
                    <button class="btn-delete" onclick="dashboard.deleteGuest(${guest.id})">Supprimer</button>
                </td>
            </tr>
        `).join('');
    }

    updateReports() {
        if (!this.sharedDataManager) return;

        // Update popular apartments
        const popularApartments = document.getElementById('popular-apartments');
        if (popularApartments) {
            const apartmentStats = this.sharedDataManager.getApartmentStats();
            
            if (apartmentStats.length === 0) {
                popularApartments.innerHTML = '<p style="color: #6b7280; text-align: center; padding: 2rem;">Aucune donnée disponible</p>';
            } else {
            popularApartments.innerHTML = apartmentStats.map(stat => `
                <div class="popular-item">
                    <span>${stat.apartment}</span>
                    <span>${stat.bookings} réservations</span>
                </div>
            `).join('');
            }
        }

        // Update guest statistics
        const guestStats = document.getElementById('guest-stats');
        if (guestStats) {
            const stats = this.sharedDataManager.getGuestStats();
            guestStats.innerHTML = `
                <div class="stat-item">
                    <span>Total des Invités:</span>
                    <span>${stats.total}</span>
                </div>
                <div class="stat-item">
                    <span>Réguliers:</span>
                    <span>${stats.regular}</span>
                </div>
                <div class="stat-item">
                    <span>VIP:</span>
                    <span>${stats.vip}</span>
                </div>
                <div class="stat-item">
                    <span>Entreprise:</span>
                    <span>${stats.business}</span>
                </div>
            `;
        }
    }

    loadSettings() {
        // Load current settings into form fields
        const propertyName = document.getElementById('property-name');
        if (propertyName) propertyName.value = 'Residence Obs';

        const contactEmail = document.getElementById('contact-email');
        if (contactEmail) contactEmail.value = 'info@residenceobs.com';

        const contactPhone = document.getElementById('contact-phone');
        if (contactPhone) contactPhone.value = '+224 XXX XXX XXX';

        const basePrice12 = document.getElementById('base-price-1-2');
        if (basePrice12) basePrice12.value = '300000';

        const basePrice34 = document.getElementById('base-price-3-4');
        if (basePrice34) basePrice34.value = '330000';

        const basePrice56 = document.getElementById('base-price-5-6');
        if (basePrice56) basePrice56.value = '360000';

        const serviceFee = document.getElementById('service-fee-percent');
        if (serviceFee) serviceFee.value = '10';
    }

    // Modal functions
    openApartmentModal() {
        document.getElementById('apartment-modal').style.display = 'block';
    }

    openBookingModal() {
        this.populateApartmentSelect();
        document.getElementById('booking-modal').style.display = 'block';
    }

    openGuestModal() {
        document.getElementById('guest-modal').style.display = 'block';
    }

    closeAllModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => modal.style.display = 'none');
    }

    populateApartmentSelect() {
        if (!this.sharedDataManager) return;

        const select = document.getElementById('booking-apartment');
        if (!select) return;

        const availableApartments = this.sharedDataManager.getAvailableApartments();

        if (availableApartments.length === 0) {
            select.innerHTML = '<option value="">Aucun appartement disponible</option>';
        } else {
            select.innerHTML = availableApartments.map(apt => 
                `<option value="${apt.number}">${apt.number} - Étage ${apt.floor}</option>`
            ).join('');
        }
    }

    // Form handlers
    handleApartmentSubmit(e) {
        e.preventDefault();
        if (!this.sharedDataManager) return;

        const formData = new FormData(e.target);
        
        const apartmentData = {
            floor: formData.get('apartment-floor'),
            number: formData.get('apartment-number'),
            type: formData.get('apartment-type'),
            status: formData.get('apartment-status'),
            price: parseInt(formData.get('apartment-price')),
            description: formData.get('apartment-description')
        };

        this.sharedDataManager.addApartment(apartmentData);
        this.closeAllModals();
        this.renderApartmentsTable();
        this.updateDashboard();
        this.showNotification('Appartement ajouté avec succès!', 'success');
        e.target.reset();
    }

    handleBookingSubmit(e) {
        e.preventDefault();
        if (!this.sharedDataManager) return;

        const formData = new FormData(e.target);
        
        const bookingData = {
            firstname: formData.get('booking-guest-name').split(' ')[0] || '',
            lastname: formData.get('booking-guest-name').split(' ').slice(1).join(' ') || '',
            email: formData.get('booking-email'),
            phone: formData.get('booking-phone'),
            apartment: formData.get('booking-apartment'),
            checkin: formData.get('booking-checkin'),
            checkout: formData.get('booking-checkout'),
            guests: parseInt(formData.get('booking-guests')),
            status: formData.get('booking-status'),
            total: this.calculateBookingTotal(formData.get('booking-apartment'), formData.get('booking-checkin'), formData.get('booking-checkout'))
        };

        this.sharedDataManager.addBooking(bookingData);
        this.closeAllModals();
        this.renderBookingsTable();
        this.updateDashboard();
        this.showNotification('Réservation créée avec succès!', 'success');
        e.target.reset();
    }

    handleGuestSubmit(e) {
        e.preventDefault();
        if (!this.sharedDataManager) return;

        const formData = new FormData(e.target);
        
        const guestData = {
            firstname: formData.get('guest-firstname'),
            lastname: formData.get('guest-lastname'),
            email: formData.get('guest-email'),
            phone: formData.get('guest-phone'),
            type: formData.get('guest-type'),
            notes: formData.get('guest-notes')
        };

        this.sharedDataManager.addOrUpdateGuest(guestData);
        this.closeAllModals();
        this.renderGuestsTable();
        this.updateDashboard();
        this.showNotification('Invité ajouté avec succès!', 'success');
        e.target.reset();
    }

    handleSettingsSubmit(e) {
        e.preventDefault();
        this.showNotification('Paramètres sauvegardés avec succès!', 'success');
    }

    // Utility functions
    calculateBookingTotal(apartmentNumber, checkin, checkout) {
        if (!this.sharedDataManager) return '0 GNF';

        const apartment = this.sharedDataManager.getApartments().find(apt => apt.number === apartmentNumber);
        if (!apartment) return '0 GNF';

        const checkinDate = new Date(checkin);
        const checkoutDate = new Date(checkout);
        const nights = Math.ceil((checkoutDate - checkinDate) / (1000 * 60 * 60 * 24));
        
        if (nights <= 0) return '0 GNF';
        
        const total = apartment.price * nights;
        return this.sharedDataManager.formatGNF(total);
    }

    // CRUD operations
    editApartment(id) {
        if (!this.sharedDataManager) return;

        const apartment = this.sharedDataManager.getApartments().find(apt => apt.id === id);
        if (!apartment) return;

        // Populate form with apartment data
        document.getElementById('apartment-floor').value = apartment.floor;
        document.getElementById('apartment-number').value = apartment.number;
        document.getElementById('apartment-type').value = apartment.type;
        document.getElementById('apartment-status').value = apartment.status;
        document.getElementById('apartment-price').value = apartment.price;
        document.getElementById('apartment-description').value = apartment.description || '';

        this.openApartmentModal();
    }

    deleteApartment(id) {
        if (!this.sharedDataManager) return;

        if (confirm('Êtes-vous sûr de vouloir supprimer cet appartement?')) {
            this.sharedDataManager.deleteApartment(id);
            this.renderApartmentsTable();
            this.updateDashboard();
            this.showNotification('Appartement supprimé avec succès!', 'success');
        }
    }

    editBooking(id) {
        if (!this.sharedDataManager) return;

        const booking = this.sharedDataManager.getBookings().find(b => b.id === id);
        if (!booking) return;

        // Populate form with booking data
        document.getElementById('booking-guest-name').value = `${booking.firstname} ${booking.lastname}`;
        document.getElementById('booking-apartment').value = booking.apartment;
        document.getElementById('booking-checkin').value = booking.checkin;
        document.getElementById('booking-checkout').value = booking.checkout;
        document.getElementById('booking-guests').value = booking.guests;
        document.getElementById('booking-status').value = booking.status;

        this.openBookingModal();
    }

    deleteBooking(id) {
        if (!this.sharedDataManager) return;

        if (confirm('Êtes-vous sûr de vouloir supprimer cette réservation?')) {
            this.sharedDataManager.deleteBooking(id);
            this.renderBookingsTable();
            this.updateDashboard();
            this.showNotification('Réservation supprimée avec succès!', 'success');
        }
    }

    editGuest(id) {
        if (!this.sharedDataManager) return;

        const guest = this.sharedDataManager.getGuests().find(g => g.id === id);
        if (!guest) return;

        const names = guest.name.split(' ');
        document.getElementById('guest-firstname').value = names[0] || '';
        document.getElementById('guest-lastname').value = names.slice(1).join(' ') || '';
        document.getElementById('guest-email').value = guest.email;
        document.getElementById('guest-phone').value = guest.phone;
        document.getElementById('guest-type').value = guest.type;
        document.getElementById('guest-notes').value = guest.notes || '';

        this.openGuestModal();
    }

    deleteGuest(id) {
        if (!this.sharedDataManager) return;

        if (confirm('Êtes-vous sûr de vouloir supprimer cet invité?')) {
            if (this.sharedDataManager.deleteGuest(id)) {
            this.renderGuestsTable();
            this.updateDashboard();
            this.showNotification('Invité supprimé avec succès!', 'success');
            } else {
                this.showNotification('Échec de la suppression de l\'invité', 'error');
            }
        }
    }

    // Filter functions
    filterApartments() {
        if (!this.sharedDataManager) return;

        const searchTerm = document.getElementById('apartment-search').value.toLowerCase();
        const floorFilter = document.getElementById('floor-filter').value;
        const statusFilter = document.getElementById('status-filter').value;

        const allApartments = this.sharedDataManager.getApartments();
        const filteredApartments = allApartments.filter(apartment => {
            const matchesSearch = apartment.number.toLowerCase().includes(searchTerm) ||
                                apartment.type.toLowerCase().includes(searchTerm);
            const matchesFloor = !floorFilter || apartment.floor === floorFilter;
            const matchesStatus = !statusFilter || apartment.status === statusFilter;

            return matchesSearch && matchesFloor && matchesStatus;
        });

        this.renderFilteredApartments(filteredApartments);
    }

    filterBookings() {
        if (!this.sharedDataManager) return;

        const searchTerm = document.getElementById('booking-search').value.toLowerCase();
        const statusFilter = document.getElementById('booking-status-filter').value;
        const dateFilter = document.getElementById('date-filter').value;

        const allBookings = this.sharedDataManager.getBookings();
        const filteredBookings = allBookings.filter(booking => {
            const guestName = `${booking.firstname} ${booking.lastname}`.toLowerCase();
            const matchesSearch = guestName.includes(searchTerm) ||
                                booking.apartment.toLowerCase().includes(searchTerm);
            const matchesStatus = !statusFilter || booking.status === statusFilter;
            const matchesDate = !dateFilter || booking.checkin === dateFilter || booking.checkout === dateFilter;

            return matchesSearch && matchesStatus && matchesDate;
        });

        this.renderFilteredBookings(filteredBookings);
    }

    filterGuests() {
        if (!this.sharedDataManager) return;

        const searchTerm = document.getElementById('guest-search').value.toLowerCase();
        const typeFilter = document.getElementById('guest-type-filter').value;

        const allGuests = this.sharedDataManager.getGuests();
        const filteredGuests = allGuests.filter(guest => {
            const matchesSearch = guest.name.toLowerCase().includes(searchTerm) ||
                                guest.email.toLowerCase().includes(searchTerm);
            const matchesType = !typeFilter || guest.type === typeFilter;

            return matchesSearch && matchesType;
        });

        this.renderFilteredGuests(filteredGuests);
    }

    renderFilteredApartments(apartments) {
        const tbody = document.getElementById('apartments-table');
        if (!tbody) return;

        if (apartments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem; color: #6b7280;">Aucun appartement trouvé</td></tr>';
            return;
        }

        tbody.innerHTML = apartments.map(apartment => `
            <tr>
                <td>${apartment.id}</td>
                <td>${apartment.floor}</td>
                <td>${apartment.number}</td>
                <td>${apartment.type}</td>
                <td><span class="status-badge status-${apartment.status}">${apartment.status}</span></td>
                <td>${this.sharedDataManager.formatGNF(apartment.price)}</td>
                <td class="table-actions">
                    <button class="btn-edit" onclick="dashboard.editApartment(${apartment.id})">Modifier</button>
                    <button class="btn-delete" onclick="dashboard.deleteApartment(${apartment.id})">Supprimer</button>
                </td>
            </tr>
        `).join('');
    }

    renderFilteredBookings(bookings) {
        const tbody = document.getElementById('bookings-table');
        if (!tbody) return;

        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 2rem; color: #6b7280;">Aucune réservation trouvée</td></tr>';
            return;
        }

        tbody.innerHTML = bookings.map(booking => `
            <tr>
                <td>${booking.id}</td>
                <td>${booking.firstname} ${booking.lastname}</td>
                <td>${booking.apartment}</td>
                <td>${booking.checkin}</td>
                <td>${booking.checkout}</td>
                <td>${booking.guests}</td>
                <td>${booking.total}</td>
                <td><span class="status-badge status-${booking.status}">${booking.status}</span></td>
                <td class="table-actions">
                    <button class="btn-edit" onclick="dashboard.editBooking(${booking.id})">Modifier</button>
                    <button class="btn-delete" onclick="dashboard.deleteBooking(${booking.id})">Supprimer</button>
                </td>
            </tr>
        `).join('');
    }

    renderFilteredGuests(guests) {
        const tbody = document.getElementById('guests-table');
        if (!tbody) return;

        if (guests.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: #6b7280;">Aucun invité trouvé</td></tr>';
            return;
        }

        tbody.innerHTML = guests.map(guest => `
            <tr>
                <td>${guest.id}</td>
                <td>${guest.name}</td>
                <td>${guest.email}</td>
                <td>${guest.phone}</td>
                <td><span class="status-badge status-${guest.type}">${guest.type}</span></td>
                <td>${guest.totalBookings}</td>
                <td>${guest.lastVisit}</td>
                <td class="table-actions">
                    <button class="btn-edit" onclick="dashboard.editGuest(${guest.id})">Modifier</button>
                    <button class="btn-delete" onclick="dashboard.deleteGuest(${guest.id})">Supprimer</button>
                </td>
            </tr>
        `).join('');
    }

    // Export function
    exportReport() {
        if (!this.sharedDataManager) return;

        const period = document.getElementById('report-period').value;
        const data = {
            period: period,
            apartments: this.sharedDataManager.getApartments(),
            bookings: this.sharedDataManager.getBookings(),
            guests: this.sharedDataManager.getGuests(),
            stats: this.sharedDataManager.getStats()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `residence-obs-report-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Rapport exporté avec succès!', 'success');
    }

    // Notification system
    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : '#dc2626'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => notification.style.transform = 'translateX(0)', 100);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.5s ease-in';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 500);
        }, 3000);
    }

    // Password change function
    changePassword() {
        const newPassword = prompt('Entrez le nouveau mot de passe:');
        if (newPassword && newPassword.length >= 6) {
            this.showNotification('Mot de passe changé avec succès!', 'success');
        } else if (newPassword) {
            this.showNotification('Le mot de passe doit comporter au moins 6 caractères!', 'error');
        }
    }

    // Booking management functions
    viewBookingDetails(bookingId) {
        if (!this.sharedDataManager) return;

        const booking = this.sharedDataManager.getBookings().find(b => b.id === bookingId);
        if (!booking) {
            this.showNotification('Réservation non trouvée!', 'error');
            return;
        }

        const modal = document.getElementById('booking-details-modal');
        const content = document.getElementById('booking-details-content');
        const notes = document.getElementById('admin-notes');

        // Store current booking ID for actions
        this.currentBookingId = bookingId;

        // Populate booking details
        content.innerHTML = `
            <div class="booking-details">
                <div class="detail-row">
                    <strong>ID de Réservation:</strong> ${booking.id}
                </div>
                <div class="detail-row">
                    <strong>Client:</strong> ${booking.firstname} ${booking.lastname}
                </div>
                <div class="detail-row">
                    <strong>Email:</strong> ${booking.email}
                </div>
                <div class="detail-row">
                    <strong>Téléphone:</strong> ${booking.phone}
                </div>
                <div class="detail-row">
                    <strong>Appartement:</strong> ${booking.apartmentFloor} - ${booking.apartmentNumber}
                </div>
                <div class="detail-row">
                    <strong>Date d'Arrivée:</strong> ${new Date(booking.checkin).toLocaleDateString()}
                </div>
                <div class="detail-row">
                    <strong>Date de Départ:</strong> ${new Date(booking.checkout).toLocaleDateString()}
                </div>
                <div class="detail-row">
                    <strong>Voyageurs:</strong> ${booking.guests}
                </div>
                <div class="detail-row">
                    <strong>Prix Total:</strong> ${this.sharedDataManager.formatGNF(booking.totalPrice)}
                </div>
                <div class="detail-row">
                    <strong>Statut:</strong> <span class="status-badge status-${booking.status}">${this.getStatusText(booking.status)}</span>
                </div>
                <div class="detail-row">
                    <strong>Créée le:</strong> ${new Date(booking.createdAt).toLocaleString()}
                </div>
                ${booking.adminNotes ? `
                <div class="detail-row">
                    <strong>Notes Administrateur:</strong> ${booking.adminNotes}
                </div>
                ` : ''}
                ${booking.adminActionDate ? `
                <div class="detail-row">
                    <strong>Dernière Action:</strong> ${new Date(booking.adminActionDate).toLocaleString()}
                </div>
                ` : ''}
            </div>
        `;

        // Set current admin notes
        notes.value = booking.adminNotes || '';

        // Show modal
        modal.style.display = 'block';
    }

    acceptBooking(bookingId) {
        console.log('acceptBooking called with bookingId:', bookingId);
        if (!bookingId || !this.sharedDataManager) {
            console.error('Cannot accept booking: bookingId or sharedDataManager not available');
            return;
        }

        // Ask for admin notes
        const notes = prompt('Notes administrateur (optionnel):') || '';
        
        try {
            const result = this.sharedDataManager.updateBookingStatus(bookingId, 'accepted', notes);
            console.log('Booking status updated:', result);
            this.showNotification('Réservation acceptée avec succès!', 'success');
            this.updateDashboard();
        } catch (error) {
            console.error('Error accepting booking:', error);
            this.showNotification('Erreur lors de l\'acceptation de la réservation: ' + error.message, 'error');
        }
    }

    refuseBooking(bookingId) {
        console.log('refuseBooking called with bookingId:', bookingId);
        if (!bookingId || !this.sharedDataManager) {
            console.error('Cannot refuse booking: bookingId or sharedDataManager not available');
            return;
        }

        // Ask for admin notes
        const notes = prompt('Notes administrateur (optionnel):') || '';
        
        try {
            const result = this.sharedDataManager.updateBookingStatus(bookingId, 'refused', notes);
            console.log('Booking status updated:', result);
            this.showNotification('Réservation refusée avec succès!', 'success');
            this.updateDashboard();
        } catch (error) {
            console.error('Error refusing booking:', error);
            this.showNotification('Erreur lors du refus de la réservation: ' + error.message, 'error');
        }
    }
}

// Global functions for onclick handlers
function showSection(sectionName) {
    dashboard.showSection(sectionName);
}

function openApartmentModal() {
    dashboard.openApartmentModal();
}

function openBookingModal() {
    dashboard.openBookingModal();
}

function openGuestModal() {
    dashboard.openGuestModal();
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function exportReport() {
    dashboard.exportReport();
}

function changePassword() {
    dashboard.changePassword();
}

// Global functions for booking management
function acceptBooking(bookingId) {
    if (window.dashboard) {
        window.dashboard.acceptBooking(bookingId);
    } else {
        console.error('Dashboard not initialized');
    }
}

function refuseBooking(bookingId) {
    if (window.dashboard) {
        window.dashboard.refuseBooking(bookingId);
    } else {
        console.error('Dashboard not initialized');
    }
}

function deleteBooking(bookingId) {
    if (window.dashboard) {
        window.dashboard.deleteBooking(bookingId);
    } else {
        console.error('Dashboard not initialized');
    }
}

// Initialize dashboard when DOM is loaded
let dashboard;
document.addEventListener('DOMContentLoaded', () => {
    dashboard = new Dashboard();
    window.dashboard = dashboard; // Make it globally accessible
});

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        dashboard.closeAllModals();
    }
});

// CSS styles
const style = document.createElement('style');
style.textContent = `
    .bookings-section, .reservations-section {
        max-width: 900px;
        margin: 2rem auto;
        width: 100%;
        box-sizing: border-box;
        padding: 1.5rem;
        background: #fff;
        border-radius: 16px;
        box-shadow: 0 2px 8px rgba(59,130,246,0.08);
    }
`;
document.head.append(style);
