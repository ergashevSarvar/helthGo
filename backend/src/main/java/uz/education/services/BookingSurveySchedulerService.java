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
            // Survey should be sent 1 hour after start_time
            // We check bookings where start_time <= now - 1h
            LocalDateTime startThreshold = now.minusHours(1);

            // Look back 48 hours to catch any missed surveys (e.g. if system was down)
            LocalDateTime startFrom = now.minusHours(48);

            List<Booking> bookings = bookingRepository.findSurveyBookings(startFrom, startThreshold);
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
