-- Own PDF copies of source books per user (settings, "Quellbücher"). The file lies in the folder
-- app.own-source-books.directory; the table holds only its key. file_key NULL: the row came from a backup,
-- which leaves the files out; the user uploads the file again.
CREATE TABLE own_source_book (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id   BIGINT       NOT NULL,
    name       VARCHAR(100) NOT NULL,
    file_key   VARCHAR(100) NULL,
    size_bytes BIGINT       NOT NULL DEFAULT 0,
    created_at DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_own_source_book_name (owner_id, name),
    CONSTRAINT fk_own_source_book_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
