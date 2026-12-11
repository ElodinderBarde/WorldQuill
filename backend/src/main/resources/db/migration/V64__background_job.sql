-- Background jobs (for example publishing a map with shops and NPCs): long work runs outside of the web request,
-- in a few worker threads with their own database connections. One running job per user, the others wait.
-- payload and result: JSON of the job kind. heartbeat_at: a running job without heartbeat for a while belongs to a
-- stopped backend and goes back to the queue.
CREATE TABLE background_job (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id       BIGINT       NOT NULL,
    kind           VARCHAR(40)  NOT NULL,
    subject_id     BIGINT       NULL,
    status         VARCHAR(20)  NOT NULL,
    payload        JSON         NULL,
    result         JSON         NULL,
    error_message  VARCHAR(500) NULL,
    progress_done  INT          NOT NULL DEFAULT 0,
    progress_total INT          NOT NULL DEFAULT 0,
    attempts       INT          NOT NULL DEFAULT 0,
    created_at     DATETIME(6)  NOT NULL,
    started_at     DATETIME(6)  NULL,
    heartbeat_at   DATETIME(6)  NULL,
    finished_at    DATETIME(6)  NULL,
    PRIMARY KEY (id),
    KEY ix_background_job_queue (status, created_at),
    KEY ix_background_job_owner (owner_id, status),
    KEY ix_background_job_subject (kind, subject_id),
    CONSTRAINT fk_background_job_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
