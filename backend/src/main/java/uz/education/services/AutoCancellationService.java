package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.entity.Booking;
import uz.education.entity.BookingServiceItem;
import uz.education.repository.BookingRepository;
import uz.education.repository.BookingServiceItemRepository;

import java.util.Calendar;
import java.util.Date;
import java.util.List;

@Service
public class AutoCancellationService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingServiceItemRepository bookingServiceItemRepository;

    /**
     * Har 7 daqiqada ishlaydi.
     * Bugungi sanada tushgan (insTime >= bugun 00:00),
     * 30 daqiqa davomida to'lanmagan (insTime <= hozir - 30 min),
     * book_type=TG va status_payment=0 bo'lgan xizmatlarni o'chiradi.
     */
    @Scheduled(fixedRate = 7 * 60 * 1000) // 7 minutes
    @Transactional
    public void autoCancelBookings() {
        try {
            Date now = new Date();

            // Calculate today's start (00:00:00)
            Calendar cal = Calendar.getInstance();
            cal.setTime(now);
            cal.set(Calendar.HOUR_OF_DAY, 0);
            cal.set(Calendar.MINUTE, 0);
            cal.set(Calendar.SECOND, 0);
            cal.set(Calendar.MILLISECOND, 0);
            Date startOfDay = cal.getTime();

            // Calculate threshold (Now - 30 minutes)
            Date threshold = new Date(now.getTime() - 30 * 60 * 1000);

            List<Booking> expiredBookings = bookingRepository.findExpiredTelegramBookings(startOfDay, threshold);

            if (!expiredBookings.isEmpty()) {
                System.out.println(
                        "AutoCancellationService: Found " + expiredBookings.size() + " expired bookings to cancel.");

                for (Booking booking : expiredBookings) {
                    booking.setIsDeleted(1);
                    booking.setDescription("30 daqiqa davomida to'lov qilinmaganligi sababli o'chirildi");
                    bookingRepository.save(booking);

                    // Cancel items associated with this booking
                    List<BookingServiceItem> items = bookingServiceItemRepository.findByBookingId(booking.getId());
                    if (items != null && !items.isEmpty()) {
                        for (BookingServiceItem item : items) {
                            item.setIsDeleted(1);
                        }
                        bookingServiceItemRepository.saveAll(items);
                    }

                    System.out.println(
                            "AutoCancellationService: Cancelled booking " + booking.getId() + " and its items.");
                }
            }
        } catch (Exception e) {
            System.err.println("Error in AutoCancellationService: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
