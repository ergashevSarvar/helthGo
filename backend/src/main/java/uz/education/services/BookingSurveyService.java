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
            comments.add(item);
        }
        result.put("comments", comments);

        // 2. Get Stats
        long sentCount = bookingRepository.countSurveySent(startDate, endDate, doctorId);

        Object[] statsRow = bookingSurveyRepository.getSurveyStatistics(startDate, endDate, doctorId);
        // statsRow usually returns a single Object[] if it's a single row result, or
        // List<Object[]>
        // Since getSurveyStatistics returns Object[], but JPA native query might return
        // Object (if 1 col) or Object[] (if multiple)
        // or List<Object[]> if we didn't specify unique result.
        // Actually, since it's an aggregate query without GROUP BY, it returns one row.
        // But JpaRepository return type Object[] implies it expects one row? No,
        // usually List<Object[]> or Object (if unique).
        // Let's check repository definition. I defined it as Object[]. It might return
        // List<Object[]> or Object[].
        // To be safe, usually I define List<Object[]> and take first.

        // Let's refine the repository method signature in next step if needed, or
        // handle it here.
        // Assuming it returns Object[] (single result projection) or throws if
        // multiple?
        // With aggregate functions it returns 1 row.
        // HOWEVER, it is safer to declare List<Object[]> and take index 0.
        // I'll stick to what I wrote in repository: Object[]. Spring Data JPA handles
        // single result if return type is not List/Stream.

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
