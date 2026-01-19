package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import uz.education.entity.Booking;
import uz.education.entity.User;
import uz.education.entity.LowCategory;
import uz.education.entity.Category;
import uz.education.repository.BookingRepository;
import uz.education.repository.UserRepository;
import uz.education.repository.LowCategoryRepository;
import uz.education.repository.CategoryRepository;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.HashSet;

@Service
@ConditionalOnProperty(name = "telegram.bot.enabled", havingValue = "true", matchIfMissing = true)
public class BookingReminderService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LowCategoryRepository lowCategoryRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private TelegramBotService telegramBotService;

    // Track sent reminders to avoid duplicates (bookingId + reminderHour)
    private final Set<String> sentReminders = new HashSet<>();

    // Reminder hours: 24, 12, 3, 1 hours before appointment
    private static final int[] REMINDER_HOURS = {24, 12, 3, 1};

    /**
     * Scheduled task that runs every 5 minutes
     * Checks for bookings that need reminder notifications
     */
    @Scheduled(fixedRate = 300000) // 5 minutes = 300000 milliseconds
    public void checkAndSendReminders() {
        try {
            System.out.println("BookingReminderService: Checking for reminders at " + LocalDateTime.now());
            
            LocalDateTime now = LocalDateTime.now();
            
            // Check each reminder time (24h, 12h, 3h, 1h)
            for (int hours : REMINDER_HOURS) {
                // Calculate time window: from (hours - 5 minutes) to (hours + 5 minutes)
                // This accounts for the 5-minute check interval and 10-minute rounding tolerance
                LocalDateTime targetTime = now.plusHours(hours);
                LocalDateTime windowStart = targetTime.minusMinutes(5);
                LocalDateTime windowEnd = targetTime.plusMinutes(5);
                
                // Find paid bookings in this time window
                List<Booking> bookings = bookingRepository.findPaidBookingsByStartTimeRange(windowStart, windowEnd);
                
                for (Booking booking : bookings) {
                    // Calculate exact time difference
                    long minutesUntilStart = java.time.Duration.between(now, booking.getStartTime()).toMinutes();
                    
                    // Round to nearest hour (with 10-minute tolerance)
                    int roundedHours = (int) Math.round(minutesUntilStart / 60.0);
                    
                    // Check if this reminder should be sent for this hour
                    if (roundedHours == hours || 
                        (roundedHours >= hours - 1 && roundedHours <= hours + 1 && 
                         Math.abs(minutesUntilStart - (hours * 60)) <= 10)) {
                        
                        // Create unique key for this reminder
                        String reminderKey = booking.getId() + "_" + hours + "h";
                        
                        // Check if we already sent this reminder
                        if (!sentReminders.contains(reminderKey)) {
                            sendReminder(booking, hours, minutesUntilStart);
                            sentReminders.add(reminderKey);
                            
                            // Clean up old reminders (older than 25 hours to keep memory usage low)
                            if (sentReminders.size() > 1000) {
                                sentReminders.clear();
                            }
                        }
                    }
                }
            }
            
        } catch (Exception e) {
            System.err.println("Error in BookingReminderService: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Send reminder message to patient
     */
    private void sendReminder(Booking booking, int reminderHours, long minutesUntilStart) {
        try {
            // Get patient
            Optional<User> patientOpt = userRepository.findById(booking.getPatientId());
            if (patientOpt.isEmpty() || patientOpt.get().getTelegramId() == null || 
                patientOpt.get().getTelegramId().isEmpty()) {
                System.out.println("Patient not found or has no telegram_id for booking: " + booking.getId());
                return;
            }
            
            User patient = patientOpt.get();
            String chatId = patient.getTelegramId();
            if (chatId == null || chatId.isEmpty()) {
                return;
            }
            String lang = patient.getLang() != null && !patient.getLang().isEmpty() ? patient.getLang() : "uz";
            
            // Get doctor
            String doctorName = "Noma'lum";
            Optional<User> doctorOpt = userRepository.findById(booking.getDoctorId());
            if (doctorOpt.isPresent()) {
                User doctor = doctorOpt.get();
                doctorName = buildFullName(doctor.getLastname(), doctor.getFirstname(), doctor.getMiddlename());
            }
            
            // Get patient name
            String patientName = buildFullName(patient.getLastname(), patient.getFirstname(), patient.getMiddlename());
            
            // Get service name (LowCategory)
            String serviceName = "Noma'lum xizmat";
            if (booking.getLowCategoryId() == null) {
                return;
            }
            Optional<LowCategory> lowCategoryOpt = lowCategoryRepository.findById(booking.getLowCategoryId());
            if (lowCategoryOpt.isPresent()) {
                LowCategory lowCategory = lowCategoryOpt.get();
                serviceName = lang.equals("ru") ? 
                    (lowCategory.getNameRu() != null && !lowCategory.getNameRu().isEmpty() ? 
                     lowCategory.getNameRu() : lowCategory.getNameUz()) :
                    (lowCategory.getNameUz() != null && !lowCategory.getNameUz().isEmpty() ? 
                     lowCategory.getNameUz() : lowCategory.getNameRu());
                
                // Try to get Category name for more details
                if (lowCategory.getCategoryId() != null && !lowCategory.getCategoryId().isEmpty()) {
                    try {
                        Long categoryId = Long.parseLong(lowCategory.getCategoryId());
                        Optional<Category> categoryOpt = categoryRepository.findById(categoryId);
                        if (categoryOpt.isPresent()) {
                            Category category = categoryOpt.get();
                            String categoryName = lang.equals("ru") ? 
                                (category.getNameRu() != null && !category.getNameRu().isEmpty() ? 
                                 category.getNameRu() : category.getNameUz()) :
                                (category.getNameUz() != null && !category.getNameUz().isEmpty() ? 
                                 category.getNameUz() : category.getNameRu());
                            serviceName = categoryName + " - " + serviceName;
                        }
                    } catch (NumberFormatException e) {
                        // Ignore if categoryId is not a valid number
                    }
                }
            }
            
            // Format start time
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd.MM.yyyy  HH:mm");
            String startTimeStr = booking.getStartTime() != null ? 
                booking.getStartTime().format(formatter) : "Noma'lum";
            
            // Build message
            String message = buildReminderMessage(lang, patientName, doctorName, serviceName, startTimeStr, reminderHours);
            
            // Send message
            telegramBotService.sendReminderMessage(chatId, message);
            
            System.out.println("Reminder sent to patient " + patientName + " for booking at " + startTimeStr);
            
        } catch (Exception e) {
            System.err.println("Error sending reminder for booking " + booking.getId() + ": " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Build reminder message in requested format
     */
    private String buildReminderMessage(String lang, String patientName, String doctorName, 
                                       String serviceName, String startTimeStr, int reminderHours) {
        String timeText = getTimeText(lang, reminderHours);
        
        if (lang.equals("ru")) {
            return "📍 <b>НАПОМИНАНИЕ!</b>\n" +
                   "👤 <b>Пациент:</b> " + patientName + "\n" +
                   "👤 <b>Доктор:</b> " + doctorName + "\n" +
                   "   <b>Услуга:</b> " + serviceName + "\n" +
                   " <b>Время начала:</b> " + startTimeStr + "\n\n" +
                   "Просим вас не опаздывать на прием к врачу!";
        } else {
            return "📍 <b>ESLATMA!</b>\n" +
                   "👤 <b>Bemor:</b> " + patientName + "\n" +
                   "👤 <b>Doktor:</b> " + doctorName + "\n" +
                   "   <b>Xizmat:</b> " + serviceName + "\n" +
                   " <b>boshlanish vaqti:</b> " + startTimeStr + "\n\n" +
                   "Do'ktor qabuliga kechikmasdan yetib kelishingizni so'rab qolamiz!";
        }
    }

    /**
     * Get time text for reminder (e.g., "24 soatdan keyin", "1 soatdan keyin")
     */
    private String getTimeText(String lang, int hours) {
        if (lang.equals("ru")) {
            if (hours == 24) {
                return "24 часа";
            } else if (hours == 12) {
                return "12 часов";
            } else if (hours == 3) {
                return "3 часа";
            } else {
                return "1 час";
            }
        } else {
            if (hours == 24) {
                return "24 soat";
            } else if (hours == 12) {
                return "12 soat";
            } else if (hours == 3) {
                return "3 soat";
            } else {
                return "1 soat";
            }
        }
    }

    /**
     * Build full name from parts
     */
    private String buildFullName(String lastname, String firstname, String middlename) {
        StringBuilder name = new StringBuilder();
        if (lastname != null && !lastname.trim().isEmpty()) {
            name.append(lastname.trim());
        }
        if (firstname != null && !firstname.trim().isEmpty()) {
            if (name.length() > 0) name.append(" ");
            name.append(firstname.trim());
        }
        if (middlename != null && !middlename.trim().isEmpty()) {
            if (name.length() > 0) name.append(" ");
            name.append(middlename.trim());
        }
        return name.length() > 0 ? name.toString() : "Noma'lum";
    }
}
