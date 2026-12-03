package ch.Elodin.RealmQuill.slices.gamelog.adapter.web;

import ch.Elodin.RealmQuill.slices.gamelog.usecase.GameLogInteractor;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.model.GameLogEntryDTO;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.model.GameLogEntryRequest;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.model.GameLogStatistics;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Game log: latest entries, own entries, statistics. */
@RestController
@RequestMapping("/api/game-log")
public class GameLogController {

    private static final String DEFAULT_LIMIT = "100";
    private static final String DEFAULT_DAYS = "30";

    private final GameLogInteractor gameLog;

    public GameLogController(GameLogInteractor gameLog) {
        this.gameLog = gameLog;
    }

    @GetMapping
    public List<GameLogEntryDTO> latest(@RequestParam(required = false) Integer campaignId,
                                        @RequestParam(defaultValue = DEFAULT_LIMIT) int limit) {
        return gameLog.latest(campaignId, limit);
    }

    @PostMapping
    public GameLogEntryDTO add(@RequestBody GameLogEntryRequest request) {
        return gameLog.add(request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        gameLog.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/statistics")
    public GameLogStatistics statistics(@RequestParam(required = false) Integer campaignId,
                                        @RequestParam(defaultValue = DEFAULT_DAYS) int days) {
        return gameLog.statistics(campaignId, days);
    }
}
