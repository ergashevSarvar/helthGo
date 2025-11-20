package uz.education.config;

import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.ContextRefreshedEvent;
import org.springframework.context.event.EventListener;
import org.telegram.telegrambots.meta.api.methods.updates.SetWebhook;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;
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
            // Set webhook for the bot
            if (webhookUrl == null || webhookUrl.isEmpty()) {
                System.err.println("WARNING: Webhook URL is not configured. Please set telegram.bot.webhook-url in application.yml");
                return;
            }
            
            // Clean webhook URL - remove trailing slashes and ensure it's correct
            String cleanWebhookUrl = webhookUrl.trim();
            if (cleanWebhookUrl.endsWith("/")) {
                cleanWebhookUrl = cleanWebhookUrl.substring(0, cleanWebhookUrl.length() - 1);
            }
            
            System.out.println("Setting webhook URL to: " + cleanWebhookUrl);
            
            SetWebhook setWebhook = new SetWebhook();
            setWebhook.setUrl(cleanWebhookUrl);
            setWebhook.setDropPendingUpdates(true); // Drop pending updates when setting webhook
            
            telegramBotService.setWebhook(setWebhook);
            System.out.println("Telegram bot webhook set successfully to: " + cleanWebhookUrl);
            
            // Verify webhook was set correctly
            try {
                var webhookInfo = telegramBotService.getWebhookInfo();
                System.out.println("Webhook info: " + webhookInfo.getUrl());
                if (!cleanWebhookUrl.equals(webhookInfo.getUrl())) {
                    System.err.println("WARNING: Webhook URL mismatch! Expected: " + cleanWebhookUrl + ", Got: " + webhookInfo.getUrl());
                }
            } catch (Exception e) {
                System.err.println("Failed to verify webhook: " + e.getMessage());
            }
        } catch (TelegramApiException e) {
            System.err.println("Failed to set Telegram bot webhook: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
