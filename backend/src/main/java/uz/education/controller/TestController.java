package uz.education.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = {"*"}, allowCredentials = "false")
public class TestController {
    
    @GetMapping(value = "/", produces = MediaType.TEXT_HTML_VALUE)
    public String root() {
        return """
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Hadicha Medical Center</title>
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        min-height: 100vh;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        padding: 20px;
                    }
                    .container {
                        background: white;
                        border-radius: 20px;
                        padding: 60px 40px;
                        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                        text-align: center;
                        max-width: 600px;
                        width: 100%;
                    }
                    h1 {
                        color: #667eea;
                        font-size: 2.5em;
                        margin-bottom: 20px;
                        font-weight: 700;
                    }
                    .status {
                        color: #10b981;
                        font-size: 1.3em;
                        margin-top: 20px;
                        font-weight: 600;
                    }
                    .icon {
                        font-size: 4em;
                        margin-bottom: 20px;
                    }
                    .info {
                        color: #6b7280;
                        margin-top: 30px;
                        font-size: 0.95em;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="icon">🏥</div>
                    <h1>Hadicha Medical Center</h1>
                    <div class="status">✓ Website is working!</div>
                    <div class="info">
                        Backend server is running successfully.<br>
                        All systems operational.
                    </div>
                </div>
            </body>
            </html>
            """;
    }
    
    @GetMapping("/api/test")
    public String test() {
        return "Backend is working!";
    }
}

