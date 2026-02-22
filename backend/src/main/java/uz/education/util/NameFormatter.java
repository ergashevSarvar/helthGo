package uz.education.util;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;

public class NameFormatter {

    private static final Map<String, String> LATIN_TO_CYRILLIC = new HashMap<>();
    private static final Map<String, String> LATIN_TO_CYRILLIC_UPPER = new HashMap<>();

    static {
        Map<String, String> map = new HashMap<>();
        map.put("ye", "е"); // special case
        map.put("yo", "ё");
        map.put("ch", "ч");
        map.put("sh", "ш");
        map.put("yu", "ю");
        map.put("ya", "я");

        // Handle all apostrophe variants for "o'"
        map.put("o'", "ў");
        map.put("o‘", "ў");
        map.put("o’", "ў");
        map.put("o`", "ў");
        map.put("oʼ", "ў"); // modifier letter apostrophe

        // Handle all apostrophe variants for "g'"
        map.put("g'", "ғ");
        map.put("g‘", "ғ");
        map.put("g’", "ғ");
        map.put("g`", "ғ");
        map.put("gʼ", "ғ"); // modifier letter apostrophe

        map.put("a", "а");
        map.put("b", "б");
        map.put("d", "д");
        // "e" and "E" logic is handled dynamically in transliterate() based on position
        map.put("f", "ф");
        map.put("g", "г");
        map.put("h", "ҳ");
        map.put("i", "и");
        map.put("j", "ж");
        map.put("k", "к");
        map.put("l", "л");
        map.put("m", "м");
        map.put("n", "н");
        map.put("o", "о");
        map.put("p", "п");
        map.put("q", "қ");
        map.put("r", "р");
        map.put("s", "с");
        map.put("t", "т");
        map.put("u", "у");
        map.put("v", "в");
        map.put("x", "х");
        map.put("y", "й");
        map.put("z", "з");
        map.put("c", "ц");

        for (Map.Entry<String, String> entry : map.entrySet()) {
            LATIN_TO_CYRILLIC.put(entry.getKey(), entry.getValue());
            LATIN_TO_CYRILLIC_UPPER.put(
                    entry.getKey().substring(0, 1).toUpperCase() + entry.getKey().substring(1),
                    entry.getValue().toUpperCase());
            LATIN_TO_CYRILLIC_UPPER.put(
                    entry.getKey().toUpperCase(),
                    entry.getValue().toUpperCase());
        }
    }

    private static final Pattern INVALID_CHARS = Pattern.compile("[^\\p{L}\\s'`‘’]+");

    public static String formatName(String name) {
        if (name == null || name.trim().isEmpty()) {
            return name;
        }

        // 1. Remove all characters that are not letters, spaces, or apostrophe variants
        String cleaned = INVALID_CHARS.matcher(name).replaceAll("").trim();

        if (cleaned.isEmpty())
            return cleaned;

        // 2. Transliterate Latin to Cyrillic
        String transliterated = transliterate(cleaned);

        // 3. Capitalize first letter, lowercase the rest (or just preserve case?)
        // The prompt says "misol uchun Sarvar deb kiritilgan bosla uni Сарвар deb yozib
        // ketishi kerak"
        // Better to capitalize first letter and lowercase rest per word
        return capitalizeWords(transliterated);
    }

    private static String transliterate(String text) {
        StringBuilder result = new StringBuilder();
        int i = 0;
        int len = text.length();

        while (i < len) {
            boolean matched = false;

            // Try matching 2-character sequences first
            if (i + 1 < len) {
                String twoChars = text.substring(i, i + 2);
                if (LATIN_TO_CYRILLIC.containsKey(twoChars)) {
                    result.append(LATIN_TO_CYRILLIC.get(twoChars));
                    i += 2;
                    matched = true;
                } else if (LATIN_TO_CYRILLIC_UPPER.containsKey(twoChars)) {
                    result.append(LATIN_TO_CYRILLIC_UPPER.get(twoChars));
                    i += 2;
                    matched = true;
                }
            }

            if (!matched) {
                String oneChar = text.substring(i, i + 1);

                // Special case for 'e' or 'E'
                if (oneChar.equalsIgnoreCase("e")) {
                    // If it's the first character (i == 0) or the previous character was a
                    // space/apostrophe
                    boolean isFirstInWord = (i == 0) || (text.charAt(i - 1) == ' ') || text.charAt(i - 1) == '\''
                            || text.charAt(i - 1) == '`' || text.charAt(i - 1) == '‘' || text.charAt(i - 1) == '’';

                    if (isFirstInWord) {
                        result.append(oneChar.equals("E") ? "Э" : "э");
                    } else {
                        result.append(oneChar.equals("E") ? "Е" : "е");
                    }
                } else if (LATIN_TO_CYRILLIC.containsKey(oneChar)) {
                    result.append(LATIN_TO_CYRILLIC.get(oneChar));
                } else if (LATIN_TO_CYRILLIC_UPPER.containsKey(oneChar)) {
                    result.append(LATIN_TO_CYRILLIC_UPPER.get(oneChar));
                } else {
                    result.append(oneChar);
                }
                i++;
            }
        }
        return result.toString();
    }

    private static String capitalizeWords(String text) {
        if (text == null || text.isEmpty())
            return text;
        String[] words = text.split("\\s+");
        StringBuilder result = new StringBuilder();
        for (int i = 0; i < words.length; i++) {
            if (!words[i].isEmpty()) {
                String word = words[i].toLowerCase();
                // Special exact matches that should remain strictly lowercase
                if (word.equals("ўғли") || word.equals("қизи")) {
                    result.append(word);
                } else {
                    result.append(word.substring(0, 1).toUpperCase());
                    result.append(word.substring(1));
                }

                if (i < words.length - 1) {
                    result.append(" ");
                }
            }
        }
        return result.toString();
    }
}
