package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopRoutine;

import java.util.Map;

/** Port: the day routine of every shop type for the current user (settlement rules, list "Tagesablauf"). */
public interface DayRoutineRules {

    Map<Long, ShopRoutine> byShopType();
}
