package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import uz.education.entity.Booking;
import uz.education.entity.User;
import uz.education.repository.BookingRepository;
import uz.education.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;
import java.util.Optional;

@Service
@ConditionalOnProperty(name = "telegram.bot.enabled", havingValue = "true", matchIfMissing = true)
public class BookingSurveySchedulerService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TelegramBotService telegramBotService;

    @Scheduled(cron = "0 0 * * * ?")
    public void sendSurveyMessages() {
        try {
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime threshold = now.minusHours(1);
            Date insTo = new Date();
            Date insFrom = new Date(insTo.getTime() - 24L * 60L * 60L * 1000L);

            List<Booking> bookings = bookingRepository.findSurveyBookings(threshold, insFrom, insTo);
            if (bookings.isEmpty()) {
                return;
            }

            int sentCount = 0;
            for (Booking booking : bookings) {
                try {
                    if (booking.getPatientId() == null || booking.getPatientId().isBlank()) {
                        continue;
                    }

                    Optional<User> patientOpt = userRepository.findById(booking.getPatientId());
                    if (patientOpt.isEmpty()) {
                        continue;
                    }

                    User patient = patientOpt.get();
                    String chatId = patient.getTelegramId();
                    if (chatId == null || chatId.isBlank()) {
                        continue;
                    }

                    boolean sent = telegramBotService.sendSurveyMessage(chatId, booking.getId());
                    if (sent) {
                        booking.setSurveySent(1);
                        bookingRepository.save(booking);
                        sentCount++;
                    }
                } catch (Exception perBookingEx) {
                    System.err.println("BookingSurveySchedulerService: error on booking " + booking.getId() + ": "
                            + perBookingEx.getMessage());
                }
            }

            if (sentCount > 0) {
                System.out.println("BookingSurveySchedulerService: sent " + sentCount + " survey messages.");
            }
        } catch (Exception e) {
            System.err.println("BookingSurveySchedulerService failed: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
