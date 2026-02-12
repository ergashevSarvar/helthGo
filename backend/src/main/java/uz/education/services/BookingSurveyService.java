package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.repository.BookingSurveyRepository;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BookingSurveyService {

    @Autowired
    private BookingSurveyRepository bookingSurveyRepository;

    public List<Map<String, Object>> getAcceptedSurveyComments() {
        List<Object[]> rows = bookingSurveyRepository.findAcceptedSurveyCommentsWithBookingInfo();
        List<Map<String, Object>> result = new ArrayList<>();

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
            result.add(item);
        }

        return result;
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
