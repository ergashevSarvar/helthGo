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

    // Track sent reminders for today (bookingId + date) to avoid duplicates
    private final Set<String> sentRemindersToday = new HashSet<>();

    /**
     * Scheduled task that runs every 2 hours at even hours (02:00, 04:00, 06:00, 08:00, etc.)
     * Sends reminders to all patients who have appointments today
     */
    @Scheduled(cron = "0 0 0/2 * * ?") // Every 2 hours at minute 0 (00:00, 02:00, 04:00, etc.)
    public void checkAndSendReminders() {
        try {
            LocalDateTime now = LocalDateTime.now();
            System.out.println("BookingReminderService: Checking for today's reminders at " + now);
            
            // Get today's date boundaries (start of day and end of day)
            LocalDateTime todayStart = now.toLocalDate().atStartOfDay();
            LocalDateTime todayEnd = todayStart.plusDays(1).minusSeconds(1);
            
            // Get all paid bookings for today that haven't started yet (start_time > now)
            List<Booking> todayBookings = bookingRepository.findPaidBookingsByStartTimeRange(todayStart, todayEnd);
            
            System.out.println("Found " + todayBookings.size() + " paid bookings for today");
            
            // Clear yesterday's reminders if it's a new day
            String todayDate = now.toLocalDate().toString();
            
            // Filter bookings that are in the future (start_time > now)
            int remindersSent = 0;
            for (Booking booking : todayBookings) {
                if (booking.getStartTime() == null) {
                    continue;
                }
                
                // Only send reminder if appointment hasn't started yet
                if (booking.getStartTime().isAfter(now)) {
                    // Create unique key for today's reminder (bookingId + date)
                    String reminderKey = booking.getId() + "_" + todayDate;
                    
                    // Check if we already sent reminder for this booking today
                    if (!sentRemindersToday.contains(reminderKey)) {
                        System.out.println("Sending reminder for booking " + booking.getId() + 
                                         " (start_time: " + booking.getStartTime() + ")");
                        sendReminder(booking);
                        sentRemindersToday.add(reminderKey);
                        remindersSent++;
                    }
                }
            }
            
            // Clean up old reminders (keep only today's)
            sentRemindersToday.removeIf(key -> !key.endsWith("_" + todayDate));
            
            System.out.println("Sent " + remindersSent + " reminders for today");
            
        } catch (Exception e) {
            System.err.println("Error in BookingReminderService: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Send reminder message to patient
     */
    private void sendReminder(Booking booking) {
        try {
            // Get patient
            String patientId = booking.getPatientId();
            if (patientId == null || patientId.isEmpty()) {
                System.out.println("Patient ID is null for booking: " + booking.getId());
                return;
            }
            
            Optional<User> patientOpt = userRepository.findById(patientId);
            if (patientOpt.isEmpty() || patientOpt.get().getTelegramId() == null || 
                patientOpt.get().getTelegramId().isEmpty()) {
                System.out.println("Patient not found or has no telegram_id for booking: " + booking.getId());
                return;
            }
            
            User patient = patientOpt.get();
            
            // Check if user is a patient (user_type should be "patient" or "user")
            String userType = patient.getUserType();
            if (userType == null || (!userType.equalsIgnoreCase("patient") && !userType.equalsIgnoreCase("user"))) {
                System.out.println("User is not a patient (user_type: " + userType + ") for booking: " + booking.getId());
                return;
            }
            
            String chatId = patient.getTelegramId();
            if (chatId == null || chatId.isEmpty()) {
                return;
            }
            String lang = (patient.getLang() != null && !patient.getLang().isEmpty()) ? patient.getLang() : "uz";
            
            // Get doctor
            String doctorName = "Noma'lum";
            String doctorRoom = null;
            String doctorId = booking.getDoctorId();
            if (doctorId != null && !doctorId.isEmpty()) {
                Optional<User> doctorOpt = userRepository.findById(doctorId);
                if (doctorOpt.isPresent()) {
                    User doctor = doctorOpt.get();
                    doctorName = buildFullName(doctor.getLastname(), doctor.getFirstname(), doctor.getMiddlename());
                    // Get doctor room number
                    if (doctor.getRoom() != null) {
                        doctorRoom = String.valueOf(doctor.getRoom());
                    }
                }
            }
            
            // Get patient name
            String patientName = buildFullName(patient.getLastname(), patient.getFirstname(), patient.getMiddlename());
            
            // Get service name (LowCategory)
            String serviceName = "Noma'lum xizmat";
            if (booking.getLowCategoryId() == null) {
                return;
            }
            Long lowCategoryId = booking.getLowCategoryId();
            if (lowCategoryId == null) {
                return;
            }
            Optional<LowCategory> lowCategoryOpt = lowCategoryRepository.findById(lowCategoryId);
            if (lowCategoryOpt.isPresent()) {
                LowCategory lowCategory = lowCategoryOpt.get();
                String nameRu = lowCategory.getNameRu();
                String nameUz = lowCategory.getNameUz();
                serviceName = lang.equals("ru") ? 
                    ((nameRu != null && !nameRu.isEmpty()) ? nameRu : (nameUz != null ? nameUz : "Noma'lum xizmat")) :
                    ((nameUz != null && !nameUz.isEmpty()) ? nameUz : (nameRu != null ? nameRu : "Noma'lum xizmat"));
                
                // Try to get Category name for more details
                String categoryIdStr = lowCategory.getCategoryId();
                if (categoryIdStr != null && !categoryIdStr.isEmpty()) {
                    try {
                        Long categoryId = Long.parseLong(categoryIdStr);
                        Optional<Category> categoryOpt = categoryRepository.findById(categoryId);
                        if (categoryOpt.isPresent()) {
                            Category category = categoryOpt.get();
                            String catNameRu = category.getNameRu();
                            String catNameUz = category.getNameUz();
                            String categoryName = lang.equals("ru") ? 
                                ((catNameRu != null && !catNameRu.isEmpty()) ? catNameRu : (catNameUz != null ? catNameUz : "")) :
                                ((catNameUz != null && !catNameUz.isEmpty()) ? catNameUz : (catNameRu != null ? catNameRu : ""));
                            if (!categoryName.isEmpty()) {
                                serviceName = categoryName + " - " + serviceName;
                            }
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
            String message = buildReminderMessage(lang, patientName, doctorName, doctorRoom, serviceName, startTimeStr);
            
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
                                       String doctorRoom, String serviceName, String startTimeStr) {
        // Build doctor room text if available
        String doctorRoomText = "";
        if (doctorRoom != null && !doctorRoom.isEmpty()) {
            doctorRoomText = "\n🏠 <b>Xona:</b> " + doctorRoom + "-Xona";
        }
        
        if (lang.equals("ru")) {
            String roomTextRu = "";
            if (doctorRoom != null && !doctorRoom.isEmpty()) {
                roomTextRu = "\n🏠 <b>Кабинет:</b> " + doctorRoom;
            }
            return "📍 <b>НАПОМИНАНИЕ!</b>\n" +
                   "👤 <b>Пациент:</b> " + patientName + "\n" +
                   "👤 <b>Доктор:</b> " + doctorName + roomTextRu + "\n" +
                   "   <b>Услуга:</b> " + serviceName + "\n" +
                   " <b>Время начала:</b> " + startTimeStr + "\n\n" +
                   "Просим вас не опаздывать на прием к врачу!";
        } else {
            return "📍 <b>ESLATMA!</b>\n" +
                   "👤 <b>Bemor:</b> " + patientName + "\n" +
                   "👨‍⚕️ <b>Doktor:</b> " + doctorName + doctorRoomText + "\n" +
                   "🏥 <b>Xizmat:</b> " + serviceName + "\n" +
                   "⏰ <b>boshlanish vaqti:</b> " + startTimeStr + "\n\n" +
                   "❗ Do'ktor qabuliga kechikmasdan yetib kelishingizni so'rab qolamiz!";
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
