package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.telegram.telegrambots.meta.api.methods.BotApiMethod;
import org.telegram.telegrambots.meta.api.objects.Update;
import uz.education.services.TelegramBotService;

@RestController
@RequestMapping("/api/telegram")
@RequiredArgsConstructor
public class TelegramController {

    private final TelegramBotService telegramBotService;

    @PostMapping("/webhook")
    public BotApiMethod<?> webhook(@RequestBody Update update) {
        return telegramBotService.onWebhookUpdateReceived(update);
    }
}
