package ch.Elodin.RealmQuill.slices.npc.adapter.web;

import ch.Elodin.RealmQuill.slices.npc.entity.EnumSymbol;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/symbols")
public class SymbolController {

    @GetMapping
    public EnumSymbol[] getAllSymbols() {
        return EnumSymbol.values();
    }
}
