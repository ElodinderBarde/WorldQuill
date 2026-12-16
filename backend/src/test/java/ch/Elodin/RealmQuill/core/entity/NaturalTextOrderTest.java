package ch.Elodin.RealmQuill.core.entity;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class NaturalTextOrderTest {

    private static List<String> sorted(String... names) {
        final List<String> list = new ArrayList<>(Arrays.asList(names));
        list.sort(NaturalTextOrder.INSTANCE);
        return list;
    }

    @Test
    void numbersCountAsNumbers() {
        assertThat(sorted("11. ABC", "2. XYZ", "1. Start")).containsExactly("1. Start", "2. XYZ", "11. ABC");
    }

    @Test
    void textIgnoresCaseAndKeepsUmlauts() {
        assertThat(sorted("zelt", "Äpfel", "apfel")).containsExactly("apfel", "Äpfel", "zelt");
    }

    @Test
    void numbersInsideTextAndLongNumbersWork() {
        assertThat(sorted("Kapitel 10", "Kapitel 9", "Kapitel 0009a")).containsExactly("Kapitel 9", "Kapitel 0009a", "Kapitel 10");
        assertThat(sorted("99999999999999999999 b", "100000000000000000000 a"))
                .containsExactly("99999999999999999999 b", "100000000000000000000 a");
    }

    @Test
    void nullComesLast() {
        final List<String> list = new ArrayList<>(Arrays.asList(null, "b", "a"));
        list.sort(NaturalTextOrder.INSTANCE);
        assertThat(list).containsExactly("a", "b", null);
    }
}
