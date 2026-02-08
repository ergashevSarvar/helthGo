package uz.education.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Arrays;
import java.util.List;

public class DateUtils {

    private static final DateTimeFormatter TARGET_FORMAT = DateTimeFormatter.ofPattern("dd.MM.yyyy");

    // List of date formats to try
    private static final List<DateTimeFormatter> FORMATTERS = Arrays.asList(
            DateTimeFormatter.ofPattern("yyyy-MM-dd"), // e.g. 1991-06-02
            DateTimeFormatter.ofPattern("dd/MM/yyyy"), // e.g. 20/07/2002
            DateTimeFormatter.ofPattern("dd.MM.yyyy"), // e.g. 05.05.1999 (already correct but we parse to validate)
            DateTimeFormatter.ofPattern("dd-MM-yyyy"), // e.g. 15-02-1997
            // Add fallback for M/d/yyyy or similar if needed, but these seem to cover the
            // image
            DateTimeFormatter.ofPattern("M/d/yyyy"),
            DateTimeFormatter.ofPattern("d/M/yyyy"),
            DateTimeFormatter.ofPattern("d.M.yyyy"),
            DateTimeFormatter.ofPattern("yyyy/MM/dd"));

    /**
     * Tries to parse the date string using multiple formats and formats it to
     * dd.MM.yyyy.
     * If parsing fails for all formats, returns the original string.
     * Returns null or empty string if input is null or empty.
     */
    public static String normalizeDate(String dateStr) {
        if (dateStr == null || dateStr.trim().isEmpty()) {
            return dateStr;
        }

        String trimmed = dateStr.trim();

        // Try each formatter
        for (DateTimeFormatter formatter : FORMATTERS) {
            try {
                LocalDate date = LocalDate.parse(trimmed, formatter);
                return date.format(TARGET_FORMAT);
            } catch (DateTimeParseException e) {
                // Continue to next formatter
            }
        }

        // If all fail, return original
        return dateStr;
    }
}
