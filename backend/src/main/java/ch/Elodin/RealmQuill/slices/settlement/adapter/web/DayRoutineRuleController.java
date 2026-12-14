package ch.Elodin.RealmQuill.slices.settlement.adapter.web;

import ch.Elodin.RealmQuill.slices.settlement.usecase.DayRoutineRuleInteractor;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.DayRoutineDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.DayRoutineRequest;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** List "Tagesablauf" of the settlement rules (docs/API.md, section "Siedlungsregeln"). */
@RestController
@RequestMapping("/api/settlement-rules/day-routines")
public class DayRoutineRuleController {

    private final DayRoutineRuleInteractor routines;

    public DayRoutineRuleController(DayRoutineRuleInteractor routines) {
        this.routines = routines;
    }

    @GetMapping
    public List<DayRoutineDTO> list() {
        return routines.list();
    }

    @PutMapping("/{shopTypeId}")
    public DayRoutineDTO save(@PathVariable long shopTypeId, @RequestBody DayRoutineRequest request) {
        return routines.save(shopTypeId, request);
    }

    /** Back to the default of the code. */
    @DeleteMapping("/{shopTypeId}")
    public DayRoutineDTO reset(@PathVariable long shopTypeId) {
        return routines.reset(shopTypeId);
    }
}
