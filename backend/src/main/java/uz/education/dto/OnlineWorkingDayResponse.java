package uz.education.dto;

import uz.education.entity.OnlineWorkingDay;

public record OnlineWorkingDayResponse(
        String id,
        String dayOfWeek,
        Integer dayOrder,
        Integer enabled
) {
    public static OnlineWorkingDayResponse fromEntity(OnlineWorkingDay entity) {
        return new OnlineWorkingDayResponse(
                entity.getId(),
                entity.getDayOfWeek(),
                entity.getDayOrder(),
                entity.getEnabled()
        );
    }
}
