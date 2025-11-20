package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.entity.Booking;
import uz.education.entity.DoctorsWH;
import uz.education.entity.Holiday;
import uz.education.repository.BookingRepository;
import uz.education.repository.DoctorsWHRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.DayOfWeek;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;
    
    @Autowired
    private DoctorsWHRepository doctorsWHRepository;
    
    @Autowired
    private HolidayService holidayService;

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

    /**
     * Get available time slots for a doctor on a given date
     * @param doctorId Doctor's user ID
     * @param date Date to check availability
     * @return List of available time slots in format "HH:mm" (e.g., "09:00", "09:30")
     */
    public List<String> getAvailableTimeSlots(String doctorId, LocalDate date) {
        List<String> availableSlots = new ArrayList<>();
        
        // 1. Check if doctor has working hours configured
        Optional<DoctorsWH> doctorsWHOpt = doctorsWHRepository.findByUserId(doctorId);
        if (doctorsWHOpt.isEmpty()) {
            return availableSlots; // No working hours configured
        }
        
        DoctorsWH doctorsWH = doctorsWHOpt.get();
        
        // 2. Check if the date is a working day
        DayOfWeek dayOfWeek = date.getDayOfWeek();
        boolean isWorkingDay = false;
        LocalTime startTime = null;
        LocalTime endTime = null;
        
        switch (dayOfWeek) {
            case MONDAY:
                isWorkingDay = doctorsWH.getMonday() != null && doctorsWH.getMonday() > 0;
                startTime = doctorsWH.getMondayStartTime();
                endTime = doctorsWH.getMondayEndTime();
                break;
            case TUESDAY:
                isWorkingDay = doctorsWH.getTuesday() != null && doctorsWH.getTuesday() > 0;
                startTime = doctorsWH.getTuesdayStartTime();
                endTime = doctorsWH.getTuesdayEndTime();
                break;
            case WEDNESDAY:
                isWorkingDay = doctorsWH.getWednesday() != null && doctorsWH.getWednesday() > 0;
                startTime = doctorsWH.getWednesdayStartTime();
                endTime = doctorsWH.getWednesdayEndTime();
                break;
            case THURSDAY:
                isWorkingDay = doctorsWH.getThursday() != null && doctorsWH.getThursday() > 0;
                startTime = doctorsWH.getThursdayStartTime();
                endTime = doctorsWH.getThursdayEndTime();
                break;
            case FRIDAY:
                isWorkingDay = doctorsWH.getFriday() != null && doctorsWH.getFriday() > 0;
                startTime = doctorsWH.getFridayStartTime();
                endTime = doctorsWH.getFridayEndTime();
                break;
            case SATURDAY:
                isWorkingDay = doctorsWH.getSaturday() != null && doctorsWH.getSaturday() > 0;
                startTime = doctorsWH.getSaturdayStartTime();
                endTime = doctorsWH.getSaturdayEndTime();
                break;
            case SUNDAY:
                isWorkingDay = doctorsWH.getSunday() != null && doctorsWH.getSunday() > 0;
                startTime = doctorsWH.getSundayStartTime();
                endTime = doctorsWH.getSundayEndTime();
                break;
        }
        
        if (!isWorkingDay || startTime == null || endTime == null) {
            return availableSlots; // Not a working day
        }
        
        // 3. Check if doctor is on holiday on this date
        List<Holiday> holidays = holidayService.getHolidaysByUserId(doctorId);
        LocalDateTime dateStart = date.atStartOfDay();
        
        for (Holiday holiday : holidays) {
            if (holiday.getStartDateTime() != null && holiday.getEndDateTime() != null) {
                // Check if the date falls within the holiday range
                // Date is within holiday if: dateStart >= holiday.start AND dateStart < holiday.end
                if ((dateStart.isAfter(holiday.getStartDateTime()) || dateStart.isEqual(holiday.getStartDateTime())) &&
                    dateStart.isBefore(holiday.getEndDateTime())) {
                    return availableSlots; // Doctor is on holiday
                }
            }
        }
        
        // 4. Get all pending bookings for this doctor on this date
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime startOfNextDay = date.plusDays(1).atStartOfDay();
        List<Booking> bookings = bookingRepository.findByDoctorIdAndDateAndStatusPending(
            doctorId, startOfDay, startOfNextDay);
        
        // Extract booked time slots
        List<LocalTime> bookedTimes = bookings.stream()
            .filter(b -> b.getStartTime() != null)
            .map(b -> b.getStartTime().toLocalTime())
            .collect(Collectors.toList());
        
        // 5. Generate all possible time slots (every 30 minutes)
        LocalTime currentTime = startTime;
        while (!currentTime.isAfter(endTime.minusMinutes(30))) {
            // Check if this time slot is not booked
            if (!bookedTimes.contains(currentTime)) {
                availableSlots.add(currentTime.format(java.time.format.DateTimeFormatter.ofPattern("HH:mm")));
            }
            currentTime = currentTime.plusMinutes(30);
        }
        
        return availableSlots;
    }
}

