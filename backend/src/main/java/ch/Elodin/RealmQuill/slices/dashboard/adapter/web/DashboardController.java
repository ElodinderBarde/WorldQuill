package ch.Elodin.RealmQuill.slices.dashboard.adapter.web;

import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardFigure;
import ch.Elodin.RealmQuill.slices.dashboard.usecase.DashboardInteractor;
import ch.Elodin.RealmQuill.slices.dashboard.usecase.model.FigureValue;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardInteractor dashboard;

    public DashboardController(DashboardInteractor dashboard) {
        this.dashboard = dashboard;
    }

    /** All figures; without campaignId over all worlds. */
    @GetMapping
    public List<FigureValue> figures(@RequestParam(required = false) Integer campaignId) {
        return dashboard.figures(campaignId);
    }

    /** Body {"campaignId": 3, "delta": 1}; delta also negative. Answer: the new value in this world. */
    @PostMapping("/{figure}/adjust")
    public FigureValue adjust(@PathVariable DashboardFigure figure, @RequestBody AdjustRequest request) {
        return dashboard.adjust(figure, request.campaignId(), request.delta() == null ? 0 : request.delta());
    }

    public record AdjustRequest(Integer campaignId, Integer delta) {
    }
}
