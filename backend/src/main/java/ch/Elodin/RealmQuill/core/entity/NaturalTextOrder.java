package ch.Elodin.RealmQuill.core.entity;

import java.text.Collator;
import java.util.Comparator;
import java.util.Locale;

/**
 * Order of names as a person reads them: a run of digits counts as a number, so "2. Hafen" comes before
 * "11. Markt". Other text compares by German rules without case. null comes last.
 */
public final class NaturalTextOrder implements Comparator<String> {

    public static final Comparator<String> INSTANCE = new NaturalTextOrder();

    private final Collator collator;

    private NaturalTextOrder() {
        collator = Collator.getInstance(Locale.GERMAN);
        collator.setStrength(Collator.SECONDARY);
    }

    @Override
    public int compare(String left, String right) {
        if (left == null || right == null) {
            return left == null ? (right == null ? 0 : 1) : -1;
        }
        int leftIndex = 0;
        int rightIndex = 0;
        while (leftIndex < left.length() && rightIndex < right.length()) {
            final int leftEnd = endOfRun(left, leftIndex);
            final int rightEnd = endOfRun(right, rightIndex);
            final int result = compareRuns(left.substring(leftIndex, leftEnd), right.substring(rightIndex, rightEnd));
            if (result != 0) {
                return result;
            }
            leftIndex = leftEnd;
            rightIndex = rightEnd;
        }
        return Integer.compare(left.length() - leftIndex, right.length() - rightIndex);
    }

    /** End of the run that starts at index: all digits or all other characters. */
    private static int endOfRun(String text, int index) {
        final boolean digits = Character.isDigit(text.charAt(index));
        int end = index + 1;
        while (end < text.length() && Character.isDigit(text.charAt(end)) == digits) {
            ++end;
        }
        return end;
    }

    private int compareRuns(String left, String right) {
        if (Character.isDigit(left.charAt(0)) && Character.isDigit(right.charAt(0))) {
            return compareNumbers(left, right);
        }
        return collator.compare(left, right);
    }

    /** Compares digit runs of any length without overflow: leading zeros off, then length, then digits. */
    private static int compareNumbers(String left, String right) {
        final String leftDigits = withoutLeadingZeros(left);
        final String rightDigits = withoutLeadingZeros(right);
        final int byLength = Integer.compare(leftDigits.length(), rightDigits.length());
        return byLength != 0 ? byLength : leftDigits.compareTo(rightDigits);
    }

    private static String withoutLeadingZeros(String digits) {
        int start = 0;
        while (start < digits.length() - 1 && digits.charAt(start) == '0') {
            ++start;
        }
        return digits.substring(start);
    }
}
