package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.slices.shop.entity.StockPreset;

import java.util.List;

/** Port: the stock presets of the shops. */
public interface StockPresetCatalog {

    List<StockPreset> presets();
}
