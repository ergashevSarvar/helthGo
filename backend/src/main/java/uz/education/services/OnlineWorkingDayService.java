package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.OnlineWorkingDayResponse;
import uz.education.entity.OnlineWorkingDay;
import uz.education.repository.OnlineWorkingDayRepository;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class OnlineWorkingDayService {

    @Autowired
    private OnlineWorkingDayRepository onlineWorkingDayRepository;

    private static final List<String> DAYS = List.of(
            "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"
    );

    private static final Map<String, Integer> DAY_ORDER = createDayOrderMap();

    @Transactional(readOnly = true)
    public List<OnlineWorkingDayResponse> getAllDays() {
        List<OnlineWorkingDay> rows = onlineWorkingDayRepository.findAllActiveOrdered();
        if (rows.isEmpty()) {
            rows = initializeDefaults();
        }

        return rows.stream()
                .sorted(java.util.Comparator.comparingInt(o -> o.getDayOrder() == null ? 999 : o.getDayOrder()))
                .map(OnlineWorkingDayResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public OnlineWorkingDayResponse updateDayStatus(String dayOfWeek, Integer enabled) {
        String day = normalizeDay(dayOfWeek);
        int safeEnabled = enabled != null && enabled > 0 ? 1 : 0;

        OnlineWorkingDay entity = onlineWorkingDayRepository.findByDayOfWeek(day)
                .orElseGet(() -> OnlineWorkingDay.builder()
                        .dayOfWeek(day)
                        .dayOrder(DAY_ORDER.get(day))
                        .enabled(1)
                        .build());

        entity.setDayOrder(DAY_ORDER.get(day));
        entity.setEnabled(safeEnabled);
        entity.setIsDeleted(0);

        OnlineWorkingDay saved = onlineWorkingDayRepository.save(entity);
        return OnlineWorkingDayResponse.fromEntity(saved);
    }

    public List<OnlineWorkingDayResponse> saveAll(Map<String, Integer> dayStatuses) {
        if (dayStatuses == null || dayStatuses.isEmpty()) {
            return getAllDays();
        }

        for (Map.Entry<String, Integer> entry : dayStatuses.entrySet()) {
            updateDayStatus(entry.getKey(), entry.getValue());
        }
        return getAllDays();
    }

    /**
     * Ensure all week day rows exist in DB.
     * Missing rows are created as enabled=1 (working day by default).
     */
    public void ensureDefaultsOnStartup() {
        initializeDefaults();
    }

    private List<OnlineWorkingDay> initializeDefaults() {
        List<OnlineWorkingDay> toSave = new ArrayList<>();
        for (String day : DAYS) {
            Optional<OnlineWorkingDay> existing = onlineWorkingDayRepository.findByDayOfWeek(day);
            if (existing.isPresent()) {
                OnlineWorkingDay item = existing.get();
                item.setDayOrder(DAY_ORDER.get(day));
                item.setIsDeleted(0);
                toSave.add(item);
            } else {
                toSave.add(OnlineWorkingDay.builder()
                        .dayOfWeek(day)
                        .dayOrder(DAY_ORDER.get(day))
                        .enabled(1)
                        .build());
            }
        }
        return onlineWorkingDayRepository.saveAll(toSave);
    }

    private String normalizeDay(String dayOfWeek) {
        if (dayOfWeek == null || dayOfWeek.trim().isEmpty()) {
            throw new RuntimeException("Day of week is required");
        }
        String normalized = dayOfWeek.trim().toLowerCase(Locale.ROOT);
        if (!DAY_ORDER.containsKey(normalized)) {
            throw new RuntimeException("Invalid day: " + dayOfWeek);
        }
        return normalized;
    }

    private static Map<String, Integer> createDayOrderMap() {
        Map<String, Integer> map = new LinkedHashMap<>();
        map.put("monday", 1);
        map.put("tuesday", 2);
        map.put("wednesday", 3);
        map.put("thursday", 4);
        map.put("friday", 5);
        map.put("saturday", 6);
        map.put("sunday", 7);
        return map;
    }
}
