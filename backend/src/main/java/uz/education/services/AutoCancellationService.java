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

    @Autowired
    private uz.education.services.TelegramBotService telegramBotService;

    @Autowired
    private uz.education.repository.CategoryRepository categoryRepository;

    @Autowired
    private uz.education.repository.LowCategoryRepository lowCategoryRepository;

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

                    // Send Telegram notification to patient
                    sendCancellationNotification(booking);

                    System.out.println(
                            "AutoCancellationService: Cancelled booking " + booking.getId() + " and its items.");
                }
            }
        } catch (Exception e) {
            System.err.println("Error in AutoCancellationService: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void sendCancellationNotification(Booking booking) {
        try {
            if (booking.getPatient() != null && booking.getPatient().getTelegramId() != null
                    && !booking.getPatient().getTelegramId().isEmpty()) {

                String patientName = booking.getPatient().getLastname() + " " + booking.getPatient().getFirstname()
                        + " " + booking.getPatient().getMiddlename();
                String doctorName = booking.getDoctor() != null
                        ? booking.getDoctor().getLastname() + " " + booking.getDoctor().getFirstname()
                        : "Noma'lum";

                // Get service name
                String serviceName = "Noma'lum";
                String categoryName = "";
                String lowCategoryName = "";

                if (booking.getCategoryId() != null) {
                    categoryName = categoryRepository.findById(booking.getCategoryId())
                            .map(c -> c.getNameUz() != null ? c.getNameUz() : c.getNameRu())
                            .orElse("");
                }

                if (booking.getLowCategoryId() != null) {
                    lowCategoryName = lowCategoryRepository.findById(booking.getLowCategoryId())
                            .map(lc -> lc.getNameUz() != null ? lc.getNameUz() : lc.getNameRu())
                            .orElse("");
                }

                if (!categoryName.isEmpty() && !lowCategoryName.isEmpty()) {
                    serviceName = categoryName + " - " + lowCategoryName;
                } else if (!categoryName.isEmpty()) {
                    serviceName = categoryName;
                } else if (!lowCategoryName.isEmpty()) {
                    serviceName = lowCategoryName;
                }

                // Format date
                String startTime = "";
                if (booking.getStartTime() != null) {
                    java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter
                            .ofPattern("dd.MM.yyyy HH:mm");
                    startTime = booking.getStartTime().format(formatter);
                }

                String message = String.format(
                        "⚠️ OGOHLANTIRISH!\n" +
                                "👤 Bemor: %s\n" +
                                "👨‍⚕️ Doktor: %s\n" +
                                "🏥 Xizmat: %s\n" +
                                "⏰ boshlanish vaqti: %s\n\n" +
                                "❗30 daqiqa davomida to'lov amalga oshirilmaganligi sababli ushbu xizmat bekor qilindi. Iltimos navbat band qilinishi uchun to'lov qilinganligiga ishonch hosil qiling!",
                        patientName.trim(), doctorName, serviceName, startTime);

                telegramBotService.sendReminderMessage(booking.getPatient().getTelegramId(), message);
            }
        } catch (Exception e) {
            System.err.println(
                    "Error sending cancellation notification for booking " + booking.getId() + ": " + e.getMessage());
            e.printStackTrace();
        }
    }
}
