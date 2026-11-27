package ch.Elodin.RealmQuill.core.usecase.exception;

public class NotFoundException extends RuntimeException {

    public NotFoundException(String entityName, Object id) {
        super(entityName + " not found: " + id);
    }
}
