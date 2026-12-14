package ch.Elodin.RealmQuill.slices.npc.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/** Column npc.symbol: stores the key, reads a key or an old letter (rows imported from an older backup). */
@Converter
public class NpcSymbolConverter implements AttributeConverter<EnumSymbol, String> {

    @Override
    public String convertToDatabaseColumn(EnumSymbol symbol) {
        return symbol == null ? null : symbol.name();
    }

    @Override
    public EnumSymbol convertToEntityAttribute(String column) {
        return EnumSymbol.of(column);
    }
}
