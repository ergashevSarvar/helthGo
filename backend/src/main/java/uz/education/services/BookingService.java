package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.dto.DoctorAvailableTimesResponse;
import uz.education.entity.Booking;
import uz.education.entity.DoctorsWH;
import uz.education.entity.Holiday;
import uz.education.entity.User;
import uz.education.repository.BookingRepository;
import uz.education.repository.DoctorsWHRepository;
import uz.education.repository.DoctorServicesRepository;
import uz.education.repository.UserRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.DayOfWeek;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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
    
    @Autowired
    private DoctorServicesRepository doctorServicesRepository;
    
    @Autowired
    private UserRepository userRepository;

    public List<Booking> getAllBookings() {
        return bookingRepository.findAllActive();
    }

    public List<Booking> getAllBookingsByDateRange(LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null) {
            return bookingRepository.findAllActive().stream()
                    .filter(booking -> {
                        // Filter by start_time and finished_time
                        // Booking is included if it overlaps with the date range
                        LocalDate bookingStartDate = null;
                        LocalDate bookingFinishedDate = null;
                        
                        if (booking.getStartTime() != null) {
                            bookingStartDate = booking.getStartTime().toLocalDate();
                        }
                        if (booking.getFinishedTime() != null) {
                            bookingFinishedDate = booking.getFinishedTime().toLocalDate();
                        }
                        
                        // If both dates are available, check if booking overlaps with range
                        if (bookingStartDate != null && bookingFinishedDate != null) {
                            return !bookingFinishedDate.isBefore(startDate) && !bookingStartDate.isAfter(endDate);
                        } else if (bookingStartDate != null) {
                            return !bookingStartDate.isBefore(startDate) && !bookingStartDate.isAfter(endDate);
                        } else if (bookingFinishedDate != null) {
                            return !bookingFinishedDate.isBefore(startDate) && !bookingFinishedDate.isAfter(endDate);
                        }
                        
                        // Fallback to insTime if start_time and finished_time are not available
                        if (booking.getInsTime() != null) {
                            LocalDate insDate = booking.getInsTime().toInstant()
                                .atZone(java.time.ZoneId.systemDefault())
                                .toLocalDate();
                            return !insDate.isBefore(startDate) && !insDate.isAfter(endDate);
                        }
                        
                        return false;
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
            booking.setStartTime(bookingDetails.getStartTime());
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
     * Rules:
     * - Each appointment is 20 minutes + 5 minutes break = 25 minutes total
     * - Lunch break: 13:00-14:00 (no appointments)
     * - Check working hours from DoctorsWH
     * - Check holidays (can be partial day)
     * - Check bookings (start_time to finished_time intervals are blocked)
     * 
     * @param doctorId Doctor's user ID
     * @param date Date to check availability
     * @return List of available time slots in format "HH:mm" (e.g., "09:00", "09:25", "09:50")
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
        
        // 3. Check if doctor is on holiday on this date (can be partial day)
        List<Holiday> holidays = holidayService.getHolidaysByUserId(doctorId);
        LocalDateTime dateStart = date.atStartOfDay();
        LocalDateTime dateEnd = date.atTime(23, 59, 59);
        
        // Check for full day holidays
        for (Holiday holiday : holidays) {
            if (holiday.getStartDateTime() != null && holiday.getEndDateTime() != null) {
                // Check if the entire date is within holiday
                if (!dateStart.isBefore(holiday.getStartDateTime()) && 
                    !dateEnd.isAfter(holiday.getEndDateTime())) {
                    return availableSlots; // Full day holiday
                }
            }
        }
        
        // 4. Get all bookings for this doctor on this date (not just pending, all active bookings)
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime startOfNextDay = date.plusDays(1).atStartOfDay();
        List<Booking> allBookings = bookingRepository.findByDoctorId(doctorId).stream()
            .filter(b -> b.getStartTime() != null && 
                        !b.getStartTime().isBefore(startOfDay) && 
                        b.getStartTime().isBefore(startOfNextDay) &&
                        b.isDeleted() == 0)
            .collect(Collectors.toList());
        
        // 5. Check for partial day holidays and adjust working hours
        LocalTime adjustedStartTime = startTime;
        LocalTime adjustedEndTime = endTime;
        
        for (Holiday holiday : holidays) {
            if (holiday.getStartDateTime() != null && holiday.getEndDateTime() != null) {
                LocalDate holidayStartDate = holiday.getStartDateTime().toLocalDate();
                LocalDate holidayEndDate = holiday.getEndDateTime().toLocalDate();
                
                // If date is within holiday range, check if it's a partial day
                if (!date.isBefore(holidayStartDate) && !date.isAfter(holidayEndDate)) {
                    LocalTime holidayStartTime = holiday.getStartDateTime().toLocalTime();
                    LocalTime holidayEndTime = holiday.getEndDateTime().toLocalTime();
                    
                    // If holiday starts on this date and is after work start
                    if (date.equals(holidayStartDate) && holidayStartTime.isAfter(startTime)) {
                        adjustedEndTime = holidayStartTime.isBefore(endTime) ? holidayStartTime : endTime;
                    }
                    // If holiday ends on this date and is before work end
                    if (date.equals(holidayEndDate) && holidayEndTime.isBefore(endTime)) {
                        adjustedStartTime = holidayEndTime.isAfter(startTime) ? holidayEndTime : startTime;
                    }
                }
            }
        }
        
        // 6. Generate time slots (every 25 minutes: 20 min appointment + 5 min break)
        LocalTime currentTime = adjustedStartTime;
        LocalTime lunchStart = LocalTime.of(13, 0);
        LocalTime lunchEnd = LocalTime.of(14, 0);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("h:mm a");
        
        while (currentTime.isBefore(adjustedEndTime)) {
            // Skip lunch break (13:00-14:00) - no appointments during this time
            if ((currentTime.equals(lunchStart) || currentTime.isAfter(lunchStart)) && 
                currentTime.isBefore(lunchEnd)) {
                currentTime = lunchEnd;
                continue;
            }
            
            // Check if this slot conflicts with any booking
            boolean isBooked = false;
            LocalDateTime slotDateTime = date.atTime(currentTime);
            
            for (Booking booking : allBookings) {
                if (booking.getStartTime() != null && booking.getFinishedTime() != null) {
                    LocalDateTime bookingStart = booking.getStartTime();
                    LocalDateTime bookingEnd = booking.getFinishedTime();
                    LocalDateTime slotEnd = slotDateTime.plusMinutes(20);
                    
                    // Check if slot overlaps with booking in any way:
                    // 1. Slot starts within booking: slotStart in [bookingStart, bookingEnd)
                    // 2. Slot ends within booking: slotEnd in (bookingStart, bookingEnd]
                    // 3. Slot completely contains booking: slotStart <= bookingStart && slotEnd >= bookingEnd
                    // 4. Booking completely contains slot: bookingStart <= slotStart && bookingEnd >= slotEnd
                    
                    boolean overlaps = (!slotDateTime.isBefore(bookingStart) && slotDateTime.isBefore(bookingEnd)) ||
                                      (slotEnd.isAfter(bookingStart) && !slotEnd.isAfter(bookingEnd)) ||
                                      (!slotDateTime.isAfter(bookingStart) && !slotEnd.isBefore(bookingEnd)) ||
                                      (!bookingStart.isAfter(slotDateTime) && !bookingEnd.isBefore(slotEnd));
                    
                    if (overlaps) {
                        isBooked = true;
                        break;
                    }
                }
            }
            
            if (!isBooked) {
                // Format as "h:mm a" (e.g., "9:00 AM", "9:25 AM")
                String formattedTime = currentTime.format(formatter);
                availableSlots.add(formattedTime);
            }
            
            // Move to next slot (25 minutes later)
            currentTime = currentTime.plusMinutes(25);
            
            // If we're about to enter lunch break, skip it
            if (currentTime.isAfter(lunchStart) && currentTime.isBefore(lunchEnd)) {
                currentTime = lunchEnd;
            }
        }
        
        return availableSlots;
    }
    
    /**
     * Get available time slots for multiple doctors by categories
     * @param date Date to check availability
     * @param topCategoryId Top category ID (optional)
     * @param categoryId Category ID (optional)
     * @param lowCategoryId Low category ID (optional)
     * @return Map with "dates" list and date keys containing list of doctors with available times
     */
    public Map<String, Object> getAvailableTimeSlotsByCategories(
            LocalDate date, Long topCategoryId, Long categoryId, Long lowCategoryId) {
        
        Map<String, Object> result = new HashMap<>();
        List<DoctorAvailableTimesResponse> doctorsList = new ArrayList<>();
        
        // Generate dates list: from request date to 5 days ahead
        List<String> dates = new ArrayList<>();
        for (int i = 0; i < 5; i++) {
            LocalDate currentDate = date.plusDays(i);
            dates.add(currentDate.toString());
        }
        result.put("dates", dates);
        
        // Find doctors by categories
        String topCatStr = topCategoryId != null ? String.valueOf(topCategoryId) : null;
        String catStr = categoryId != null ? String.valueOf(categoryId) : null;
        String lowCatStr = lowCategoryId != null ? String.valueOf(lowCategoryId) : null;
        
        List<String> doctorIds = doctorServicesRepository.findDistinctUserIdsByCategories(
            topCatStr, catStr, lowCatStr);
        
        // Get available times for each doctor
        for (String doctorId : doctorIds) {
            List<String> availableTimes = getAvailableTimeSlots(doctorId, date);
            
            // Get doctor name
            Optional<User> userOpt = userRepository.findById(doctorId);
            String doctorName = userOpt.map(u -> 
                (u.getFirstname() + " " + u.getLastname()).trim()).orElse("Unknown Doctor");
            
            if (!availableTimes.isEmpty()) {
                doctorsList.add(new DoctorAvailableTimesResponse(doctorId, doctorName, availableTimes));
            }
        }
        
        // Format date as string key
        String dateKey = date.toString();
        result.put(dateKey, doctorsList);
        
        return result;
    }
}

