package uz.education.component;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import uz.education.services.BookingService;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Component
public class PriceDistributionFixer implements CommandLineRunner {

    private final BookingService bookingService;

    @Autowired
    public PriceDistributionFixer(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @Override
    public void run(String... args) throws Exception {
        ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();
        scheduler.schedule(() -> {
            try {
                System.out.println("Running automatic price distribution fix...");
                String result = bookingService.fixPriceDistributionForToday();
                System.out.println("Automatic price fix result: " + result);
            } catch (Exception e) {
                System.err.println("Error running automatic price fix: " + e.getMessage());
                e.printStackTrace();
            } finally {
                scheduler.shutdown();
            }
        }, 10, TimeUnit.SECONDS);
    }
}
