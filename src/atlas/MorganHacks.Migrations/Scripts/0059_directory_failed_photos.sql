-- A photo upload that storage refused gets its own status, so it stops
-- counting against the person's ten uploads an hour. The row stays until
-- cleanup, because a refused upload may still have left a blob behind.
ALTER TABLE directory.photos
    DROP CONSTRAINT photos_status_check;
ALTER TABLE directory.photos
    ADD CONSTRAINT photos_status_check
    CHECK (status IN ('pending','failed','attached','detached','removed'));
