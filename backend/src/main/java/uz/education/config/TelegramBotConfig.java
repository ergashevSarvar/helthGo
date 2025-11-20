package uz.education.config;

import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.ContextRefreshedEvent;
import org.springframework.context.event.EventListener;
import org.telegram.telegrambots.meta.TelegramBotsApi;
import org.telegram.telegrambots.meta.api.methods.updates.DeleteWebhook;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;
import org.telegram.telegrambots.updatesreceivers.DefaultBotSession;
import uz.education.services.TelegramBotService;

@Configuration
@ConfigurationProperties(prefix = "telegram.bot")
@ConditionalOnProperty(name = "telegram.bot.enabled", havingValue = "true", matchIfMissing = true)
@Data
public class TelegramBotConfig {
    
    private String token;
    private String username;
    private String webhookUrl;
    private String webAppUrl;
    
    @Autowired
    private TelegramBotService telegramBotService;
    
    @EventListener(ContextRefreshedEvent.class)
    public void init() {
        try {
            // First, delete any existing webhook to avoid conflicts with long polling
            try {
                DeleteWebhook deleteWebhook = new DeleteWebhook();
                deleteWebhook.setDropPendingUpdates(true); // Also drop pending updates
                telegramBotService.execute(deleteWebhook);
                System.out.println("Existing webhook cleared successfully.");
            } catch (TelegramApiException e) {
                // If webhook doesn't exist, this is fine - just log and continue
                System.out.println("No webhook to clear (or already cleared): " + e.getMessage());
            }
            
            // Small delay to ensure webhook deletion is processed
            Thread.sleep(1000);
            
            // Now register bot for long polling
            TelegramBotsApi botsApi = new TelegramBotsApi(DefaultBotSession.class);
            botsApi.registerBot(telegramBotService);
            System.out.println("Telegram bot registered successfully for long polling!");
        } catch (TelegramApiException e) {
            if (e.getMessage() != null && e.getMessage().contains("Conflict: terminated by other getUpdates request")) {
                System.err.println("WARNING: Another bot instance might be running or webhook is still active.");
                System.err.println("Please ensure:");
                System.err.println("1. Only one instance of this application is running");
                System.err.println("2. No webhook is set for this bot token");
                System.err.println("3. Bot token is correct and not revoked");
                System.err.println("Bot registration skipped to avoid conflicts.");
            } else {
                System.err.println("Failed to register Telegram bot: " + e.getMessage());
                e.printStackTrace();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            System.err.println("Thread interrupted while initializing bot");
        }
    }
}
