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
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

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

    /** 3 soat oldin eslatma: maksimal daqiqa (190 ≈ 3 soat) */
    private static final int MINUTES_3H_MAX = 190;

    /** 1 soat oldin eslatma: maksimal daqiqa (70 ≈ 1 soat) */
    private static final int MINUTES_1H_MAX = 70;

    /**
     * Har 5 daqiqada: status_payment=1 bo'lgan bronlar uchun patient
     * (user_type=patient) ga
     * start_time dan 3 soat oldin bitta, 1 soat oldin bitta Telegram xabar
     * yuboriladi.
     * alarm3=1 / alarm1=1 qilib qo'yiladi, qayta xabar yuborilmaydi.
     */
    @Scheduled(cron = "0 */3 * * * ?") // Har 5 daqiqada
    public void checkAndSendReminders() {
        try {
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime endWindow = now.plusHours(4);
            List<Booking> upcomingBookings = bookingRepository.findPaidBookingsByStartTimeRange(now, endWindow);

            int sent3h = 0;
            int sent1h = 0;
            for (Booking booking : upcomingBookings) {
                if (booking.getStartTime() == null || !booking.getStartTime().isAfter(now)) {
                    continue;
                }
                long minutesUntil = ChronoUnit.MINUTES.between(now, booking.getStartTime());

                // 1) 1 soat qolganda: (yoki undan kamroq) bir marta xabar
                if (minutesUntil <= MINUTES_1H_MAX && (booking.getAlarm1() == null || booking.getAlarm1() != 1)) {
                    if (sendReminder(booking, 1)) {
                        booking.setAlarm1(1);
                        booking.setAlarm3(1); // 1 soatlik xabar ketgan bo'lsa, 3 soatlikka xojat qolmaydi
                        bookingRepository.save(booking);
                        sent1h++;
                    }
                }
                // 2) 3 soat qolganda: bir marta xabar
                else if (minutesUntil <= MINUTES_3H_MAX && (booking.getAlarm3() == null || booking.getAlarm3() != 1)) {
                    if (sendReminder(booking, 3)) {
                        booking.setAlarm3(1);
                        bookingRepository.save(booking);
                        sent3h++;
                    }
                }
            }
            if (sent3h > 0 || sent1h > 0) {
                System.out.println("BookingReminderService: sent 3h=" + sent3h + ", 1h=" + sent1h + " at " + now);
            }
        } catch (Exception e) {
            System.err.println("Error in BookingReminderService: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Send reminder to patient (user_type=patient). hoursBefore = 3 yoki 1.
     * 
     * @return true agar xabar yuborilgan bo'lsa
     */
    private boolean sendReminder(Booking booking, int hoursBefore) {
        try {
            String patientId = booking.getPatientId();
            if (patientId == null || patientId.isEmpty()) {
                return false;
            }
            Optional<User> patientOpt = userRepository.findById(patientId);
            if (patientOpt.isEmpty() || patientOpt.get().getTelegramId() == null ||
                    patientOpt.get().getTelegramId().isEmpty()) {
                return false;
            }
            User patient = patientOpt.get();
            String userType = patient.getUserType();
            if (userType == null || !userType.equalsIgnoreCase("patient")) {
                return false;
            }
            String chatId = patient.getTelegramId();
            if (chatId == null || chatId.isEmpty()) {
                return false;
            }
            String lang = (patient.getLang() != null && !patient.getLang().isEmpty()) ? patient.getLang() : "uz";

            String doctorName = "Noma'lum";
            String doctorRoom = null;
            String doctorId = booking.getDoctorId();
            if (doctorId != null && !doctorId.isEmpty()) {
                Optional<User> doctorOpt = userRepository.findById(doctorId);
                if (doctorOpt.isPresent()) {
                    User doctor = doctorOpt.get();
                    doctorName = buildFullName(doctor.getLastname(), doctor.getFirstname(), doctor.getMiddlename());
                    if (doctor.getRoom() != null) {
                        doctorRoom = String.valueOf(doctor.getRoom());
                    }
                }
            }
            String patientName = buildFullName(patient.getLastname(), patient.getFirstname(), patient.getMiddlename());

            String serviceName = "Noma'lum xizmat";
            Long lowCategoryId = booking.getLowCategoryId();
            if (lowCategoryId != null) {
                Optional<LowCategory> lowCategoryOpt = lowCategoryRepository.findById(lowCategoryId);
                if (lowCategoryOpt.isPresent()) {
                    LowCategory lowCategory = lowCategoryOpt.get();
                    String nameRu = lowCategory.getNameRu();
                    String nameUz = lowCategory.getNameUz();
                    serviceName = lang.equals("ru")
                            ? ((nameRu != null && !nameRu.isEmpty()) ? nameRu
                                    : (nameUz != null ? nameUz : "Noma'lum xizmat"))
                            : ((nameUz != null && !nameUz.isEmpty()) ? nameUz
                                    : (nameRu != null ? nameRu : "Noma'lum xizmat"));
                    String categoryIdStr = lowCategory.getCategoryId();
                    if (categoryIdStr != null && !categoryIdStr.isEmpty()) {
                        try {
                            Long categoryId = Long.parseLong(categoryIdStr);
                            Optional<Category> categoryOpt = categoryRepository.findById(categoryId);
                            if (categoryOpt.isPresent()) {
                                Category category = categoryOpt.get();
                                String catNameRu = category.getNameRu();
                                String catNameUz = category.getNameUz();
                                String categoryName = lang.equals("ru")
                                        ? ((catNameRu != null && !catNameRu.isEmpty()) ? catNameRu
                                                : (catNameUz != null ? catNameUz : ""))
                                        : ((catNameUz != null && !catNameUz.isEmpty()) ? catNameUz
                                                : (catNameRu != null ? catNameRu : ""));
                                if (!categoryName.isEmpty()) {
                                    serviceName = categoryName + " - " + serviceName;
                                }
                            }
                        } catch (NumberFormatException ignored) {
                        }
                    }
                }
            }

            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd.MM.yyyy  HH:mm");
            String startTimeStr = booking.getStartTime() != null ? booking.getStartTime().format(formatter)
                    : "Noma'lum";
            String message = buildReminderMessage(lang, patientName, doctorName, doctorRoom, serviceName, startTimeStr,
                    hoursBefore);
            telegramBotService.sendReminderMessage(chatId, message);
            System.out.println("Reminder (" + hoursBefore + "h) sent to patient " + patientName + " for booking at "
                    + startTimeStr);
            return true;
        } catch (Exception e) {
            System.err.println("Error sending reminder for booking " + booking.getId() + ": " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Build reminder message. hoursBefore = 3 yoki 1 (qolgan vaqt matni uchun).
     */
    private String buildReminderMessage(String lang, String patientName, String doctorName,
            String doctorRoom, String serviceName, String startTimeStr, int hoursBefore) {
        String doctorRoomText = "";
        if (doctorRoom != null && !doctorRoom.isEmpty()) {
            doctorRoomText = "\n🏠 <b>Xona:</b> " + doctorRoom + "-Xona";
        }
        String hoursLeftUz = hoursBefore == 3 ? " (3 soatdan kam vaqt qoldi)" : " (1 soatdan kam vaqt qoldi)";
        String hoursLeftRu = hoursBefore == 3 ? " (осталось менее 3 часов)" : " (осталось менее 1 часа)";

        if (lang.equals("ru")) {
            String roomTextRu = "";
            if (doctorRoom != null && !doctorRoom.isEmpty()) {
                roomTextRu = "\n🏠 <b>Кабинет:</b> " + doctorRoom;
            }
            return "📍 <b>НАПОМИНАНИЕ!</b>" + hoursLeftRu + "\n" +
                    "👤 <b>Пациент:</b> " + patientName + "\n" +
                    "👤 <b>Доктор:</b> " + doctorName + roomTextRu + "\n" +
                    "   <b>Услуга:</b> " + serviceName + "\n" +
                    " <b>Время начала:</b> " + startTimeStr + "\n\n" +
                    "Просим вас не опаздывать на прием к врачу!";
        } else {
            return "📍 <b>ESLATMA!</b>" + hoursLeftUz + "\n" +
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
            if (name.length() > 0)
                name.append(" ");
            name.append(firstname.trim());
        }
        if (middlename != null && !middlename.trim().isEmpty()) {
            if (name.length() > 0)
                name.append(" ");
            name.append(middlename.trim());
        }
        return name.length() > 0 ? name.toString() : "Noma'lum";
    }
}
