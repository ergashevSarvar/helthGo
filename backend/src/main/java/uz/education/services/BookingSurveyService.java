package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.repository.BookingSurveyRepository;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BookingSurveyService {

    @Autowired
    private BookingSurveyRepository bookingSurveyRepository;

    @Autowired
    private uz.education.repository.BookingRepository bookingRepository;

    @Autowired
    private uz.education.repository.UserRepository userRepository;

    @Autowired
    private TelegramBotService telegramBotService;

    public void sendReplyToPatient(String bookingId, String replyText) throws Exception {
        if (bookingId == null || replyText == null || replyText.trim().isEmpty()) {
            throw new Exception("Ma'lumotlar to'liq emas");
        }

        uz.education.entity.Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new Exception("Booking topilmadi"));

        uz.education.entity.User patient = userRepository.findById(booking.getPatientId())
                .orElseThrow(() -> new Exception("Bemor topilmadi"));

        if (patient.getTelegramId() == null || patient.getTelegramId().isEmpty()) {
            throw new Exception("Bemorning Telegram IDsi yo'q");
        }

        uz.education.entity.BookingSurvey survey = bookingSurveyRepository.findByBookId(bookingId)
                .orElse(null);
        String patientComment = (survey != null && survey.getDescription() != null) ? survey.getDescription()
                : "(Izoh yo'q)";

        String message = "📝 <b>Sizning izohingiz:</b>\n" +
                "<i>\"" + patientComment + "\"</i>\n\n" +
                "👨‍⚕️ <b>Ma'muriyat javobi:</b>\n" +
                replyText;

        if (survey != null) {
            survey.setResponse(replyText);
            bookingSurveyRepository.save(survey);
        }

        telegramBotService.sendReminderMessage(patient.getTelegramId(), message);
    }

    public Map<String, Object> getSurveyPageData(Date startDate, Date endDate, String doctorId) {
        Map<String, Object> result = new HashMap<>();

        // 1. Get List
        List<Object[]> rows = bookingSurveyRepository.findFilteredSurveyComments(startDate, endDate, doctorId);
        List<Map<String, Object>> comments = new ArrayList<>();
        for (Object[] row : rows) {
            Map<String, Object> item = new HashMap<>();
            item.put("surveyId", row[0]);
            item.put("bookingId", row[1]);
            item.put("accepted", row[2]);
            item.put("description", row[3] == null ? "" : row[3].toString());
            item.put("startTime", toLocalDateTime(row[4]));
            item.put("doctorFio", row[5] == null ? "" : row[5].toString().trim());
            item.put("patientFio", row[6] == null ? "" : row[6].toString().trim());
            item.put("surveyTime", toLocalDateTime(row[7]));
            item.put("response", row[8] == null ? "" : row[8].toString());
            item.put("patientPhone", row[9] == null ? "" : row[9].toString());
            comments.add(item);
        }
        result.put("comments", comments);

        // 2. Get Stats
        long sentCount = bookingRepository.countSurveySent(startDate, endDate, doctorId);

        List<Object[]> statsList = bookingSurveyRepository.getSurveyStatistics(startDate, endDate, doctorId);
        Object[] statsRow = (statsList != null && !statsList.isEmpty()) ? statsList.get(0) : null;

        long totalResponses = 0;
        long acceptedCount = 0;
        long rejectedCount = 0;

        if (statsRow != null && statsRow.length >= 3) {
            totalResponses = parseLong(statsRow[0]);
            acceptedCount = parseLong(statsRow[1]);
            rejectedCount = parseLong(statsRow[2]);
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("sent", sentCount);
        stats.put("responses", totalResponses);
        stats.put("accepted", acceptedCount);
        stats.put("rejected", rejectedCount);
        result.put("stats", stats);

        // 3. Get Doctors Filter List
        List<Object[]> docRows = bookingSurveyRepository.findDoctorsWithSurveys();
        List<Map<String, Object>> doctors = new ArrayList<>();
        for (Object[] dr : docRows) {
            Map<String, Object> d = new HashMap<>();
            d.put("id", dr[0]);
            d.put("fio", dr[1]);
            doctors.add(d);
        }
        result.put("doctors", doctors);

        return result;
    }

    private long parseLong(Object obj) {
        if (obj == null)
            return 0;
        if (obj instanceof Number)
            return ((Number) obj).longValue();
        try {
            return Long.parseLong(obj.toString());
        } catch (Exception e) {
            return 0;
        }
    }

    private LocalDateTime toLocalDateTime(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof LocalDateTime localDateTime) {
            return localDateTime;
        }
        if (value instanceof Timestamp timestamp) {
            return timestamp.toLocalDateTime();
        }
        return null;
    }
}
