package ch.Elodin.RealmQuill.slices.player.framework.sheet;

import ch.Elodin.RealmQuill.slices.player.adapter.sheet.PdfSheetFieldParser;
import ch.Elodin.RealmQuill.slices.player.usecase.CharacterSheetPdfReader;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.cos.COSBase;
import org.apache.pdfbox.cos.COSDictionary;
import org.apache.pdfbox.cos.COSName;
import org.apache.pdfbox.cos.COSString;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.interactive.annotation.PDAnnotation;
import org.apache.pdfbox.pdmodel.interactive.annotation.PDAnnotationWidget;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * Reads the form fields of a character sheet with PDFBox.
 * The D&D Beyond export has no form catalog (AcroForm); its fields are widget annotations on the pages.
 * Therefore the annotations are read directly: name /T and value /V, from the widget or its parent field.
 */
public class PdfBoxCharacterSheetReader implements CharacterSheetPdfReader {

    private final PdfSheetFieldParser parser;

    public PdfBoxCharacterSheetReader(PdfSheetFieldParser parser) {
        this.parser = parser;
    }

    @Override
    public ImportedCharacter read(byte[] pdf) {
        try (PDDocument document = Loader.loadPDF(pdf)) {
            final Map<String, String> fields = new HashMap<>();
            for (final PDPage page : document.getPages()) {
                for (final PDAnnotation annotation : page.getAnnotations()) {
                    if (annotation instanceof PDAnnotationWidget widget) {
                        collect(widget.getCOSObject(), fields);
                    }
                }
            }
            if (fields.isEmpty()) {
                throw new IllegalArgumentException("Das PDF enthaelt keine Formularfelder (kein Charakterbogen von D&D Beyond).");
            }
            return parser.parse(fields);
        } catch (IOException e) {
            throw new IllegalArgumentException("Die Datei ist kein lesbares PDF.", e);
        }
    }

    private void collect(COSDictionary widget, Map<String, String> fields) {
        final COSDictionary parent = widget.getCOSDictionary(COSName.PARENT);
        final String name = firstText(widget.getDictionaryObject(COSName.T), parent == null ? null : parent.getDictionaryObject(COSName.T));
        final String value = firstText(widget.getDictionaryObject(COSName.V), parent == null ? null : parent.getDictionaryObject(COSName.V));
        if (name != null && value != null) {
            fields.putIfAbsent(name, value);
        }
    }

    private String firstText(COSBase own, COSBase inherited) {
        if (own instanceof COSString text) {
            return text.getString();
        }
        return inherited instanceof COSString text ? text.getString() : null;
    }
}
