package uz.education.services;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.entity.Booking;
import uz.education.repository.BookingRepository;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
public class BookingStatusAlignmentService {

    private static final Logger log = LoggerFactory.getLogger(BookingStatusAlignmentService.class);
    private static final List<Integer> STATUSES_TO_FIX = Arrays.asList(0, 3, 4);
    private static final long HOURS_BEFORE = 5;

    @Autowired
    private BookingRepository bookingRepository;

    /**
     * Runs at the top of every hour and promotes stale paid bookings
     * (status in 0, 3 or 4 + payment already done + startTime older than 5h) to status=1.
     */
    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void promotePaidBookingsToCompleted() {
        LocalDateTime threshold = LocalDateTime.now().minusHours(HOURS_BEFORE);
        List<Booking> staleBookings = bookingRepository.findPaidBookingsWithStaleStatus(STATUSES_TO_FIX, threshold);

        if (staleBookings.isEmpty()) {
            return;
        }

        log.info("Promoting {} stale paid bookings to status=1", staleBookings.size());
        staleBookings.forEach(booking -> booking.setStatus(1));
        bookingRepository.saveAll(staleBookings);
    }
}
