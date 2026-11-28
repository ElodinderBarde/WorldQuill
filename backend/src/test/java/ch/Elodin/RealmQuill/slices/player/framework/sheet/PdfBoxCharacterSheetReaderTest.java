package ch.Elodin.RealmQuill.slices.player.framework.sheet;

import ch.Elodin.RealmQuill.slices.player.adapter.sheet.PdfSheetFieldParser;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;
import org.apache.pdfbox.cos.COSName;
import org.apache.pdfbox.cos.COSString;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.interactive.annotation.PDAnnotationWidget;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayOutputStream;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

/** Builds a PDF like the D&D Beyond export: widget annotations with /T and /V, but no AcroForm catalog. */
class PdfBoxCharacterSheetReaderTest {

    private static final float FIELD_SIZE = 20;

    private final PdfBoxCharacterSheetReader reader = new PdfBoxCharacterSheetReader(new PdfSheetFieldParser());

    @Test
    void widgetFieldsWithoutAcroForm_areRead() throws Exception {
        final ImportedCharacter character = reader.read(pdfWithFields(Map.of(
                "CharacterName", "Testheld", "CLASS  LEVEL", "Bard 3", "STR", "15", "MaxHP", "21")));

        assertEquals("Testheld", character.characterName());
        assertEquals("Bard", character.className());
        assertEquals(3, character.level());
        assertEquals(15, character.abilities().strength());
        assertEquals(21, character.maxHitPoints());
    }

    @Test
    void pdfWithoutFields_isRejected() throws Exception {
        assertThrows(IllegalArgumentException.class, () -> reader.read(pdfWithFields(Map.of())));
    }

    @Test
    void noPdf_isRejected() {
        assertThrows(IllegalArgumentException.class, () -> reader.read("kein pdf".getBytes()));
    }

    private static byte[] pdfWithFields(Map<String, String> fields) throws Exception {
        try (PDDocument document = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            final PDPage page = new PDPage();
            document.addPage(page);
            for (final Map.Entry<String, String> field : fields.entrySet()) {
                final PDAnnotationWidget widget = new PDAnnotationWidget();
                widget.setRectangle(new PDRectangle(0, 0, FIELD_SIZE, FIELD_SIZE));
                widget.getCOSObject().setItem(COSName.T, new COSString(field.getKey()));
                widget.getCOSObject().setItem(COSName.V, new COSString(field.getValue()));
                page.getAnnotations().add(widget);
            }
            document.save(out);
            return out.toByteArray();
        }
    }
}
