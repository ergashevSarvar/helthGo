package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.entity.Booking;
import uz.education.repository.BookingRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    public List<Booking> getAllBookings() {
        return bookingRepository.findAllActive();
    }

    public List<Booking> getAllBookingsByDateRange(LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null) {
            return bookingRepository.findAllActive().stream()
                    .filter(booking -> {
                        // Filter by insTime date if bookingDate field doesn't exist
                        LocalDate bookingDate = booking.getInsTime() != null 
                            ? booking.getInsTime().toInstant()
                                .atZone(java.time.ZoneId.systemDefault())
                                .toLocalDate()
                            : null;
                        if (bookingDate == null) return false;
                        return !bookingDate.isBefore(startDate) && !bookingDate.isAfter(endDate);
                    })
                    .toList();
        }
        return bookingRepository.findAllActive();
    }

    public List<Booking> getBookingsByDoctorId(String doctorId) {
        return bookingRepository.findByDoctorId(doctorId);
    }

    public Optional<Booking> getBookingById(String id) {
        return bookingRepository.findActiveById(id);
    }

    public Booking saveBooking(Booking booking) {
        return bookingRepository.save(booking);
    }

    public Booking updateBooking(String id, Booking bookingDetails) {
        Optional<Booking> optionalBooking = bookingRepository.findActiveById(id);
        if (optionalBooking.isPresent()) {
            Booking booking = optionalBooking.get();
            booking.setPatientId(bookingDetails.getPatientId());
            booking.setDoctorId(bookingDetails.getDoctorId());
            booking.setLowCategoryId(bookingDetails.getLowCategoryId());
            booking.setTopCategoryId(bookingDetails.getTopCategoryId());
            booking.setCategoryId(bookingDetails.getCategoryId());
            booking.setStatus(bookingDetails.getStatus());
            booking.setStatusPayment(bookingDetails.getStatusPayment());
            booking.setDescription(bookingDetails.getDescription());
            booking.setPrice(bookingDetails.getPrice());
            booking.setFinishedTime(bookingDetails.getFinishedTime());
            booking.setNotes(bookingDetails.getNotes());
            return bookingRepository.save(booking);
        }
        return null;
    }

    public boolean deleteBooking(String id) {
        Optional<Booking> optionalBooking = bookingRepository.findActiveById(id);
        if (optionalBooking.isPresent()) {
            Booking booking = optionalBooking.get();
            booking.setDeleted(1); // Soft delete
            bookingRepository.save(booking);
            return true;
        }
        return false;
    }
}

