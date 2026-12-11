package ch.Elodin.RealmQuill.slices.job.adapter.web;

import ch.Elodin.RealmQuill.slices.job.usecase.BackgroundJobInteractor;
import ch.Elodin.RealmQuill.slices.job.usecase.model.JobDTO;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Background jobs of the logged in user: state for the progress display, retry after an error. */
@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final BackgroundJobInteractor jobs;

    public JobController(BackgroundJobInteractor jobs) {
        this.jobs = jobs;
    }

    @GetMapping
    public List<JobDTO> recent(@RequestParam(required = false) String kind, @RequestParam(required = false) Long subjectId) {
        return jobs.recent(kind, subjectId);
    }

    @GetMapping("/{id}")
    public JobDTO get(@PathVariable long id) {
        return jobs.get(id);
    }

    @PostMapping("/{id}/retry")
    public JobDTO retry(@PathVariable long id) {
        return jobs.retry(id);
    }
}
