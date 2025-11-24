package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.entity.Booking;
import uz.education.entity.DoctorType;
import uz.education.entity.Queue;
import uz.education.entity.User;
import uz.education.repository.BookingRepository;
import uz.education.repository.QueueRepository;

import java.sql.Date;
import java.time.LocalDate;
import java.util.Optional;

@Service
public class QueueService {

    @Autowired
    private QueueRepository queueRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private DoctorTypeService doctorTypeService;

    /**
     * Generate and assign queue number for a booking
     * Called when payment is completed (PerformTransaction)
     */
    @Transactional
    public Queue generateQueueNumber(String bookingId) {
        // Check if queue already exists for this booking
        if (queueRepository.existsByBookingId(bookingId)) {
            return queueRepository.findByBookingId(bookingId).orElse(null);
        }

        // Find the booking
        Optional<Booking> bookingOpt = bookingRepository.findActiveById(bookingId);
        if (bookingOpt.isEmpty()) {
            throw new RuntimeException("Booking not found: " + bookingId);
        }

        Booking booking = bookingOpt.get();

        // Find the doctor
        Optional<User> doctorOpt = userService.findByUserId(booking.getDoctorId());
        if (doctorOpt.isEmpty()) {
            throw new RuntimeException("Doctor not found for booking: " + bookingId);
        }

        User doctor = doctorOpt.get();

        // Get doctor's speciality (DoctorType ID)
        String specialityIdStr = doctor.getSpeciality();
        if (specialityIdStr == null || specialityIdStr.trim().isEmpty()) {
            throw new RuntimeException("Doctor speciality not set for doctor: " + doctor.getId());
        }

        Long specialityId;
        try {
            specialityId = Long.parseLong(specialityIdStr);
        } catch (NumberFormatException e) {
            throw new RuntimeException("Invalid speciality ID format: " + specialityIdStr);
        }

        // Find DoctorType
        Optional<DoctorType> doctorTypeOpt = doctorTypeService.getDoctorTypeById(specialityId);
        if (doctorTypeOpt.isEmpty()) {
            throw new RuntimeException("DoctorType not found for ID: " + specialityId);
        }

        DoctorType doctorType = doctorTypeOpt.get();
        String shortName = doctorType.getShortName();
        if (shortName == null || shortName.trim().isEmpty()) {
            throw new RuntimeException("DoctorType short name not set for ID: " + specialityId);
        }

        // Get current date
        LocalDate today = LocalDate.now();
        Date sqlDate = Date.valueOf(today);

        // Find the next sequence number for this doctor type today
        Integer maxSequence = queueRepository.findMaxDailySequenceByDateAndDoctorType(sqlDate, shortName)
                .orElse(0);
        Integer nextSequence = maxSequence + 1;

        // Generate queue number
        String queueNumber = shortName + "-" + nextSequence;

        // Create queue record
        Queue queue = new Queue();
        queue.setBookingId(bookingId);
        queue.setQueueNumber(queueNumber);
        queue.setQueueDate(sqlDate);
        queue.setDoctorTypeShortName(shortName);
        queue.setDailySequence(nextSequence);

        return queueRepository.save(queue);
    }

    /**
     * Get queue by booking ID
     */
    public Optional<Queue> getQueueByBookingId(String bookingId) {
        return queueRepository.findByBookingId(bookingId);
    }

    /**
     * Get all active queues for today
     */
    public java.util.List<Queue> getTodaysQueues() {
        Date today = Date.valueOf(LocalDate.now());
        return queueRepository.findActiveQueuesByDate(today);
    }

    /**
     * Get today's queues for a specific doctor type
     */
    public java.util.List<Queue> getTodaysQueuesByDoctorType(String shortName) {
        return queueRepository.findTodaysQueuesByDoctorType(shortName);
    }
}
