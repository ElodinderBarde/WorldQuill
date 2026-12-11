package ch.Elodin.RealmQuill.slices.job.framework;

import ch.Elodin.RealmQuill.slices.job.entity.BackgroundJob;
import ch.Elodin.RealmQuill.slices.job.usecase.JobWorker;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.DisposableBean;
import org.springframework.scheduling.annotation.Scheduled;

import java.time.Duration;
import java.util.Optional;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * A few fixed worker threads for the background jobs. Each thread uses at most one database connection, so the
 * web requests keep the rest of the pool (spring.datasource.hikari.maximum-pool-size counts the workers in).
 * At a stop the running jobs end at their next progress report and go back to the queue.
 */
public class JobScheduler implements DisposableBean {

    private static final Logger LOG = LoggerFactory.getLogger(JobScheduler.class);

    private final JobWorker worker;
    private final Semaphore freeWorkers;
    private final ExecutorService executor;
    private final Duration shutdownWait;

    public JobScheduler(JobWorker worker, int workers, Duration shutdownWait) {
        this.worker = worker;
        this.freeWorkers = new Semaphore(workers);
        this.shutdownWait = shutdownWait;
        final AtomicInteger number = new AtomicInteger();
        this.executor = Executors.newFixedThreadPool(workers, runnable -> {
            final Thread thread = new Thread(runnable, "job-worker-" + number.incrementAndGet());
            thread.setDaemon(true);
            return thread;
        });
    }

    /** Starts waiting jobs while a worker thread is free. */
    @Scheduled(fixedDelayString = "${app.jobs.poll-interval:PT1S}", initialDelayString = "PT10S")
    public void startWaitingJobs() {
        while (freeWorkers.tryAcquire()) {
            final Optional<BackgroundJob> job = claim();
            if (job.isEmpty()) {
                freeWorkers.release();
                return;
            }
            executor.execute(() -> {
                try {
                    worker.execute(job.get());
                } finally {
                    freeWorkers.release();
                }
            });
        }
    }

    @Scheduled(fixedDelayString = "${app.jobs.stale-check-interval:PT1M}", initialDelayString = "PT1M")
    public void recoverStaleJobs() {
        worker.recoverStale();
    }

    @Scheduled(fixedDelayString = "${app.jobs.cleanup-interval:PT6H}", initialDelayString = "PT5M")
    public void deleteOldJobs() {
        final int deleted = worker.deleteOldJobs();
        if (deleted > 0) {
            LOG.info("Auftraege: {} alte Eintraege geloescht", deleted);
        }
    }

    @Override
    public void destroy() throws InterruptedException {
        worker.stop();
        executor.shutdown();
        if (!executor.awaitTermination(shutdownWait.toMillis(), TimeUnit.MILLISECONDS)) {
            // The job keeps status RUNNING; recoverStale of the next backend puts it back into the queue.
            LOG.warn("Auftraege laufen beim Stopp noch; sie warten nach {} wieder", shutdownWait);
            executor.shutdownNow();
        }
    }

    private Optional<BackgroundJob> claim() {
        try {
            return worker.claim();
        } catch (RuntimeException e) {
            // Database not reachable for a moment: the next poll tries again.
            LOG.warn("Auftraege: Warteschlange nicht lesbar: {}", e.getMessage());
            return Optional.empty();
        }
    }
}
