// Shared Data Management System
// This file manages data that is shared between the website and dashboard

class SharedDataManager {
    constructor() {
        console.log('SharedDataManager constructor called');
        this.data = {
            apartments: [
                { id: 1, floor: '1-2', number: 'A1', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 300000 },
                { id: 2, floor: '1-2', number: 'A2', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 300000 },
                { id: 3, floor: '3-4', number: 'B1', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 330000 },
                { id: 4, floor: '3-4', number: 'B2', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 330000 },
                { id: 5, floor: '5-6', number: 'C1', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 360000 },
                { id: 6, floor: '5-6', number: 'C2', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 360000 }
            ],
            bookings: [],
            guests: []
        };
        
        this.listeners = [];
        
        // Load existing data from storage
        this.loadFromStorage();
        console.log('Loaded data from storage:', this.data);
        
        // Migrate existing data to use simple IDs
        this.migrateToSimpleIds();
        
        // Set up auto-save every 2 seconds
        setInterval(() => {
            this.saveToStorage();
        }, 2000);
        
        // Monitor data changes for real-time updates
        this.monitorDataChanges();
        
        console.log('SharedDataManager initialized successfully');
    }

    // Add a listener for data changes
    addListener(callback) {
        this.listeners.push(callback);
    }

    // Notify all listeners
    notifyListeners() {
        this.listeners.forEach(callback => {
            try {
                callback();
            } catch (error) {
                console.error('Error in listener callback:', error);
            }
        });
    }

    // Get all apartments
    getApartments() {
        return this.data.apartments;
    }

    // Get all bookings
    getBookings() {
        return this.data.bookings;
    }

    // Get all guests
    getGuests() {
        return this.data.guests;
    }

    // Get available apartments
    getAvailableApartments() {
        return this.data.apartments.filter(apt => apt.status === 'available');
    }

    // Get apartments by floor type
    getApartmentsByFloor(floorType) {
        return this.data.apartments.filter(apt => apt.floor === floorType);
    }

    // Get bookings by status
    getBookingsByStatus(status) {
        return this.data.bookings.filter(booking => booking.status === status);
    }

    // Get pending bookings
    getPendingBookings() {
        return this.getBookingsByStatus('pending');
    }

    // Add a new booking
    addBooking(bookingData) {
        console.log('addBooking called with:', bookingData);
        
        // Find an available apartment for the floor type
        const availableApartment = this.data.apartments.find(apt => 
            apt.floor === bookingData.floorType && apt.status === 'available'
        );

        if (!availableApartment) {
            throw new Error('No available apartments for this floor type');
        }

        const booking = {
            id: this.generateId(),
            ...bookingData,
            apartmentId: availableApartment.id,
            apartmentNumber: availableApartment.number,
            apartmentFloor: availableApartment.floor,
            totalPrice: this.calculateTotalPrice(bookingData.floorType, bookingData.checkin, bookingData.checkout),
            createdAt: new Date().toISOString(),
            status: 'pending', // Start as pending for admin approval
            adminNotes: '',
            adminActionDate: null
        };

        console.log('Created booking:', booking);
        this.data.bookings.push(booking);
        
        // Update apartment status to occupied
        availableApartment.status = 'occupied';
        availableApartment.currentBookingId = booking.id;

        // Add or update guest
        this.addOrUpdateGuest(bookingData);

        console.log('Updated data:', this.data);
        
        // Notify listeners
        this.notifyListeners();
        
        return booking;
    }

    // Calculate total price for a booking
    calculateTotalPrice(floorType, checkin, checkout) {
        const basePrice = this.getFloorPrice(floorType);
        const nights = this.calculateNights(checkin, checkout);
        return basePrice * nights;
    }

    // Get floor price
    getFloorPrice(floorType) {
        const prices = {
            '1-2': 300000,
            '3-4': 330000,
            '5-6': 360000
        };
        return prices[floorType] || 300000;
    }

    // Calculate nights between checkin and checkout
    calculateNights(checkin, checkout) {
        if (!checkin || !checkout) return 0;
        
        const checkinDate = new Date(checkin);
        const checkoutDate = new Date(checkout);
        const timeDiff = checkoutDate.getTime() - checkinDate.getTime();
        return Math.ceil(timeDiff / (1000 * 3600 * 24));
    }

    // Update booking status (admin action)
    updateBookingStatus(bookingId, status, adminNotes = '') {
        const booking = this.data.bookings.find(b => b.id === bookingId);
        if (!booking) {
            throw new Error('Booking not found');
        }

        const oldStatus = booking.status;
        booking.status = status;
        booking.adminNotes = adminNotes;
        booking.adminActionDate = new Date().toISOString();

        // If booking is refused or cancelled, free up the apartment
        if (status === 'refused' || status === 'cancelled') {
            const apartment = this.data.apartments.find(apt => apt.id === booking.apartmentId);
            if (apartment) {
                apartment.status = 'available';
                apartment.currentBookingId = null;
            }
        }

        // If booking is accepted, ensure apartment stays occupied
        if (status === 'accepted' && oldStatus === 'pending') {
            const apartment = this.data.apartments.find(apt => apt.id === booking.apartmentId);
            if (apartment) {
                apartment.status = 'occupied';
            }
        }

        // Notify listeners
        this.notifyListeners();
        
        return booking;
    }

    // Delete a booking
    deleteBooking(bookingId) {
        const index = this.data.bookings.findIndex(b => b.id === bookingId);
        if (index === -1) {
            throw new Error('Booking not found');
        }

        const booking = this.data.bookings[index];
        
        // Free up the apartment
        const apartment = this.data.apartments.find(apt => apt.id === booking.apartmentId);
        if (apartment) {
            apartment.status = 'available';
            apartment.currentBookingId = null;
        }

        // Remove the booking
        this.data.bookings.splice(index, 1);

        // Notify listeners
        this.notifyListeners();
    }

    // Add or update guest information
    addOrUpdateGuest(guestData) {
        const existingGuest = this.data.guests.find(g => 
            g.email === guestData.email
        );

        if (existingGuest) {
            // Update existing guest
            existingGuest.firstname = guestData.firstname;
            existingGuest.lastname = guestData.lastname;
            existingGuest.phone = guestData.phone;
            existingGuest.lastVisit = new Date().toISOString();
            existingGuest.totalBookings = (existingGuest.totalBookings || 0) + 1;
        } else {
            // Add new guest
            const newGuest = {
                id: this.generateId(),
                firstname: guestData.firstname,
                lastname: guestData.lastname,
                email: guestData.email,
                phone: guestData.phone,
                firstVisit: new Date().toISOString(),
                lastVisit: new Date().toISOString(),
                totalBookings: 1,
                status: 'active'
            };
            this.data.guests.push(newGuest);
        }
    }

    // Add apartment
    addApartment(apartmentData) {
        const apartment = {
            id: this.generateId(),
            ...apartmentData,
            createdAt: new Date().toISOString()
        };
        
        this.data.apartments.push(apartment);
        this.notifyListeners();
        this.saveToStorage();
        return apartment;
    }

    // Update apartment
    updateApartment(apartmentId, updateData) {
        const apartment = this.data.apartments.find(apt => apt.id === apartmentId);
        if (apartment) {
            Object.assign(apartment, updateData);
            apartment.updatedAt = new Date().toISOString();
            this.notifyListeners();
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // Delete apartment
    deleteApartment(apartmentId) {
        const apartmentIndex = this.data.apartments.findIndex(apt => apt.id === apartmentId);
        if (apartmentIndex > -1) {
            this.data.apartments.splice(apartmentIndex, 1);
            this.notifyListeners();
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // Delete guest
    deleteGuest(guestId) {
        const guestIndex = this.data.guests.findIndex(g => g.id === guestId);
        if (guestIndex > -1) {
            this.data.guests.splice(guestIndex, 1);
            this.notifyListeners();
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // Get statistics
    getStats() {
        const totalBookings = this.data.bookings.length;
        const pendingBookings = this.getPendingBookings().length;
        const acceptedBookings = this.getBookingsByStatus('accepted').length;
        const refusedBookings = this.getBookingsByStatus('refused').length;
        const totalGuests = this.data.guests.length;
        const availableApartments = this.getAvailableApartments().length;
        const occupiedApartments = this.data.apartments.length - availableApartments;

        return {
            totalBookings,
            pendingBookings,
            acceptedBookings,
            refusedBookings,
            totalGuests,
            availableApartments,
            occupiedApartments,
            occupancyRate: this.calculateOccupancyRate()
        };
    }

    // Calculate occupancy rate
    calculateOccupancyRate() {
        if (this.data.apartments.length === 0) return 0;
        const occupied = this.data.apartments.filter(apt => apt.status === 'occupied').length;
        return Math.round((occupied / this.data.apartments.length) * 100);
    }

    // Get recent bookings
    getRecentBookings(limit = 5) {
        return this.data.bookings
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, limit);
    }

    // Get apartment statistics
    getApartmentStats() {
        const stats = {};
        this.data.apartments.forEach(apt => {
            if (!stats[apt.floor]) {
                stats[apt.floor] = { total: 0, available: 0, occupied: 0 };
            }
            stats[apt.floor].total++;
            if (apt.status === 'available') {
                stats[apt.floor].available++;
            } else {
                stats[apt.floor].occupied++;
            }
        });
        return stats;
    }

    // Get guest statistics
    getGuestStats() {
        const totalGuests = this.data.guests.length;
        const activeGuests = this.data.guests.filter(g => g.status === 'active').length;
        const newGuestsThisMonth = this.data.guests.filter(g => {
            const firstVisit = new Date(g.firstVisit);
            const now = new Date();
            return firstVisit.getMonth() === now.getMonth() && firstVisit.getFullYear() === now.getFullYear();
        }).length;

        return {
            totalGuests,
            activeGuests,
            newGuestsThisMonth
        };
    }

    // Utility functions
    generateId() {
        // Generate simple numeric IDs starting from 1000
        const existingIds = this.data.bookings.map(b => parseInt(b.id)).filter(id => !isNaN(id));
        let newId = 1000;
        while (existingIds.includes(newId)) {
            newId++;
        }
        return newId.toString();
    }
    
    // Migrate existing data to use simple IDs
    migrateToSimpleIds() {
        console.log('Migrating existing data to simple IDs...');
        let nextId = 1000;
        
        this.data.bookings.forEach(booking => {
            if (isNaN(parseInt(booking.id)) || parseInt(booking.id) < 1000) {
                booking.id = nextId.toString();
                nextId++;
            }
        });
        
        this.saveToStorage();
        this.notifyListeners();
        console.log('Migration completed');
    }

    formatGNF(amount) {
        return new Intl.NumberFormat('fr-FR').format(amount) + ' GNF';
    }

    parseGNF(amountString) {
        return parseInt(amountString.replace(/[^\d]/g, ''));
    }

    // Storage functions
    saveToStorage() {
        try {
            localStorage.setItem('residenceObsData', JSON.stringify(this.data));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    }

    loadFromStorage() {
        try {
            const savedData = localStorage.getItem('residenceObsData');
            if (savedData) {
                this.data = JSON.parse(savedData);
            }
        } catch (error) {
            console.error('Error loading from localStorage:', error);
        }
    }

    // Clear all data (for testing)
    clearAllData() {
        this.data = {
            apartments: [
                { id: 1, floor: '1-2', number: 'A1', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 300000 },
                { id: 2, floor: '1-2', number: 'A2', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 300000 },
                { id: 3, floor: '3-4', number: 'B1', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 330000 },
                { id: 4, floor: '3-4', number: 'B2', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 330000 },
                { id: 5, floor: '5-6', number: 'C1', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 360000 },
                { id: 6, floor: '5-6', number: 'C2', type: '2 Bedroom, 1 Bathroom', status: 'available', price: 360000 }
            ],
            bookings: [],
            guests: []
        };
        this.notifyListeners();
    }

    // Monitor data changes for real-time updates
    monitorDataChanges() {
        console.log('Setting up data change monitoring...');
        
        // Create a proxy to detect changes
        this.data = new Proxy(this.data, {
            set: (target, property, value) => {
                console.log(`Data changed: ${property} =`, value);
                target[property] = value;
                // Immediately save and notify listeners
                this.saveToStorage();
                this.notifyListeners();
                return true;
            }
        });
        
        console.log('Data change monitoring set up successfully');
    }
    
    // Force refresh all listeners
    forceRefresh() {
        console.log('Forcing refresh of all listeners...');
        this.notifyListeners();
    }
    
    // Get data summary for debugging
    getDataSummary() {
        return {
            apartments: this.data.apartments.length,
            bookings: this.data.bookings.length,
            guests: this.data.guests.length,
            lastUpdate: new Date().toISOString()
        };
    }
}

// Initialize the shared data manager
console.log('About to initialize SharedDataManager globally');

// Check if a shared data manager already exists
if (!window.sharedDataManager) {
    console.log('Creating new SharedDataManager instance');
    window.sharedDataManager = new SharedDataManager();
} else {
    console.log('Using existing SharedDataManager instance');
}

console.log('Global sharedDataManager:', window.sharedDataManager);

// Set up global event system for cross-page communication
window.addEventListener('storage', (e) => {
    console.log('Storage event detected:', e);
    if (e.key === 'residenceObsData' && window.sharedDataManager) {
        console.log('Reloading data from storage...');
        window.sharedDataManager.loadFromStorage();
        window.sharedDataManager.forceRefresh();
    }
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SharedDataManager;
}
