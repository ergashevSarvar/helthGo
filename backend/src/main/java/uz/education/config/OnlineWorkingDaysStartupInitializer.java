package uz.education.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import uz.education.services.DoctorOnlineWorkingDayService;
import uz.education.services.OnlineWorkingDayService;

@Component
@RequiredArgsConstructor
public class OnlineWorkingDaysStartupInitializer {

    private final OnlineWorkingDayService onlineWorkingDayService;
    private final DoctorOnlineWorkingDayService doctorOnlineWorkingDayService;

    @EventListener(ApplicationReadyEvent.class)
    public void initializeOnlineWorkingDays() {
        // Global weekdays: default enabled (working day)
        onlineWorkingDayService.ensureDefaultsOnStartup();

        // Per-doctor weekdays: default disabled (not working online day)
        doctorOnlineWorkingDayService.ensureDefaultsOnStartup();
    }
}
